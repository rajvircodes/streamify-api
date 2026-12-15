import { Router } from "express";

import {
  getUserProfile,
  updateUserProfile,
  updateAvatar,
  updateCoverImage,
} from "../controllers/user.controller.js";

import verifyJWT from "../middlewares/auth.middleware.js";

import {
  uploadAvatar,
  uploadCoverImage,
} from "../middlewares/upload.middleware.js";

const router = Router();

// Public route
router.get("/:username", getUserProfile);

// Protected routes
router.patch("/me", verifyJWT, updateUserProfile);

router.patch("/avatar", verifyJWT, uploadAvatar, updateAvatar);

router.patch("/cover-image", verifyJWT, uploadCoverImage, updateCoverImage);

export default router;
