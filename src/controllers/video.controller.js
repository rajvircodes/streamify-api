import fs from "fs/promises";
import mongoose from "mongoose";

import Video from "../models/video.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// ==========================================
// CREATE VIDEO
// ==========================================

const createVideo = asyncHandler(async (req, res) => {
  const { title, description, visibility } = req.body;

  if (!title || typeof title !== "string" || title.trim() === "") {
    throw new ApiError(400, "Video title is required");
  }

  if (description !== undefined && typeof description !== "string") {
    throw new ApiError(400, "Description must be a string");
  }

  const allowedVisibility = ["public", "unlisted", "private"];
  const videoVisibility = visibility || "public";

  if (!allowedVisibility.includes(videoVisibility)) {
    throw new ApiError(400, "Invalid video visibility");
  }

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
    await fs.unlink(req.file.path).catch(() => {});
    throw error;
  }

  return res
    .status(201)
    .json(new ApiResponse(201, { video }, "Video uploaded successfully"));
});

// ==========================================
// GET VIDEO BY ID
// ==========================================

const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  // Validate MongoDB ObjectId
  if (!mongoose.isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  const video = await Video.findById(videoId).populate(
    "owner",
    "fullName username avatar",
  );

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  // Only published public and unlisted videos
  // are accessible through this public endpoint.
  if (!video.isPublished || video.visibility === "private") {
    throw new ApiError(404, "Video not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, { video }, "Video details fetched successfully"),
    );
});

export { createVideo, getVideoById };
