import type { Request, Response } from "express";
import Profile from "../models/Profile.js";
import defaultProfile from "../data/defaultProfile.js";
import { parseProfileInput } from "../utils/validation.js";

const previousDefaultSkills = [
    { title: "Programming languages", items: ["Python", "JavaScript", "C", "C++"] },
    { title: "Frontend", items: ["React", "HTML", "CSS", "Tailwind CSS"] },
    { title: "Backend", items: ["FastAPI", "Node.js", "Express", "REST APIs"] },
    { title: "Databases", items: ["MySQL", "MongoDB"] },
    { title: "DevOps & tools", items: ["Git", "GitHub", "VS Code"] },
    { title: "AI / ML & interests", items: ["AI/ML", "Automation", "Repository security"] },
    { title: "Mobile development", items: ["Exploring"] }
];

function useCurrentSkillsWhenLegacyDefaults(profile: Record<string, unknown>) {
    const storedSkills = profile.skills;
    if (!Array.isArray(storedSkills)) return profile;

    const normalizedSkills = storedSkills.map((entry) => {
        if (typeof entry !== "object" || entry === null) return null;
        const skill = entry as { title?: unknown; items?: unknown };
        return { title: skill.title, items: skill.items };
    });

    return JSON.stringify(normalizedSkills) === JSON.stringify(previousDefaultSkills)
        ? { ...profile, skills: defaultProfile.skills }
        : profile;
}

export const getProfile = async (_req: Request, res: Response) => {
    try {
        const profile = await Profile.findOne({ key: "public" }).lean();
        return res.status(200).json(profile ? useCurrentSkillsWhenLegacyDefaults(profile) : defaultProfile);
    } catch {
        return res.status(500).json({ message: "Failed to fetch public profile." });
    }
};

export const updateProfile = async (req: Request, res: Response) => {
    const input = parseProfileInput(req.body);
    if (!input) {
        return res.status(400).json({ message: "Provide valid profile details." });
    }

    try {
        const profile = await Profile.findOneAndUpdate(
            { key: "public" },
            { $set: input },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true, strict: "throw" }
        ).lean();
        return res.status(200).json(profile);
    } catch {
        return res.status(500).json({ message: "Failed to save public profile." });
    }
};
