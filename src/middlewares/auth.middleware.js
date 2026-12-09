import jwt from "jsonwebtoken";

import env from "../config/env.js";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const verifyJWT = asyncHandler(async (req, res, next) => {
  // 1. Extract token from Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Unauthorized request. Access token is missing");
  }

  const accessToken = authHeader.split(" ")[1];

  if (!accessToken) {
    throw new ApiError(401, "Access token is missing");
  }

  // 2. Verify token
  let decodedToken;

  try {
    decodedToken = jwt.verify(accessToken, env.ACCESS_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired access token");
  }

  // 3. Find user from token payload
  const user = await User.findById(decodedToken._id);

  if (!user) {
    throw new ApiError(401, "User no longer exists");
  }

  // 4. Attach authenticated user to request
  req.user = user;

  // 5. Continue to next middleware/controller
  next();
});

export default verifyJWT;
