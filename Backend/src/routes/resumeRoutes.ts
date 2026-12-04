import express from "express";
import {
    deleteResume,
    downloadResume,
    getResume,
    replaceResume,
    validateResumeUpload
} from "../controllers/resumeController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import databaseMiddleware from "../middleware/databaseMiddleware.js";

const router = express.Router();

router.get("/file", databaseMiddleware, downloadResume);
router.get("/", databaseMiddleware, getResume);
router.put(
    "/",
    authMiddleware,
    express.raw({ type: "application/pdf", limit: "5mb" }),
    validateResumeUpload,
    databaseMiddleware,
    replaceResume
);
router.delete("/", authMiddleware, databaseMiddleware, deleteResume);

export default router;
