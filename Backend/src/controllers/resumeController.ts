import { del, get, put } from "@vercel/blob";
import type { Request, RequestHandler, Response } from "express";
import Resume from "../models/Resume.js";

const MAX_RESUME_SIZE = 5 * 1024 * 1024;
const PDF_SIGNATURE = Buffer.from("%PDF-", "ascii");
const DEFAULT_RESUME_FILENAME = "Vithal_Kerkar_Resume.pdf";

function blobStorageConfigured(): boolean {
    return Boolean(
        process.env.BLOB_READ_WRITE_TOKEN ||
        (process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID)
    );
}

function getInitialResumeUrl(): string | null {
    const publicSiteUrl = process.env.PUBLIC_SITE_URL ||
        (process.env.NODE_ENV === "production" ? "" : "http://localhost:5173");
    if (!publicSiteUrl) return null;

    try {
        const url = new URL(`/${DEFAULT_RESUME_FILENAME}`, publicSiteUrl);
        if (url.protocol !== "http:" && url.protocol !== "https:") return null;
        return url.toString();
    } catch {
        return null;
    }
}

export const getResume = async (_req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    try {
        const resume = await Resume.findOne({ key: "current" }).lean();
        if (!resume) {
            return res.status(200).json({
                filename: DEFAULT_RESUME_FILENAME,
                downloadUrl: `/${DEFAULT_RESUME_FILENAME}`,
                source: "bundled"
            });
        }
        return res.status(200).json({
            filename: resume.filename || DEFAULT_RESUME_FILENAME,
            downloadUrl: "/api/resume/file",
            size: resume.size,
            updatedAt: resume.updatedAt,
            source: "blob"
        });
    } catch {
        return res.status(500).json({ message: "Failed to fetch the published resume." });
    }
};

export const downloadResume = async (_req: Request, res: Response) => {
    try {
        const resume = await Resume.findOne({ key: "current" }).lean();
        if (!resume) {
            const initialResumeUrl = getInitialResumeUrl();
            if (!initialResumeUrl) {
                return res.status(503).json({ message: "Set PUBLIC_SITE_URL to enable the initial resume download redirect." });
            }
            res.setHeader("Cache-Control", "no-store");
            return res.redirect(302, initialResumeUrl);
        }
        if (!blobStorageConfigured()) {
            return res.status(503).json({ message: "Resume storage is not configured." });
        }

        const blob = await get(resume.pathname, { access: "private", useCache: false });
        if (!blob || blob.statusCode !== 200) {
            return res.status(404).json({ message: "The published resume is unavailable." });
        }

        const contents = Buffer.from(await new Response(blob.stream).arrayBuffer());
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Length", contents.length);
        const filename = resume.filename?.replace(/[^a-zA-Z0-9._-]/g, "_") || DEFAULT_RESUME_FILENAME;
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("Cache-Control", "private, no-store");
        return res.status(200).send(contents);
    } catch {
        return res.status(502).json({ message: "The resume could not be downloaded right now." });
    }
};

export const validateResumeUpload: RequestHandler = (req, res, next) => {
    if (!blobStorageConfigured()) {
        return res.status(503).json({ message: "Resume storage is not configured." });
    }
    if (!req.is("application/pdf")) {
        return res.status(415).json({ message: "Resume uploads must use the application/pdf content type." });
    }

    const file = req.body;
    if (!Buffer.isBuffer(file) || file.length === 0 || !file.subarray(0, PDF_SIGNATURE.length).equals(PDF_SIGNATURE)) {
        return res.status(400).json({ message: "Upload a valid PDF file." });
    }
    if (file.length > MAX_RESUME_SIZE) {
        return res.status(413).json({ message: "The PDF must be 5 MB or smaller." });
    }
    return next();
};

export const replaceResume = async (req: Request, res: Response) => {
    const file = req.body;

    try {
        const blob = await put("resume/current.pdf", file, {
            access: "private",
            allowOverwrite: true,
            addRandomSuffix: false,
            contentType: "application/pdf",
            cacheControlMaxAge: 60
        });
        const resume = await Resume.findOneAndUpdate(
            { key: "current" },
            {
                $set: {
                    filename: DEFAULT_RESUME_FILENAME,
                    url: blob.url,
                    pathname: blob.pathname,
                    size: file.length,
                    contentType: "application/pdf"
                }
            },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
        ).lean();

        return res.status(200).json({
            message: "Resume published successfully.",
            filename: resume?.filename || DEFAULT_RESUME_FILENAME,
            downloadUrl: "/api/resume/file",
            size: resume?.size
        });
    } catch {
        return res.status(502).json({ message: "The resume could not be uploaded. Check storage configuration and try again." });
    }
};

export const deleteResume = async (_req: Request, res: Response) => {
    if (!blobStorageConfigured()) {
        return res.status(503).json({ message: "Resume storage is not configured." });
    }

    try {
        const resume = await Resume.findOneAndDelete({ key: "current" }).lean();
        if (!resume) return res.status(404).json({ message: "No resume has been published." });
        await del(resume.pathname);
        return res.status(200).json({ message: "The published resume was deleted." });
    } catch {
        return res.status(502).json({ message: "The resume could not be deleted right now." });
    }
};
