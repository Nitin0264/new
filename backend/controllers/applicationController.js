
import mongoose from "mongoose";
import Application from "../models/application.js";
import Job from "../models/job.js";

const allowedStatuses = [
  "Pending",
  "Reviewed",
  "Shortlisted",
  "Rejected",
  "Accepted",
];

// Apply for a job
export const applyToJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { coverLetter, resumeUrl } = req.body;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID.",
      });
    }

    const job = await Job.findById(jobId);

    if (!job || job.status !== "active") {
      return res.status(404).json({
        success: false,
        message: "This job is no longer available.",
      });
    }

    if (
      job.applicationDeadline &&
      new Date(job.applicationDeadline) < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "The application deadline has passed.",
      });
    }

    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: req.user._id,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      coverLetter: coverLetter || "",
      resumeUrl: resumeUrl || "",
      status: "Pending",
      statusHistory: [
        {
          status: "Pending",
          changedBy: req.user._id,
          note: "Application submitted.",
          changedAt: new Date(),
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Job application submitted successfully.",
      application,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    console.error("Apply to job error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit job application.",
    });
  }
};

// Get applications submitted by the logged-in user
export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      applicant: req.user._id,
    })
      .populate("job")
      .sort({ appliedAt: -1 });

    return res.status(200).json({
      success: true,
      totalApplications: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get my applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your applications.",
    });
  }
};

// Get one application by ID
// Applicant, job owner, or admin can view the application
export const getApplicationDetails = async (req, res) => {
  try {
    const { applicationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const application = await Application.findById(applicationId)
      .populate("job")
      .populate("applicant", "-password")
      .populate("statusHistory.changedBy", "name");

    if (!application || !application.job || !application.applicant) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const isApplicant =
      application.applicant._id.toString() === req.user._id.toString();

    const isJobOwner =
      application.job.postedBy?.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isApplicant && !isJobOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this application.",
      });
    }

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    console.error("Get application details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch application details.",
    });
  }
};

// Get applications received for a particular job
export const getApplicationsForJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID.",
      });
    }

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    const isOwner =
      job.postedBy.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these applications.",
      });
    }

    const applications = await Application.find({ job: jobId })
      .populate("applicant", "-password")
      .populate("job")
      .sort({ appliedAt: -1 });

    return res.status(200).json({
      success: true,
      totalApplications: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get job applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch job applications.",
    });
  }
};

// Update application status (job owner or admin only)
export const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status, note = "" } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    const application = await Application.findById(applicationId)
      .populate("job");

    if (!application || !application.job) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const isOwner =
      application.job.postedBy.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this application.",
      });
    }

    if (application.status === "Withdrawn") {
      return res.status(400).json({
        success: false,
        message: "A withdrawn application cannot be updated.",
      });
    }

    if (application.status === status) {
      return res.status(200).json({
        success: true,
        message: "Application already has this status.",
        application,
      });
    }

    // Preserve a starting history entry for older applications.
    if (!application.statusHistory?.length) {
      application.statusHistory = [
        {
          status: application.status || "Pending",
          changedBy: null,
          note: "Application submitted.",
          changedAt: application.appliedAt || application.createdAt || new Date(),
        },
      ];
    }

    application.status = status;

    application.statusHistory.push({
      status,
      changedBy: req.user._id,
      note: String(note).trim().slice(0, 1000),
      changedAt: new Date(),
    });

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully.",
      application,
    });
  } catch (error) {
    console.error("Update application status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update application status.",
    });
  }
};

// Update recruiter feedback (job owner or admin only)
export const updateRecruiterFeedback = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    if (typeof message !== "string") {
      return res.status(400).json({
        success: false,
        message: "Feedback message must be text.",
      });
    }

    if (message.length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Feedback cannot exceed 3000 characters.",
      });
    }

    const application = await Application.findById(applicationId)
      .populate("job");

    if (!application || !application.job) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const isOwner =
      application.job.postedBy.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update recruiter feedback.",
      });
    }

    application.recruiterFeedback = {
      message: message.trim(),
      updatedBy: req.user._id,
      updatedAt: new Date(),
    };

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Recruiter feedback saved successfully.",
      recruiterFeedback: application.recruiterFeedback,
    });
  } catch (error) {
    console.error("Update recruiter feedback error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save recruiter feedback.",
    });
  }
};

// Withdraw an application (applicant only)
export const withdrawApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const application = await Application.findOne({
      _id: applicationId,
      applicant: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    if (["Accepted", "Rejected", "Withdrawn"].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: "This application can no longer be withdrawn.",
      });
    }

    if (!application.statusHistory?.length) {
      application.statusHistory = [
        {
          status: application.status || "Pending",
          changedBy: null,
          note: "Application submitted.",
          changedAt: application.appliedAt || application.createdAt || new Date(),
        },
      ];
    }

    application.status = "Withdrawn";

    application.statusHistory.push({
      status: "Withdrawn",
      changedBy: req.user._id,
      note: "Application withdrawn by applicant.",
      changedAt: new Date(),
    });

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application withdrawn successfully.",
      application,
    });
  } catch (error) {
    console.error("Withdraw application error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to withdraw application.",
    });
  }
};
