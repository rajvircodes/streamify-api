import { Router } from "express";

import { createVideo, getVideoById } from "../controllers/video.controller.js";

import verifyJWT from "../middlewares/auth.middleware.js";
import { uploadVideo } from "../middlewares/upload.middleware.js";

const router = Router();

// Public route
router.get("/:videoId", getVideoById);

// Protected route
router.post("/", verifyJWT, uploadVideo, createVideo);

export default router;
