import express from "express";

import {
  applyToJob,
  getMyApplications,
  getApplicationDetails,
  getApplicationsForJob,
  updateApplicationStatus,
  withdrawApplication,
} from "../controllers/applicationController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All application routes require authentication
router.use(protect);

// Job seeker routes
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

router.get(
  "/:applicationId",
  authorizeRoles("job_seeker", "admin"),
  getApplicationDetails
);

router.patch(
  "/:applicationId/withdraw",
  authorizeRoles("job_seeker"),
  withdrawApplication
);

// Recruiter and admin routes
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

export default router;