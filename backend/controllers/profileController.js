
import User from "../models/user.js";
import cloudinary from "../config/cloudinary.js";

// Calculate profile completion status
const checkProfileCompletion = (user) => {
  return Boolean(
    user.name?.trim() &&
      user.headline?.trim() &&
      user.location?.trim() &&
      user.education?.length > 0 &&
      user.skills?.length > 0 &&
      user.preferredJobRoles?.length > 0
  );
};

// Get logged-in user's profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile",
    });
  }
};

// Update logged-in user's profile and recruiter settings
export const updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "profilePicture",
      "headline",
      "bio",
      "phone",
      "location",
      "education",
      "skills",
      "experience",
      "experienceLevel",
      "projects",
      "preferredJobRoles",
      "preferredLocations",
      "preferredEmploymentTypes",
      "expectedSalary",
      "availability",
    ];

    const updates = {};

    // Collect allowed basic profile fields
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Allowed recruiter profile fields
    const recruiterFields = [
      "designation",
      "companyName",
      "industry",
      "website",
      "companySize",
      "location",
      "description",
    ];

    if (
      req.body.recruiterProfile &&
      typeof req.body.recruiterProfile === "object" &&
      !Array.isArray(req.body.recruiterProfile)
    ) {
      updates.recruiterProfile = {};

      recruiterFields.forEach((field) => {
        if (req.body.recruiterProfile[field] !== undefined) {
          updates.recruiterProfile[field] =
            req.body.recruiterProfile[field];
        }
      });
    }

    // Allowed notification preference fields
    const preferenceFields = [
      "emailNotifications",
      "applicationUpdates",
      "weeklyAnalytics",
    ];

    if (
      req.body.notificationPreferences &&
      typeof req.body.notificationPreferences === "object" &&
      !Array.isArray(req.body.notificationPreferences)
    ) {
      updates.notificationPreferences = {};

      preferenceFields.forEach((field) => {
        if (
          typeof req.body.notificationPreferences[field] === "boolean"
        ) {
          updates.notificationPreferences[field] =
            req.body.notificationPreferences[field];
        }
      });
    }

    // Check which categories contain valid updates
    const hasRecruiterUpdates =
      Object.keys(updates.recruiterProfile || {}).length > 0;

    const hasPreferenceUpdates =
      Object.keys(updates.notificationPreferences || {}).length > 0;

    const hasBasicUpdates = allowedFields.some(
      (field) => updates[field] !== undefined
    );

    // Reject empty or invalid update requests
    if (
      !hasBasicUpdates &&
      !hasRecruiterUpdates &&
      !hasPreferenceUpdates
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one valid field to update",
      });
    }

    // Find logged-in user
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update basic profile fields
    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) {
        user.set(field, updates[field]);
      }
    });

    // Update recruiter profile fields individually
    if (hasRecruiterUpdates) {
      Object.entries(updates.recruiterProfile).forEach(([key, value]) => {
        user.set(`recruiterProfile.${key}`, value);
      });
    }

    // Update notification preferences individually
    if (hasPreferenceUpdates) {
      Object.entries(updates.notificationPreferences).forEach(
        ([key, value]) => {
          user.set(`notificationPreferences.${key}`, value);
        }
      );
    }

    // Recalculate profile completion
    user.profileCompleted = checkProfileCompletion(user);

    // Save changes
    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update profile",
    });
  }
};

// Upload profile picture to Cloudinary
export const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image to upload.",
      });
    }

    const uploadedImage = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "careerai/profile-pictures",
          resource_type: "image",
          transformation: [
            { width: 500, height: 500, crop: "limit" },
            { quality: "auto" },
            { fetch_format: "auto" },
          ],
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      uploadStream.end(req.file.buffer);
    });

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.profilePicture = uploadedImage.secure_url;
    user.profileCompleted = checkProfileCompletion(user);

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile picture uploaded successfully!",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Profile picture upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Profile picture upload failed.",
    });
  }
};
