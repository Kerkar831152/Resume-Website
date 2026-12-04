import type { Request, Response } from "express";
import Achievement from "../models/Achievement.js";

export const getAchievements = async (_req: Request, res: Response) => {
    try {
        const achievements = await Achievement.find().sort({ date: -1, createdAt: -1 });
        return res.status(200).json(achievements);
    } catch (error) {
        console.error("Failed to fetch achievements:", error);
        return res.status(500).json({ message: "Failed to fetch achievements" });
    }
};

export const createAchievement = async (req: Request, res: Response) => {
    try {
        const achievement = await Achievement.create(req.body);
        return res.status(201).json(achievement);
    } catch (error) {
        console.error("Failed to create achievement:", error);
        return res.status(400).json({ message: "The achievement could not be created. Check the supplied fields." });
    }
};

export const updateAchievement = async (req: Request, res: Response) => {
    try {
        const achievement = await Achievement.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!achievement) {
            return res.status(404).json({ message: "Achievement not found" });
        }

        return res.status(200).json(achievement);
    } catch (error) {
        console.error("Failed to update achievement:", error);
        return res.status(400).json({ message: "The achievement could not be updated. Check the supplied fields." });
    }
};

export const deleteAchievement = async (req: Request, res: Response) => {
    try {
        const achievement = await Achievement.findByIdAndDelete(req.params.id);

        if (!achievement) {
            return res.status(404).json({ message: "Achievement not found" });
        }

        return res.status(200).json({ message: "Achievement deleted successfully" });
    } catch (error) {
        console.error("Failed to delete achievement:", error);
        return res.status(400).json({ message: "The achievement could not be deleted." });
    }
};
