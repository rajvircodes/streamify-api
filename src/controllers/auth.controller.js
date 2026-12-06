import bcrypt from "bcryptjs";

import User from "../models/user.model.js";

import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const registerUser = asyncHandler(async (req, res) => {
  // 1. Get user details

  const { fullName, username, email, password } = req.body;

  //   2. validate required fields

  if (
    [fullName, username, email, password].some(
      (field) => !field || field.trim() === "",
    )
  ) {
    throw new ApiError(400, "All fields are required");
  }

  //   3. Normalize user input
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();

  //   4. Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  //   5. Validate password length

  if (password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters long");
  }

  //   6. check existing user
  const existingUser = await User.findOne({
    $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
  });

  if (existingUser) {
    throw new ApiError(409, "User with this email or username already exists");
  }

  //   7. Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  //   8. create user
  const user = await User.create({
    fullName: fullName.trim(),
    username: normalizedUsername,
    email: normalizedEmail,
    password: hashedPassword,
  });

  //   9. Return response
  return res
    .status(200)
    .json(new ApiResponse(201, { user }, "User registered successfully"));
});

export { registerUser };
