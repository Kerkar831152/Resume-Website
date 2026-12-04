import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import app from "../src/app.js";
import defaultProfile from "../src/data/defaultProfile.js";
import {
    parseAchievementInput,
    parseProfileInput,
    parseProjectInput
} from "../src/utils/validation.js";

const adminEmail = "portfolio-admin@example.com";
const jwtSecret = "unit-test-secret-that-is-long-enough-to-satisfy-the-32-byte-minimum";
const environmentKeys = [
    "ADMIN_EMAIL",
    "ADMIN_PASSWORD_HASH",
    "BLOB_READ_WRITE_TOKEN",
    "GMAIL_APP_PASSWORD",
    "GMAIL_USER",
    "JWT_SECRET",
    "MONGODB_URI"
] as const;
const previousEnvironment = new Map(
    environmentKeys.map((key) => [key, process.env[key]])
);

let server: Server;
let apiBase = "";
let adminToken = "";

before(async () => {
    process.env.ADMIN_EMAIL = adminEmail;
    process.env.ADMIN_PASSWORD_HASH = await bcrypt.hash("correct-horse-battery", 4);
    process.env.JWT_SECRET = jwtSecret;
    process.env.BLOB_READ_WRITE_TOKEN = "test-only-token";
    process.env.MONGODB_URI = "";

    server = app.listen(0, "127.0.0.1");
    await new Promise<void>((resolve, reject) => {
        server.once("listening", resolve);
        server.once("error", reject);
    });

    const address = server.address() as AddressInfo;
    apiBase = `http://127.0.0.1:${address.port}`;
    adminToken = jwt.sign(
        { role: "admin" },
        jwtSecret,
        {
            subject: adminEmail,
            issuer: "resume-website",
            audience: "portfolio-admin",
            expiresIn: "1h"
        }
    );
});

