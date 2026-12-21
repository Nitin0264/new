
import User from "../models/user.js";
import cloudinary from "../config/cloudinary.js";

// Calculate profile completion using the same six checks as the frontend
const checkProfileCompletion = (user) => {
  const checks = [
    // 1. Full Name
    Boolean(user.name?.trim()),

    // 2. Professional Headline
    Boolean(user.headline?.trim()),

    // 3. Location
    Boolean(user.location?.trim()),

    // 4. Education: institution and degree are both required
    Boolean(
      user.education?.some(
        (item) =>
          item.institution?.trim() &&
          item.degree?.trim()
      )
    ),

    // 5. At least one non-empty technical skill
    Boolean(
      user.skills?.some(
        (skill) => typeof skill === "string" && skill.trim()
      )
    ),

    // 6. At least one non-empty preferred job role
    Boolean(
      user.preferredJobRoles?.some(
        (role) => typeof role === "string" && role.trim()
      )
    ),
  ];

  const completedCount = checks.filter(Boolean).length;

  return Math.round((completedCount / checks.length) * 100) === 100;
};

// Upload image buffer to Cloudinary
const uploadImageToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [
          { width: 500, height: 500, crop: "limit" },
          { quality: "auto" },
          { fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    uploadStream.end(buffer);
  });
};

// Get logged-in user's profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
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
      message: "Unable to fetch profile.",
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

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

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

    const hasRecruiterUpdates =
      Object.keys(updates.recruiterProfile || {}).length > 0;

    const hasPreferenceUpdates =
      Object.keys(updates.notificationPreferences || {}).length > 0;

    const hasBasicUpdates = allowedFields.some(
      (field) => updates[field] !== undefined
    );

    if (
      !hasBasicUpdates &&
      !hasRecruiterUpdates &&
      !hasPreferenceUpdates
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one valid field to update.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Update basic profile fields
    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) {
        user.set(field, updates[field]);
      }
    });

    // Update recruiter information without overwriting other fields
    if (hasRecruiterUpdates) {
      Object.entries(updates.recruiterProfile).forEach(
        ([key, value]) => {
          user.set(`recruiterProfile.${key}`, value);
        }
      );
    }

    // Update notification preferences
    if (hasPreferenceUpdates) {
      Object.entries(updates.notificationPreferences).forEach(
        ([key, value]) => {
          user.set(`notificationPreferences.${key}`, value);
        }
      );
    }

    // Recalculate profile completion
    user.profileCompleted = checkProfileCompletion(user);

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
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

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const uploadedImage = await uploadImageToCloudinary(
      req.file.buffer,
      "careerai/profile-pictures"
    );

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

// Upload recruiter company logo to Cloudinary
export const uploadCompanyLogo = async (req, res) => {
  try {
    if (!["recruiter", "admin"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Only recruiter accounts can upload a company logo.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a company logo to upload.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const uploadedImage = await uploadImageToCloudinary(
      req.file.buffer,
      "careerai/company-logos"
    );

    user.set("recruiterProfile.companyLogo", uploadedImage.secure_url);

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    return res.status(200).json({
      success: true,
      message: "Company logo uploaded successfully!",
      companyLogo: uploadedImage.secure_url,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Company logo upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Company logo upload failed.",
    });
  }
};
