import express from "express";
import {
    getProjects,
    getManageProjects,
    createProject,
    updateProject,
    deleteProject
} from "../controllers/projectController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import databaseMiddleware from "../middleware/databaseMiddleware.js";

const router = express.Router();
router.get("/manage", authMiddleware, databaseMiddleware, getManageProjects);
router.get("/", databaseMiddleware, getProjects);
router.post("/", authMiddleware, databaseMiddleware, createProject);
router.put("/:id", authMiddleware, databaseMiddleware, updateProject);
router.delete("/:id", authMiddleware, databaseMiddleware, deleteProject);

export default router;