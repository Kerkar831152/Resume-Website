import express from "express";
import {
    createAchievement,
    deleteAchievement,
    getAchievements,
    getManageAchievements,
    updateAchievement
} from "../controllers/achievementController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import databaseMiddleware from "../middleware/databaseMiddleware.js";

const router = express.Router();

router.get("/manage", authMiddleware, databaseMiddleware, getManageAchievements);
router.get("/", databaseMiddleware, getAchievements);
router.post("/", authMiddleware, databaseMiddleware, createAchievement);
router.put("/:id", authMiddleware, databaseMiddleware, updateAchievement);
router.delete("/:id", authMiddleware, databaseMiddleware, deleteAchievement);

export default router;
