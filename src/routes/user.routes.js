import { Router } from "express";

import { getUserProfile,updateUserProfile } from "../controllers/user.controller.js";

const router = Router();

router.get("/:username", getUserProfile);

export default router;
