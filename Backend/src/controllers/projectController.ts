import mongoose from "mongoose";
import type { Request, Response } from "express";
import Project from "../models/Project.js";
import { parseProjectInput } from "../utils/validation.js";

export const getProjects = async (_req: Request, res: Response) => {
    try {
        const projects = await Project.find({ published: { $ne: false } })
            .sort({ updatedAt: -1 })
            .lean();
        return res.status(200).json(projects);
    } catch {
        return res.status(500).json({ message: "Failed to fetch projects." });
    }
};

export const getManageProjects = async (_req: Request, res: Response) => {
    try {
        const projects = await Project.find().sort({ updatedAt: -1 }).lean();
        return res.status(200).json(projects);
    } catch {
        return res.status(500).json({ message: "Failed to fetch projects." });
    }
};

export const createProject = async (req: Request, res: Response) => {
    const input = parseProjectInput(req.body);
    if (!input) {
        return res.status(400).json({ message: "Provide valid project details." });
    }

    try {
        const project = await Project.create(input);
        return res.status(201).json(project);
    } catch {
        return res.status(500).json({ message: "Failed to create project." });
    }
};

export const updateProject = async (req: Request, res: Response) => {
    const input = parseProjectInput(req.body);
    if (!input) {
        return res.status(400).json({ message: "Provide valid project details." });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid project id." });
    }

    try {
        const project = await Project.findByIdAndUpdate(
            req.params.id,
            { $set: input },
            { new: true, runValidators: true, strict: "throw" }
        );

        if (!project) return res.status(404).json({ message: "Project not found." });
        return res.status(200).json(project);
    } catch {
        return res.status(500).json({ message: "Failed to update project." });
    }
};

export const deleteProject = async (req: Request, res: Response) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid project id." });
    }

    try {
        const project = await Project.findByIdAndDelete(req.params.id);
        if (!project) return res.status(404).json({ message: "Project not found." });
        return res.status(200).json({ message: "Project deleted successfully." });
    } catch {
        return res.status(500).json({ message: "Failed to delete project." });
    }
};
