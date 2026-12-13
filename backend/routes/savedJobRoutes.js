
import express from "express";

import {
  getSavedJobs,
  saveJob,
  removeSavedJob,
} from "../controllers/savedJobController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All Saved Jobs routes require authentication.
router.use(protect);

// Get all saved jobs
router.get("/", getSavedJobs);

// Save a job
router.post("/:jobId", saveJob);

// Remove a saved job
router.delete("/:jobId", removeSavedJob);

export default router;
