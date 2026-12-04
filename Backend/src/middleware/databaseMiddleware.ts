import type { RequestHandler } from "express";
import connectDB from "../config/db.js";

const databaseMiddleware: RequestHandler = async (_req, res, next) => {
    try {
        await connectDB();
        return next();
    } catch {
        return res.status(503).json({ message: "The data service is temporarily unavailable." });
    }
};

export default databaseMiddleware;
