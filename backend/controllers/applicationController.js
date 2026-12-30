
import mongoose from "mongoose";
import Application from "../models/application.js";
import Job from "../models/job.js";
import Notification from "../models/notification.js";

// Notifications must not cause the main application action to fail.
const createNotificationSafely = async (notificationData) => {
  try {
    if (!notificationData.recipient) return;
    await Notification.create(notificationData);
  } catch (error) {
    console.error("Create application notification error:", error);
  }
};

// Safely normalize applicant-submitted details.
const normalizeApplicantDetails = (details = {}) => {
  const fields = [
    "fullName",
    "email",
    "phone",
    "expectedSalary",
    "noticePeriod",
  ];

  const limits = {
    fullName: 120,
    email: 254,
    phone: 30,
    expectedSalary: 100,
    noticePeriod: 100,
  };

  const normalized = {};

  for (const field of fields) {
    const value = details[field];

    if (value === undefined || value === null) {
      normalized[field] = "";
      continue;
    }

    if (typeof value !== "string") {
      throw new Error(`${field} must be a text value.`);
    }

    const trimmed = value.trim();

    if (trimmed.length > limits[field]) {
      throw new Error(`${field} exceeds the maximum allowed length.`);
    }

    normalized[field] =
      field === "email" ? trimmed.toLowerCase() : trimmed;
  }

  if (
    normalized.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized.email)
  ) {
    throw new Error("Please provide a valid email address.");
  }

  return normalized;
};

// Apply for a job
export const applyToJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const {
      coverLetter,
      resumeUrl,
      fullName,
      email,
      phone,
      expectedSalary,
      noticePeriod,
      applicantDetails: submittedDetails,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID.",
      });
    }

    if (coverLetter !== undefined && typeof coverLetter !== "string") {
      return res.status(400).json({
        success: false,
        message: "Cover letter must be a text value.",
      });
    }

    if (coverLetter && coverLetter.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Cover letter cannot exceed 5000 characters.",
      });
    }

    if (resumeUrl !== undefined && typeof resumeUrl !== "string") {
      return res.status(400).json({
        success: false,
        message: "Resume URL must be a text value.",
      });
    }

    if (resumeUrl && resumeUrl.length > 2048) {
      return res.status(400).json({
        success: false,
        message: "Resume URL is too long.",
      });
    }

    let applicantDetails;

    try {
      applicantDetails = normalizeApplicantDetails({
        ...(submittedDetails || {}),
        fullName: fullName ?? submittedDetails?.fullName,
        email: email ?? submittedDetails?.email,
        phone: phone ?? submittedDetails?.phone,
        expectedSalary:
          expectedSalary ?? submittedDetails?.expectedSalary,
        noticePeriod: noticePeriod ?? submittedDetails?.noticePeriod,
      });
    } catch (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError.message,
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
      applicantDetails,
      coverLetter: coverLetter?.trim() || "",
      resumeUrl: resumeUrl?.trim() || "",
      status: "Pending",
      statusHistory: [
        {
          status: "Pending",
          changedAt: new Date(),
          changedBy: req.user._id,
          note: "Application submitted.",
        },
      ],
    });

    await createNotificationSafely({
      recipient: job.postedBy,
      type: "application",
      title: "New job application",
      message: `${req.user.name || "A candidate"} applied for ${job.title}.`,
      link: `/recruiter/applications/${application._id}`,
      relatedApplication: application._id,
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
      .populate("statusHistory.changedBy", "name")
      .populate("recruiterFeedback.recruiter", "name");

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
      job.postedBy?.toString() === req.user._id.toString();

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

    const allowedStatuses = [
      "Pending",
      "Reviewed",
      "Shortlisted",
      "Rejected",
      "Accepted",
    ];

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

    if (typeof note !== "string" || note.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Status note must be a text value under 2000 characters.",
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
      application.job.postedBy?.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this application.",
      });
    }

    if (["Withdrawn", "Accepted", "Rejected"].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: "This application is already in a final status.",
      });
    }

    const statusChanged = application.status !== status;

    if (statusChanged) {
      application.status = status;

      if (!application.statusHistory) {
        application.statusHistory = [];
      }

      application.statusHistory.push({
        status,
        changedAt: new Date(),
        changedBy: req.user._id,
        note: note.trim(),
      });

      await application.save();

      const statusMessages = {
        Pending: "Your application is now pending review.",
        Reviewed: "Your application has been reviewed by the hiring team.",
        Shortlisted: "Congratulations! Your application has been shortlisted.",
        Rejected: "The hiring team has updated your application status to rejected.",
        Accepted: "Congratulations! Your application has been accepted.",
      };

      await createNotificationSafely({
        recipient: application.applicant,
        type: "application",
        title: `Application ${status.toLowerCase()}`,
        message: `${statusMessages[status]} Job: ${application.job.title}.`,
        link: `/applications/${application._id}`,
        relatedApplication: application._id,
      });
    }

    return res.status(200).json({
      success: true,
      message: statusChanged
        ? "Application status updated successfully."
        : "Application already has this status.",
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

// Add recruiter feedback (job owner or admin only)
export const addRecruiterFeedback = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Feedback is required and must be under 2000 characters.",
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
      application.job.postedBy?.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to add feedback to this application.",
      });
    }

    application.recruiterFeedback.push({
      message: message.trim(),
      recruiter: req.user._id,
      createdAt: new Date(),
    });

    await application.save();

    await application.populate(
      "recruiterFeedback.recruiter",
      "name"
    );

    await createNotificationSafely({
      recipient: application.applicant,
      type: "feedback",
      title: "New recruiter feedback",
      message: `The hiring team shared feedback on your application for ${application.job.title}.`,
      link: `/applications/${application._id}`,
      relatedApplication: application._id,
    });

    return res.status(201).json({
      success: true,
      message: "Recruiter feedback added successfully.",
      application,
    });
  } catch (error) {
    console.error("Add recruiter feedback error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add recruiter feedback.",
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
    }).populate("job");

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

    application.status = "Withdrawn";

    if (!application.statusHistory) {
      application.statusHistory = [];
    }

    application.statusHistory.push({
      status: "Withdrawn",
      changedAt: new Date(),
      changedBy: req.user._id,
      note: "Application withdrawn by applicant.",
    });

    await application.save();

    if (application.job?.postedBy) {
      await createNotificationSafely({
        recipient: application.job.postedBy,
        type: "application",
        title: "Application withdrawn",
        message: `${req.user.name || "A candidate"} withdrew their application for ${application.job.title}.`,
        link: `/recruiter/applications/${application._id}`,
        relatedApplication: application._id,
      });
    }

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
