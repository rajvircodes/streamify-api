import { Router } from "express";

import { createVideo } from "../controllers/video.controller.js";

import verifyJWT from "../middlewares/auth.middleware.js";
import { uploadVideo } from "../middlewares/upload.middleware.js";

const router = Router();

// Protected video upload route
router.post("/", verifyJWT, uploadVideo, createVideo);

export default router;
