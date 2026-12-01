
import mongoose from "mongoose";
import Job from "../models/job.js";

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

    const filter = {
      status: "active",
    };

    // Search by title, company or description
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

    if (workMode) {
      filter.workMode = workMode;
    }

    if (employmentType) {
      filter.employmentType = employmentType;
    }

    if (experienceLevel) {
      filter.experienceLevel = experienceLevel;
    }

    if (skills) {
      const skillList = skills.split(",").map((skill) => skill.trim());

      filter.skills = {
        $in: skillList.map((skill) => new RegExp(skill, "i")),
      };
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

    res.status(200).json({
      success: true,
      totalJobs,
      currentPage,
      totalPages: Math.ceil(totalJobs / pageSize),
      jobs,
    });
  } catch (error) {
    console.error("Get jobs error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch jobs.",
    });
  }
};

// Get a single job by ID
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

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    console.error("Get job details error:", error);

    res.status(500).json({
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
      postedBy: req.user?._id || null,
    });

    res.status(201).json({
      success: true,
      message: "Job created successfully.",
      job,
    });
  } catch (error) {
    console.error("Create job error:", error);

    res.status(500).json({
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

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    const job = await Job.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job updated successfully.",
      job,
    });
  } catch (error) {
    console.error("Update job error:", error);

    res.status(500).json({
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

    const job = await Job.findByIdAndDelete(id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job deleted successfully.",
    });
  } catch (error) {
    console.error("Delete job error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete job.",
    });
  }
};