after(async () => {
    const closed = new Promise<void>((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
    server.closeAllConnections();
    await closed;
    for (const key of environmentKeys) {
        const value = previousEnvironment.get(key);
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
    }
});

test("admin login issues a role-bound token and session validation accepts it", async () => {
    const login = await fetch(`${apiBase}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: adminEmail, password: "correct-horse-battery" })
    });
    assert.equal(login.status, 200);
    const loginBody = await login.json() as { token: string };
    assert.ok(loginBody.token);

    const session = await fetch(`${apiBase}/api/auth/session`, {
        headers: { Authorization: `Bearer ${loginBody.token}` }
    });
    assert.equal(session.status, 200);
    await session.arrayBuffer();
});

test("invalid roles, expired tokens, and missing tokens cannot access protected routes", async () => {
    const userToken = jwt.sign(
        { role: "user" },
        jwtSecret,
        { subject: adminEmail, issuer: "resume-website", audience: "portfolio-admin" }
    );
    const expiredToken = jwt.sign(
        { role: "admin" },
        jwtSecret,
        {
            subject: adminEmail,
            issuer: "resume-website",
            audience: "portfolio-admin",
            expiresIn: -1
        }
    );

    for (const [authorization, expectedStatus] of [
        [undefined, 401],
        [`Bearer ${userToken}`, 403],
        [`Bearer ${expiredToken}`, 401]
    ] as const) {
        const headers = new Headers({ "Content-Type": "application/json" });
        if (authorization) headers.set("Authorization", authorization);
        const response = await fetch(`${apiBase}/api/projects`, {
            method: "POST",
            headers,
            body: JSON.stringify({ role: "admin" })
        });
        assert.equal(response.status, expectedStatus);
        await response.arrayBuffer();
    }
});

test("all admin write and management routes require a token", async () => {
    const endpoints = [
        ["GET", "/api/projects/manage"],
        ["POST", "/api/projects"],
        ["PUT", "/api/projects/507f1f77bcf86cd799439011"],
        ["DELETE", "/api/projects/507f1f77bcf86cd799439011"],
        ["GET", "/api/achievements/manage"],
        ["POST", "/api/achievements"],
        ["PUT", "/api/achievements/507f1f77bcf86cd799439011"],
        ["DELETE", "/api/achievements/507f1f77bcf86cd799439011"],
        ["PUT", "/api/profile"],
        ["PUT", "/api/resume"],
        ["DELETE", "/api/resume"]
    ] as const;

    for (const [method, path] of endpoints) {
        const headers = new Headers();
        const options: RequestInit = { method, headers };
        if (method === "PUT" || method === "POST") {
            headers.set("Content-Type", path === "/api/resume" ? "application/pdf" : "application/json");
            options.body = path === "/api/resume" ? Buffer.from("%PDF-test") : JSON.stringify({});
        }
        const response = await fetch(`${apiBase}${path}`, options);
        assert.equal(response.status, 401, `${method} ${path} should require authentication`);
        await response.arrayBuffer();
    }
});

test("public registration is not available", async () => {
    const response = await fetch(`${apiBase}/api/auth/signup`, { method: "POST" });
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { message: "Route not found." });
});

test("project and achievement parsers reject injection and ignore unauthorized fields", () => {
    const project = parseProjectInput({
        title: "Test project",
        description: "A valid project description",
        technologies: ["React"],
        category: "Web Development",
        role: "admin",
        $set: { published: false }
    });
    assert.ok(project);
    assert.equal("role" in project, false);
    assert.equal("$set" in project, false);
    assert.equal(parseProjectInput({
        title: { $ne: "" },
        description: "Invalid input",
        technologies: ["Node.js"]
    }), null);

    const achievement = parseAchievementInput({ title: "Valid award", admin: true });
    assert.ok(achievement);
    assert.equal("admin" in achievement, false);
});

test("profile parser accepts the initial content and rejects unsafe external schemes", () => {
    assert.ok(parseProfileInput(defaultProfile));
    assert.equal(parseProfileInput({
        ...defaultProfile,
        linkedInUrl: "javascript:alert(1)"
    }), null);
});

test("resume endpoint validates MIME type and PDF signature before storage", async () => {
    const invalidMime = await fetch(`${apiBase}/api/resume`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${adminToken}`,
            "Content-Type": "application/octet-stream"
        },
        body: Buffer.from("%PDF-invalid")
    });
    assert.equal(invalidMime.status, 415);
    await invalidMime.arrayBuffer();

    const invalidSignature = await fetch(`${apiBase}/api/resume`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${adminToken}`,
            "Content-Type": "application/pdf"
        },
        body: Buffer.from("not a PDF")
    });
    assert.equal(invalidSignature.status, 400);
    await invalidSignature.arrayBuffer();
});

test("resume endpoint enforces the upload size limit", async () => {
    const largePdf = Buffer.alloc(5 * 1024 * 1024 + 1);
    Buffer.from("%PDF-").copy(largePdf);
    const response = await fetch(`${apiBase}/api/resume`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${adminToken}`,
            "Content-Type": "application/pdf"
        },
        body: largePdf
    });
    assert.equal(response.status, 413);
    await response.arrayBuffer();
});

test("valid contact requests return a JSON configuration error when SMTP is unavailable", async () => {
    process.env.GMAIL_USER = "";
    process.env.GMAIL_APP_PASSWORD = "";
    const response = await fetch(`${apiBase}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: "Test User",
            email: "test@example.com",
            subject: "Configuration check",
            message: "This request must not send or persist an email."
        })
    });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { message: "Email service is not configured." });
});

test("contact endpoint enforces the submission rate limit", async () => {
    let response: Response | undefined;
    for (let index = 0; index < 6; index += 1) {
        response = await fetch(`${apiBase}/api/contact`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({})
        });
    }
    assert.equal(response?.status, 429);
    await response?.arrayBuffer();
});

test("CORS does not grant browser access to unapproved origins", async () => {
    const response = await fetch(`${apiBase}/`, {
        headers: { Origin: "https://untrusted.example" }
    });
    assert.equal(response.headers.get("access-control-allow-origin"), null);
    await response.arrayBuffer();
});
