
import express from "express";

import {
  applyToJob,
  getMyApplications,
  getApplicationDetails,
  getApplicationsForJob,
  updateApplicationStatus,
  addRecruiterFeedback,
  withdrawApplication,
} from "../controllers/applicationController.js";

import { uploadResume as uploadResumeController } from "../controllers/resumeController.js";

import uploadResume from "../middleware/resumeUploadMiddleware.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All application routes require authentication.
router.use(protect);

// Job seeker resume upload.
// Keep this before /:jobId to prevent route conflicts.
router.post(
  "/upload-resume",
  authorizeRoles("job_seeker"),
  uploadResume,
  uploadResumeController
);

// Job seeker application routes.
router.post(
  "/:jobId",
  authorizeRoles("job_seeker"),
  applyToJob
);

router.get(
  "/my-applications",
  authorizeRoles("job_seeker"),
  getMyApplications
);

router.patch(
  "/:applicationId/withdraw",
  authorizeRoles("job_seeker"),
  withdrawApplication
);

// Recruiter and admin routes.
router.get(
  "/job/:jobId",
  authorizeRoles("recruiter", "admin"),
  getApplicationsForJob
);

router.patch(
  "/:applicationId/status",
  authorizeRoles("recruiter", "admin"),
  updateApplicationStatus
);

router.post(
  "/:applicationId/feedback",
  authorizeRoles("recruiter", "admin"),
  addRecruiterFeedback
);

// Application details.
// Keep this after the more specific routes.
router.get(
  "/:applicationId",
  authorizeRoles("job_seeker", "recruiter", "admin"),
  getApplicationDetails
);

export default router;
