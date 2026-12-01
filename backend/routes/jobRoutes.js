
import express from "express";

import {
  getJobs,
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
router.get("/:id", getJobById);

// Recruiter and admin routes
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

export default router;
