
import { randomUUID } from "crypto";
import { Readable } from "stream";

import cloudinary from "../config/cloudinary.js";

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF resume.",
      });
    }

    const fileName = `${req.user._id}-${randomUUID()}.pdf`;

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: "raw",
          folder: "careerai/resumes",
          public_id: fileName,
          overwrite: false,
        },
        (error, result) => {
          if (error) {
            return reject(error);
          }

          resolve(result);
        }
      );

      Readable.from(req.file.buffer).pipe(uploadStream);
    });

    return res.status(200).json({
      success: true,
      message: "Resume uploaded successfully.",
      resumeUrl: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      originalName: req.file.originalname,
    });
  } catch (error) {
    console.error("Resume upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to upload resume. Please try again.",
    });
  }
};
