import fs from "fs/promises";

import Video from "../models/video.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// CREATE VIDEO
const createVideo = asyncHandler(async (req, res) => {
  const { title, description, visibility } = req.body;

  // Validate title
  if (!title || typeof title !== "string" || title.trim() === "") {
    throw new ApiError(400, "Video title is required");
  }

  // Validate description
  if (description !== undefined && typeof description !== "string") {
    throw new ApiError(400, "Description must be a string");
  }

  // Validate visibility
  const allowedVisibility = ["public", "unlisted", "private"];

  const videoVisibility = visibility || "public";

  if (!allowedVisibility.includes(videoVisibility)) {
    throw new ApiError(400, "Invalid video visibility");
  }

  // Validate uploaded file
  if (!req.file) {
    throw new ApiError(400, "Video file is required");
  }

  let video;

  try {
    video = await Video.create({
      title: title.trim(),
      description: description?.trim() || "",
      videoFile: `/uploads/videos/${req.file.filename}`,
      visibility: videoVisibility,
      owner: req.user._id,
    });
  } catch (error) {
    // Remove uploaded file if database creation fails
    await fs.unlink(req.file.path).catch(() => {});

    throw error;
  }

  return res
    .status(201)
    .json(new ApiResponse(201, { video }, "Video uploaded successfully"));
});

export { createVideo };
