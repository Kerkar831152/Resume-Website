import express from "express";
import rateLimit from "express-rate-limit";
import { createContactMessage } from "../controllers/contactController.js";

const router = express.Router();
const contactRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many contact submissions. Try again later." }
});

router.post("/", contactRateLimit, createContactMessage);

export default router;