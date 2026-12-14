
import express from "express";

import {
  getJobs,
  getMyJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} from "../controllers/jobController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getJobs);

// Recruiter and admin routes
router.get(
  "/my-jobs",
  protect,
  authorizeRoles("recruiter", "admin"),
  getMyJobs
);

router.post(
  "/",
  protect,
  authorizeRoles("recruiter", "admin"),
  createJob
);

router.put(
  "/:id",
  protect,
  authorizeRoles("recruiter", "admin"),
  updateJob
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("recruiter", "admin"),
  deleteJob
);

// Public single-job route
router.get("/:id", getJobById);

export default router;
