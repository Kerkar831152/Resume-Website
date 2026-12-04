import type { Request, Response } from "express";
import nodemailer from "nodemailer";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char] ?? char);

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
        /[\r\n]/.test(subject) ||
        subject.length > 120 ||
        message.length < 10 ||
        message.length > 5000
    ) {
        return res.status(400).json({
            message: "Please provide valid contact details and a message between 10 and 5000 characters."
        });
    }

    const gmailUser = process.env.GMAIL_USER?.trim();
    const gmailPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");

    if (!gmailUser || !gmailPassword) {
        return res.status(503).json({
            message: "Email service is not configured."
        });
    }

    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: gmailUser,
                pass: gmailPassword
            }
        });

        await transporter.sendMail({
            from: `"Portfolio Contact" <${gmailUser}>`,
            to: gmailUser,
            replyTo: email,
            subject: `Portfolio Contact: ${subject}`,
            text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
            html: `
                <h2>New Portfolio Contact Message</h2>
                <p><strong>Name:</strong> ${escapeHtml(name)}</p>
                <p><strong>Email:</strong> ${escapeHtml(email)}</p>
                <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
                <p><strong>Message:</strong></p>
                <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
            `
        });

        return res.status(200).json({
            message: "Your message has been sent successfully."
        });
    } catch (error) {
        return res.status(502).json({
            message: "Your message could not be sent. Please try again later."
        });
    }
};
