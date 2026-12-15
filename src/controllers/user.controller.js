import User from "../models/user.model.js";

import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// GET USER PROFILE

const getUserProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;

  if (!username || username.trim() === "") {
    throw new ApiError(400, "Username is required");
  }

  const user = await User.findOne({
    username: username.trim().toLowerCase(),
  }).select("fullName username avatar coverImage createdAt");

  if (!user) {
    throw new ApiError(404, "User profile not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { user }, "User profile fetched successfully"));
});

// UPDATE USER PROFILE

const updateUserProfile = asyncHandler(async (req, res) => {
  const { fullName, username } = req.body;

  if (fullName === undefined && username === undefined) {
    throw new ApiError(400, "At least one field is required");
  }

  const updates = {};

  if (fullName !== undefined) {
    if (typeof fullName !== "string" || fullName.trim().length === 0) {
      throw new ApiError(400, "Full name cannot be empty");
    }

    updates.fullName = fullName.trim();
  }

  if (username !== undefined) {
    if (typeof username !== "string" || username.trim().length < 3) {
      throw new ApiError(400, "Username must be at least 3 characters");
    }

    const normalizedUsername = username.trim().toLowerCase();

    const existingUser = await User.findOne({
      username: normalizedUsername,
      _id: { $ne: req.user._id },
    });

    if (existingUser) {
      throw new ApiError(409, "Username is already taken");
    }

    updates.username = normalizedUsername;
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    {
      new: true,
      runValidators: true,
    },
  ).select("fullName username avatar coverImage createdAt");

  if (!updatedUser) {
    throw new ApiError(404, "User not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user: updatedUser },
        "User profile updated successfully",
      ),
    );
});

// UPDATE AVATAR

const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Avatar image is required");
  }

  const avatarUrl = `/uploads/avatars/${req.file.filename}`;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        avatar: avatarUrl,
      },
    },
    {
      new: true,
    },
  ).select("fullName username avatar coverImage createdAt");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { user }, "Avatar updated successfully"));
});


// UPDATE COVER IMAGE

const updateCoverImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Cover image is required");
  }

  const coverImageUrl = `/uploads/covers/${req.file.filename}`;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        coverImage: coverImageUrl,
      },
    },
    {
      new: true,
    },
  ).select("fullName username avatar coverImage createdAt");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { user }, "Cover image updated successfully"));
});

export { getUserProfile, updateUserProfile, updateAvatar, updateCoverImage };
