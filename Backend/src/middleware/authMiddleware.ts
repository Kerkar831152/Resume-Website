import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const secret = process.env.JWT_SECRET;
    if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
        return res.status(503).json({ message: "Administrator authentication is not configured." });
    }

    const authorization = req.headers.authorization;
    const match = typeof authorization === "string" ? /^Bearer\s+(\S+)$/i.exec(authorization) : null;
    const token = match?.[1];
    if (!token) {
        return res.status(401).json({ message: "A valid bearer token is required." });
    }

    try {
        const payload = jwt.verify(token, secret, {
            issuer: "resume-website",
            audience: "portfolio-admin"
        });
        const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        if (
            typeof payload === "string" ||
            payload.role !== "admin" ||
            !adminEmail ||
            payload.sub !== adminEmail
        ) {
            return res.status(403).json({ message: "Administrator access is required." });
        }
        return next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired authentication token." });
    }
};

export default authMiddleware;
