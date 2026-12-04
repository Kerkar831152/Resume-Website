import type { Request, Response } from "express";
import ContactMessage from "../models/ContactMessage.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const createContactMessage = async (req: Request, res: Response) => {
    const body = req.body ?? {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (
        !name ||
        name.length > 100 ||
        !emailPattern.test(email) ||
        email.length > 254 ||
        !subject ||
        subject.length > 120 ||
        message.length < 10 ||
        message.length > 5000
    ) {
        return res.status(400).json({ message: "Please provide valid contact details and a message between 10 and 5000 characters." });
    }

    try {
        const contactMessage = await ContactMessage.create({ name, email, subject, message });
        return res.status(201).json({
            message: "Contact message received",
            id: contactMessage.id
        });
    } catch (error) {
        console.error("Failed to save contact message:", error);
        return res.status(500).json({ message: "The message could not be saved right now. Please try again later." });
    }
};
