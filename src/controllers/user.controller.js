import User from "../models/user.model.js";

import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// ==========================================
// GET USER PROFILE
// ==========================================

const getUserProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;

  // 1. Validate username
  if (!username || username.trim() === "") {
    throw new ApiError(400, "Username is required");
  }

  // 2. Find user by username
  const user = await User.findOne({
    username: username.trim().toLowerCase(),
  }).select("fullName username avatar coverImage createdAt");

  // 3. Handle user not found
  if (!user) {
    throw new ApiError(404, "User profile not found");
  }

  // 4. Return public profile
  return res
    .status(200)
    .json(new ApiResponse(200, { user }, "User profile fetched successfully"));
});

export { getUserProfile };
