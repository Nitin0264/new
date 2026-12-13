
import mongoose from "mongoose";
import SavedJob from "../models/savedJob.js";
import Job from "../models/job.js";

// Get all saved jobs for the logged-in user
export const getSavedJobs = async (req, res) => {
  try {
    const savedJobs = await SavedJob.find({
      user: req.user._id,
    })
      .populate({
        path: "job",
        match: { status: "active" },
      })
      .sort({ createdAt: -1 });

    // Exclude saved records whose jobs are no longer active.
    const activeSavedJobs = savedJobs.filter(
      (savedJob) => savedJob.job !== null
    );

    return res.status(200).json({
      success: true,
      totalSavedJobs: activeSavedJobs.length,
      savedJobs: activeSavedJobs,
    });
  } catch (error) {
    console.error("Get saved jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve saved jobs.",
    });
  }
};

// Save a job
export const saveJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user._id;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID.",
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      status: "active",
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or no longer active.",
      });
    }

    const existingSavedJob = await SavedJob.findOne({
      user: userId,
      job: jobId,
    });

    if (existingSavedJob) {
      return res.status(200).json({
        success: true,
        message: "This job is already saved.",
        savedJob: existingSavedJob,
      });
    }

    const savedJob = await SavedJob.create({
      user: userId,
      job: jobId,
    });

    return res.status(201).json({
      success: true,
      message: "Job saved successfully.",
      savedJob,
    });
  } catch (error) {
    // Handle simultaneous duplicate save requests.
    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        message: "This job is already saved.",
      });
    }

    console.error("Save job error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save job.",
    });
  }
};

// Remove a saved job
export const removeSavedJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID.",
      });
    }

    const deletedSavedJob = await SavedJob.findOneAndDelete({
      user: req.user._id,
      job: jobId,
    });

    if (!deletedSavedJob) {
      return res.status(404).json({
        success: false,
        message: "Saved job not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job removed from saved jobs.",
    });
  } catch (error) {
    console.error("Remove saved job error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove saved job.",
    });
  }
};
