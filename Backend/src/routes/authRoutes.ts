import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const authRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many sign-in attempts. Try again later." }
});

router.post("/login", authRateLimit, async (req, res) => {
    const body = req.body as { email?: unknown; password?: unknown } | undefined;
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password || email.length > 254 || password.length > 128 || !emailPattern.test(email)) {
        return res.status(400).json({ message: "Provide a valid email address and password." });
    }

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
    const jwtSecret = process.env.JWT_SECRET;
    const validHash = /^\$2[aby]\$\d\d\$[./A-Za-z0-9]{53}$/.test(passwordHash ?? "");

    if (
        !adminEmail ||
        !emailPattern.test(adminEmail) ||
        !validHash ||
        !passwordHash ||
        !jwtSecret ||
        Buffer.byteLength(jwtSecret, "utf8") < 32
    ) {
        return res.status(503).json({ message: "Administrator authentication is not configured." });
    }

    try {
        const passwordMatch = await bcrypt.compare(password, passwordHash);
        if (email !== adminEmail || !passwordMatch) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const token = jwt.sign(
            { role: "admin" },
            jwtSecret,
            {
                subject: adminEmail,
                issuer: "resume-website",
                audience: "portfolio-admin",
                expiresIn: "1h"
            }
        );

        return res.status(200).json({ message: "Login successful.", token });
    } catch {
        return res.status(500).json({ message: "Unable to sign in right now." });
    }
});

router.get("/session", authMiddleware, (req, res) => {
    return res.status(200).json({ authenticated: true });
});

export default router;
