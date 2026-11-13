# Vithal Kerkar · Portfolio

Responsive React 19 and Vite portfolio with a compact profile, skills and project showcase, automatic local-time day/night ambience, and a separate API-backed admin workspace.

## Run locally

```sh
npm install
npm run dev
```

The public project listing requests `GET /api/projects` from `http://localhost:5000/api` by default. Set `VITE_API_BASE_URL` in a local `.env` file to use another API base URL. The admin login uses `POST /api/auth/login`; project changes use the protected project API and require a valid backend-issued token. Frontend route checks are only a convenience; backend authorization must enforce every protected operation.

The admin workspace has Overview, Projects, Achievements, and Profile & Settings sections. Project CRUD uses the existing API fields; category and featured markers are displayed if returned by the API but are not editable until the backend model supports them. Project images can be set by URL; file uploads need a storage endpoint.

## Checks

```sh
npm run build
npm run lint
```

The current backend does not provide achievements endpoints, project image uploads, profile settings, activity history, or `/api/auth/me`; these remain integration work. The public achievements section displays only real API data and an explicit loading, empty, or unavailable state. The contact form includes a subject and prepares a draft in the visitor's email app; it does not send or store messages. Set `VITE_CONTACT_EMAIL` to prefill the recipient address.

## Appearance and profile photo

The theme toggle selects Light or Dark and stores that preference in local storage. Atmospheric day/night effects follow local device time (day from 6:00 AM to 6:00 PM) independently of the chosen theme and recheck when the tab becomes visible. The same theme is shared by the public portfolio and admin pages.

The hero intentionally reserves an empty photo frame. To add a profile image later, place it at `public/images/profile.jpg` and replace the empty frame in `src/components/Hero.jsx` with:

```jsx
<div className="portrait-frame">
  <img src="/images/profile.jpg" alt="Portrait of Vithal Kerkar" />
</div>
```
