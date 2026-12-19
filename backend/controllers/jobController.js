import mongoose from "mongoose";
import Job from "../models/job.js";
import Application from "../models/application.js";

// Helpers for recommendation matching
const normalize = (value) =>
  String(value || "").trim().toLowerCase();

const normalizeArray = (value) => {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => normalize(item))
    .filter(Boolean);
};

const getExperienceRank = (value) => {
  const level = normalize(value);

  if (level.includes("fresher") || level.includes("entry")) return 0;
  if (level.includes("less than 1")) return 1;
  if (level.includes("1-2") || level.includes("1 to 2")) return 2;
  if (level.includes("3-5") || level.includes("3 to 5")) return 3;
  if (level.includes("5-8") || level.includes("5 to 8")) return 4;
  if (level.includes("8+")) return 5;

  return null;
};

const calculateJobMatch = (profile, job) => {
  const profileSkills = normalizeArray(profile.skills);
  const jobSkills = normalizeArray(job.skills);
  const preferredRoles = normalizeArray(profile.preferredJobRoles);
  const preferredLocations = normalizeArray(profile.preferredLocations);

  let totalWeight = 0;
  let earnedScore = 0;
  const reasons = [];

  // 1. Skills matching: 50%
  if (profileSkills.length > 0) {
    totalWeight += 50;

    const matchedSkills = profileSkills.filter((skill) =>
      jobSkills.some(
        (jobSkill) =>
          jobSkill === skill ||
          jobSkill.includes(skill) ||
          skill.includes(jobSkill)
      )
    );

    const skillScore =
      jobSkills.length > 0
        ? matchedSkills.length / Math.max(profileSkills.length, 1)
        : 0;

    earnedScore += Math.min(skillScore, 1) * 50;

    if (matchedSkills.length > 0) {
      reasons.push(
        `${matchedSkills.length} matching skill${matchedSkills.length > 1 ? "s" : ""}`
      );
    }
  }

  // 2. Preferred role matching: 25%
  if (preferredRoles.length > 0) {
    totalWeight += 25;

    const jobTitle = normalize(job.title);

    const roleMatches = preferredRoles.some((role) => {
      const roleWords = role.split(/\s+/).filter(Boolean);

      return (
        jobTitle.includes(role) ||
        roleWords.some(
          (word) => word.length > 2 && jobTitle.includes(word)
        )
      );
    });

    if (roleMatches) {
      earnedScore += 25;
      reasons.push("Matches your preferred job role");
    }
  }

  // 3. Preferred location matching: 15%
  if (preferredLocations.length > 0) {
    totalWeight += 15;

    const jobLocation = normalize(job.location);
    const isRemote = normalize(job.workMode) === "remote";

    const locationMatches = preferredLocations.some(
      (preferredLocation) =>
        preferredLocation === "remote"
          ? isRemote || jobLocation.includes("remote")
          : jobLocation.includes(preferredLocation) ||
            preferredLocation.includes(jobLocation)
    );

    if (locationMatches) {
      earnedScore += 15;
      reasons.push("Matches your preferred location");
    } else if (isRemote) {
      // Remote opportunities can be considered location-flexible.
      earnedScore += 7.5;
      reasons.push("Remote opportunity");
    }
  }

  // 4. Experience matching: 10%
  if (profile.experienceLevel) {
    totalWeight += 10;

    const profileRank = getExperienceRank(profile.experienceLevel);
    const jobRank = getExperienceRank(job.experienceLevel);

    if (profileRank !== null && jobRank !== null) {
      const difference = Math.abs(profileRank - jobRank);

      if (difference === 0) {
        earnedScore += 10;
        reasons.push("Matches your experience level");
      } else if (difference === 1) {
        earnedScore += 6;
        reasons.push("Close to your experience level");
      } else if (difference === 2) {
        earnedScore += 3;
      }
    } else {
      // Neutral partial credit when experience labels are custom.
      earnedScore += 5;
    }
  }

  const matchPercentage =
    totalWeight > 0
      ? Math.round((earnedScore / totalWeight) * 100)
      : 0;

  return {
    matchPercentage,
    matchReasons: reasons,
  };
};

