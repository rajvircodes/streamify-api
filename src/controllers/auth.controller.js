import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import env from "../config/env.js";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateTokens from "../utils/generateTokens.js";

const registerUser = asyncHandler(async (req, res) => {
  const { fullName, username, email, password } = req.body;

  if (
    [fullName, username, email, password].some(
      (field) => !field || typeof field !== "string" || field.trim() === "",
    )
  ) {
    throw new ApiError(400, "All fields are required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    throw new ApiError(400, "Invalid email address");
  }

  if (password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters long");
  }

  const existingUser = await User.findOne({
    $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
  });

  if (existingUser) {
    throw new ApiError(409, "User with this email or username already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    fullName: fullName.trim(),
    username: normalizedUsername,
    email: normalizedEmail,
    password: hashedPassword,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { user }, "User registered successfully"));
});

// LOGIN USER

const loginUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;

  if ((!email && !username) || !password) {
    throw new ApiError(400, "Email/username and password are required");
  }

  const loginIdentifier = (email || username).trim().toLowerCase();

  const user = await User.findOne({
    $or: [{ email: loginIdentifier }, { username: loginIdentifier }],
  }).select("+password");

  if (!user) {
    throw new ApiError(401, "Invalid email/username or password");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email/username or password");
  }

  // Generate access and refresh tokens
  const { accessToken, refreshToken } = generateTokens(user._id.toString());

  // Store refresh token in database
  user.refreshToken = refreshToken;

  await user.save({ validateBeforeSave: false });

  // Fetch user without sensitive fields
  const loggedInUser = await User.findById(user._id);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        user: loggedInUser,
        accessToken,
        refreshToken,
      },
      "User logged in successfully",
    ),
  );
});

// GET CURRENT USER (PROTECTED)

const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user: req.user },
        "Authenticated user fetched successfully",
      ),
    );
});

// REFRESH ACCESS TOKEN

const refreshAccessToken = asyncHandler(async (req, res) => {
  // 1. Get refresh token
  const incomingRefreshToken = req.body.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Refresh token is required");
  }

  // 2. Verify refresh token
  let decodedToken;

  try {
    decodedToken = jwt.verify(incomingRefreshToken, env.REFRESH_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  // 3. Find user and retrieve stored refresh token
  const user = await User.findById(decodedToken._id).select("+refreshToken");

  if (!user) {
    throw new ApiError(401, "Invalid refresh token");
  }

  // 4. Verify stored refresh token
  if (user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(401, "Refresh token is invalid or already used");
  }

  // 5. Generate new tokens
  const { accessToken, refreshToken } = generateTokens(user._id.toString());

  // 6. Rotate refresh token
  user.refreshToken = refreshToken;

  await user.save({ validateBeforeSave: false });

  // 7. Send new tokens
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        accessToken,
        refreshToken,
      },
      "Access token refreshed successfully",
    ),
  );
});

const logoutUser = asyncHandler(async (req, res) => {
  // Remove the stored refresh token
  await User.findByIdAndUpdate(req.user._id, {
    $unset: {
      refreshToken: 1,
    },
  });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "User logged out successfully"));
});

export {
  registerUser,
  loginUser,
  getCurrentUser,
  refreshAccessToken,
  logoutUser,
};
