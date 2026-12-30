
import mongoose from "mongoose";

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: [
        "Pending",
        "Reviewed",
        "Shortlisted",
        "Rejected",
        "Accepted",
        "Withdrawn",
      ],
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    note: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { _id: false }
);

const recruiterFeedbackSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }
);

const applicantDetailsSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      maxlength: 254,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 30,
    },
    expectedSalary: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },
    noticePeriod: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    applicantDetails: {
      type: applicantDetailsSchema,
      default: () => ({}),
    },

    coverLetter: {
      type: String,
      default: "",
      trim: true,
      maxlength: 5000,
    },

    resumeUrl: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Reviewed",
        "Shortlisted",
        "Rejected",
        "Accepted",
        "Withdrawn",
      ],
      default: "Pending",
    },

    appliedAt: {
      type: Date,
      default: Date.now,
    },

    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },

    recruiterFeedback: {
      type: [recruiterFeedbackSchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Prevent the same user from applying to the same job twice.
applicationSchema.index(
  { job: 1, applicant: 1 },
  { unique: true }
);

const Application = mongoose.model("Application", applicationSchema);

export default Application;
