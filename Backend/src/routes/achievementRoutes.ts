import express from "express";
import {
    createAchievement,
    deleteAchievement,
    getAchievements,
    updateAchievement
} from "../controllers/achievementController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getAchievements);
router.post("/", authMiddleware, createAchievement);
router.put("/:id", authMiddleware, updateAchievement);
router.delete("/:id", authMiddleware, deleteAchievement);

export default router;
