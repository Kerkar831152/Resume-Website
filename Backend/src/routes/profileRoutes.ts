import express from "express";
import { getProfile, updateProfile } from "../controllers/profileController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import databaseMiddleware from "../middleware/databaseMiddleware.js";

const router = express.Router();

router.get("/", databaseMiddleware, getProfile);
router.put("/", authMiddleware, databaseMiddleware, updateProfile);

export default router;
