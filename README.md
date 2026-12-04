# Vithal Kerkar · Portfolio

Responsive React 19 and Vite portfolio with light/dark themes, API-backed projects and achievements, a protected admin workspace, and a Gmail contact form.

## Run locally

Install and start the frontend from the repository root:

```sh
npm install
npm run dev
```

Start the Express backend separately:

```sh
cd Backend
npm install
npm run dev
```

The backend requires `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `GMAIL_USER`, and `GMAIL_APP_PASSWORD` in `Backend/.env`. Use a Gmail app password for SMTP. The frontend uses `http://localhost:5000/api` by default; set `VITE_API_BASE_URL` in a root `.env` file to use another API base URL.

## API and admin

- `GET /api/projects` returns public projects. Admin create/update/delete requests require a valid JWT.
- Projects support category, featured status, project links, technologies, and image URLs. Image uploads still require a storage service.
- `GET /api/achievements` returns published achievements. Admin changes use JWT-protected create/update/delete endpoints.
- `POST /api/contact` validates and emails messages to `GMAIL_USER` using Gmail SMTP and `GMAIL_APP_PASSWORD`. Messages are not stored in MongoDB.
- Admin sign-in remains at `/admin/login`; the protected dashboard remains at `/admin/dashboard`.

The contact form and public sections show backend errors rather than substituting mock content.

Run the backend from its directory with `npm run dev`; Nodemon watches the TypeScript entry point and restarts it when source files change.

## Optional public profile links

Set these frontend environment variables to show the matching links:

- `VITE_CONTACT_EMAIL`
- `VITE_LINKEDIN_URL`
- `VITE_RESUME_URL`

The hero photography is served by Unsplash with responsive image parameters; the AshenAudit mark is stored at `public/images/Ashenaudit.png`. Update the hero image source in `src/components/Hero.jsx` if you want to use a personal photo instead.

## Checks

```sh
npm run build
npm run lint
```