// Get all active jobs with search and filters
export const getJobs = async (req, res) => {
  try {
    const {
      search,
      location,
      workMode,
      employmentType,
      experienceLevel,
      skills,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = { status: "active" };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (location) {
      filter.location = { $regex: location, $options: "i" };
    }

    if (workMode) filter.workMode = workMode;
    if (employmentType) filter.employmentType = employmentType;
    if (experienceLevel) filter.experienceLevel = experienceLevel;

    if (skills) {
      const skillList = skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      if (skillList.length) {
        filter.skills = {
          $in: skillList.map((skill) => new RegExp(skill, "i")),
        };
      }
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));
    const skip = (currentPage - 1) * pageSize;

    const [jobs, totalJobs] = await Promise.all([
      Job.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      Job.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      totalJobs,
      currentPage,
      totalPages: Math.ceil(totalJobs / pageSize),
      jobs,
    });
  } catch (error) {
    console.error("Get jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch jobs.",
    });
  }
};

// Get personalized job recommendations
export const getRecommendedJobs = async (req, res) => {
  try {
    const profile = req.user;

    if (!profile) {
      return res.status(401).json({
        success: false,
        message: "Please log in to get job recommendations.",
      });
    }

    const jobs = await Job.find({
      status: "active",
    }).lean();

    const recommendations = jobs
      .map((job) => {
        const match = calculateJobMatch(profile, job);

        return {
          ...job,
          matchPercentage: match.matchPercentage,
          matchReasons: match.matchReasons,
        };
      })
      .sort((a, b) => {
        if (b.matchPercentage !== a.matchPercentage) {
          return b.matchPercentage - a.matchPercentage;
        }

        return new Date(b.createdAt) - new Date(a.createdAt);
      })
      .slice(0, 10);

    return res.status(200).json({
      success: true,
      totalRecommendations: recommendations.length,
      recommendations,
    });
  } catch (error) {
    console.error("Get recommended jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate job recommendations.",
    });
  }
};

// Get jobs posted by the logged-in recruiter
export const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      postedBy: req.user._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    const jobIds = jobs.map((job) => job._id);

    const applicationCounts = jobIds.length
      ? await Application.aggregate([
          {
            $match: {
              job: { $in: jobIds },
            },
          },
          {
            $group: {
              _id: "$job",
              count: { $sum: 1 },
            },
          },
        ])
      : [];

    const countMap = new Map(
      applicationCounts.map((item) => [
        item._id.toString(),
        item.count,
      ])
    );

    const jobsWithCounts = jobs.map((job) => ({
      ...job,
      applicantCount: countMap.get(job._id.toString()) || 0,
    }));

    return res.status(200).json({
      success: true,
      totalJobs: jobsWithCounts.length,
      jobs: jobsWithCounts,
    });
  } catch (error) {
    console.error("Get recruiter jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your jobs.",
    });
  }
};

// Get a single active job by ID
export const getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID.",
      });
    }

    const job = await Job.findOne({
      _id: id,
      status: "active",
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    console.error("Get job details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch job details.",
    });
  }
};

// Create a new job
export const createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      companyLogo,
      location,
      workMode,
      employmentType,
      experienceLevel,
      salary,
      description,
      requirements,
      skills,
      responsibilities,
      applicationDeadline,
    } = req.body;

    if (!title || !company || !location || !description) {
      return res.status(400).json({
        success: false,
        message: "Title, company, location and description are required.",
      });
    }

    const job = await Job.create({
      title,
      company,
      companyLogo,
      location,
      workMode,
      employmentType,
      experienceLevel,
      salary,
      description,
      requirements,
      skills,
      responsibilities,
      applicationDeadline,
      postedBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Job created successfully.",
      job,
    });
  } catch (error) {
    console.error("Create job error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create job.",
    });
  }
};

// Update an existing job
export const updateJob = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID.",
      });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    const isAdmin = req.user.role === "admin";
    const isOwner =
      job.postedBy?.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this job.",
      });
    }

    const allowedFields = [
      "title",
      "company",
      "companyLogo",
      "location",
      "workMode",
      "employmentType",
      "experienceLevel",
      "salary",
      "description",
      "requirements",
      "skills",
      "responsibilities",
      "applicationDeadline",
      "status",
    ];

    let hasUpdates = false;

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
        hasUpdates = true;
      }
    });

    if (!hasUpdates) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    await job.save();

    return res.status(200).json({
      success: true,
      message: "Job updated successfully.",
      job,
    });
  } catch (error) {
    console.error("Update job error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update job.",
    });
  }
};

// Delete a job
export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID.",
      });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    const isAdmin = req.user.role === "admin";
    const isOwner =
      job.postedBy?.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this job.",
      });
    }

    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully.",
    });
  } catch (error) {
    console.error("Delete job error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete job.",
    });
  }
};