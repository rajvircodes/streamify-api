import { Router } from "express";

import {
  getUserProfile,
  updateUserProfile,
} from "../controllers/user.controller.js";

import verifyJWT from "../middlewares/auth.middleware.js";

const router = Router();

// Public route
router.get("/:username", getUserProfile);

// Protected route
router.patch("/me", verifyJWT, updateUserProfile);

export default router;