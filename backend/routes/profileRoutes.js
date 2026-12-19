import express from "express";

import {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  uploadCompanyLogo,
} from "../controllers/profileController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// All profile routes require authentication
router.use(protect);

// Get logged-in user's profile
router.get("/", getProfile);

// Update profile information
router.put("/update", updateProfile);

// Upload profile picture
router.post(
  "/upload-picture",
  upload.single("profilePicture"),
  uploadProfilePicture
);

// Upload recruiter company logo
router.post(
  "/upload-company-logo",
  upload.single("companyLogo"),
  uploadCompanyLogo
);

export default router;