# Vithal Kerkar · Portfolio

Responsive React/Vite portfolio with API-backed projects, achievements and profile content, a protected admin workspace, and a Gmail contact form.

## Run locally

Install frontend dependencies from the repository root and start Vite:

```powershell
npm install
npm run dev
```

In another terminal, configure the backend environment variables described below, then start Express:

```powershell
Set-Location Backend
npm install
npm run dev
```

The backend listens on port `5000` by default. Set `PORT` to override it. The frontend defaults to `http://localhost:5000/api`; set `VITE_API_BASE_URL` in the root environment to change it.

## Admin and API

- Admin sign-in: `/admin/login`; dashboard: `/admin/dashboard`.
- There is no public signup route. Configure the initial administrator with `ADMIN_EMAIL` and a bcrypt `ADMIN_PASSWORD_HASH`.
- JWTs expire after one hour. Protected API routes verify the signature, expiration, issuer, audience, administrator role, and configured administrator identity.
- Project and achievement create/update/delete endpoints require an administrator token. Public listing endpoints return published items; the authenticated `/manage` endpoints include drafts.
- `PUT /api/profile` updates editable public profile, about, skills, education, experience, social and contact details.
- `GET /api/resume/file` serves the bundled initial PDF or the latest privately stored PDF. `PUT /api/resume` replaces it; uploads require a configured private Vercel Blob store.
- `POST /api/contact` validates and emails messages to `GMAIL_USER` with Nodemailer. Contact messages are never saved in MongoDB.

## Environment variables

Keep all backend secrets in `Backend/.env` locally and in the backend Vercel project's environment settings. Never use a `VITE_` prefix for secrets.

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string for projects, achievements and profile content. |
| `JWT_SECRET` | Yes | At least 32 bytes of unpredictable secret material. |
| `ADMIN_EMAIL` | Yes | The single administrator identity; public registration is disabled. |
| `ADMIN_PASSWORD_HASH` | Yes | Bcrypt hash for the administrator password, not a plaintext password. |
| `GMAIL_USER` | Yes for contact email | Gmail account used as both sender and recipient. |
| `GMAIL_APP_PASSWORD` | Yes for contact email | Gmail app password; never expose it to the frontend. |
| `CORS_ORIGINS` | Production | Comma-separated exact frontend origins, without wildcards. Local defaults allow `localhost:5173` and `127.0.0.1:5173`. |
| `PUBLIC_SITE_URL` | Production | Frontend origin used by the backend to redirect to the bundled initial resume when no uploaded resume exists. Locally defaults to `http://localhost:5173`. |
| `BLOB_READ_WRITE_TOKEN` | Local resume uploads | Vercel Blob read/write token for local development. |
| `BLOB_STORE_ID` and Vercel OIDC | Vercel resume uploads | Connect a private Blob store to the backend Vercel project; the SDK uses Vercel-managed OIDC credentials. |
| `PORT` | No | Local backend port; defaults to `5000`. |
| `VITE_API_BASE_URL` | Production frontend | Backend API base URL, including `/api`, e.g. `https://your-api.vercel.app/api`. |
| `VITE_LINKEDIN_URL` | No | Optional fallback public LinkedIn URL. |
| `VITE_CONTACT_EMAIL` | No | Optional fallback public contact address. This is public website content, not the SMTP credential. |

Set `JWT_SECRET` to a cryptographically random value and generate `ADMIN_PASSWORD_HASH` with bcrypt. Do not commit generated values or local environment files; the repository ignores local `.env` files.

## Vercel setup (not deployed)

Deploy the frontend and backend as separate Vercel projects from this repository:

1. **Frontend project:** use the repository root. `vercel.json` builds the Vite app to `dist` and rewrites admin browser routes to `index.html`. Set `VITE_API_BASE_URL` to the backend deployment URL plus `/api`.
2. **Backend project:** set the project root directory to `Backend`. Vercel's Express framework support detects the default-exported app in `src/app.ts`; the local listener is kept separately in `dev-server.ts`. Use Node.js 20 or newer.
3. Configure the backend environment variables above. Set `CORS_ORIGINS` to the exact deployed frontend origin. Connect MongoDB Atlas and allow the Vercel backend to reach the cluster.
4. Set `PUBLIC_SITE_URL` to the frontend deployment origin. Create a **private** Vercel Blob store and connect it to the backend project for Vercel-managed OIDC access. For local resume uploads, configure `BLOB_READ_WRITE_TOKEN` or pull the project's development environment with the Vercel CLI.

The initial resume is the PDF at `public/Vithal_Kerkar_Resume.pdf`. Uploaded resumes are stored privately in Vercel Blob; MongoDB stores only the current filename and Blob metadata. Without Blob credentials, upload/replace requests return a configuration error and do not claim success.

The backend rate limits use the process-local memory store. This is useful for local development and basic per-instance throttling, but Vercel function instances do not share counters; configure a shared rate-limit store before relying on limits as a global production abuse control.

## Verification

```powershell
# Frontend, from repository root
npm run lint
npm run build

# Backend, from Backend
npx tsc --noEmit
npm test
npm audit
```
