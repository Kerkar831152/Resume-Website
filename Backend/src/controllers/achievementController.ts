import mongoose from "mongoose";
import type { Request, Response } from "express";
import Achievement from "../models/Achievement.js";
import { parseAchievementInput } from "../utils/validation.js";

export const getAchievements = async (_req: Request, res: Response) => {
    try {
        const achievements = await Achievement.find({ published: { $ne: false } })
            .sort({ date: -1, createdAt: -1 })
            .lean();
        return res.status(200).json(achievements);
    } catch {
        return res.status(500).json({ message: "Failed to fetch achievements." });
    }
};

export const getManageAchievements = async (_req: Request, res: Response) => {
    try {
        const achievements = await Achievement.find().sort({ updatedAt: -1 }).lean();
        return res.status(200).json(achievements);
    } catch {
        return res.status(500).json({ message: "Failed to fetch achievements." });
    }
};

export const createAchievement = async (req: Request, res: Response) => {
    const input = parseAchievementInput(req.body);
    if (!input) {
        return res.status(400).json({ message: "Provide valid achievement details." });
    }

    try {
        const achievement = await Achievement.create(input);
        return res.status(201).json(achievement);
    } catch {
        return res.status(500).json({ message: "Failed to create achievement." });
    }
};

export const updateAchievement = async (req: Request, res: Response) => {
    const input = parseAchievementInput(req.body);
    if (!input) {
        return res.status(400).json({ message: "Provide valid achievement details." });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid achievement id." });
    }

    try {
        const achievement = await Achievement.findByIdAndUpdate(
            req.params.id,
            { $set: input },
            { new: true, runValidators: true, strict: "throw" }
        );
        if (!achievement) return res.status(404).json({ message: "Achievement not found." });
        return res.status(200).json(achievement);
    } catch {
        return res.status(500).json({ message: "Failed to update achievement." });
    }
};

export const deleteAchievement = async (req: Request, res: Response) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid achievement id." });
    }

    try {
        const achievement = await Achievement.findByIdAndDelete(req.params.id);
        if (!achievement) return res.status(404).json({ message: "Achievement not found." });
        return res.status(200).json({ message: "Achievement deleted successfully." });
    } catch {
        return res.status(500).json({ message: "Failed to delete achievement." });
    }
};
