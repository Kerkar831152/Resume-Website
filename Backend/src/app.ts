import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import projectRoutes from "./routes/projectRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import achievementRoutes from "./routes/achievementRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";

const app = express();
const configuredOrigins = process.env.CORS_ORIGINS
    ?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
const allowedOrigins = new Set(
    configuredOrigins?.length
        ? configuredOrigins
        : ["http://localhost:5173", "http://127.0.0.1:5173"]
);

app.set("trust proxy", process.env.VERCEL ? 1 : false);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
    origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)),
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "100kb" }));

app.use("/api/projects", projectRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/achievements", achievementRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/resume", resumeRoutes);

app.get("/", (_req, res) => {
    return res.status(200).json({ message: "Resume backend is running." });
});

app.use((_req, res) => {
    return res.status(404).json({ message: "Route not found." });
});

const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
    const type =
        typeof error === "object" && error !== null && "type" in error
            ? String(error.type)
            : "";
    if (res.headersSent) return;
    if (type === "entity.too.large") {
        res.status(413).json({ message: "Request body is too large." });
        return;
    }
    if (type === "entity.parse.failed") {
        res.status(400).json({ message: "Request body must contain valid JSON." });
        return;
    }
    res.status(500).json({ message: "An unexpected server error occurred." });
};

app.use(errorHandler);

export default app;
