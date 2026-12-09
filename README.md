# Tangail Watch

**See it. Report it. Improve Tangail.**

Tangail Watch is an independent, community-powered civic reporting platform for Tangail, Bangladesh. Citizens report local problems with photos and locations, follow moderation and resolution progress, and explore approved reports on a public feed and interactive map. Administrators moderate submissions, manage users and categories, and monitor real platform statistics.

> **Not an emergency service. Not affiliated with any government authority.** Community reports are unverified observations, not established facts. Sensitive reports are restricted and never published automatically.

---

## Features

### Public
- Responsive landing page with real database statistics, category cards and recent approved reports.
- Browse reports with search, category/status/upazila/date filters, sorting, pagination and grid/list views.
- Report detail pages with photos, status timeline, verification state, map, share and abuse reporting.
- Interactive Leaflet/OpenStreetMap map with category/status filters and marker popups.
- About page with community guidelines, privacy policy, terms, safety information and disclaimer.

### Citizens
- Email/password registration and login with HTTP-only cookie sessions.
- Submit reports with multiple photos, map-based location selection (optional), browser geolocation, category/subcategory, upazila, locality, date observed and priority.
- Sensitive reporting mode with mandatory restricted/private visibility and location masking.
- Local draft saving.
- Dashboard with real user statistics, my reports, status history, notifications, profile/password/privacy management and account deletion.

### Administrators / moderators
- Admin dashboard with real statistics, category/upazila/status breakdowns and recent activity.
- Moderation queue: approve, reject, verify, update status, forward, resolve, archive, delete, duplicate marking.
- Internal moderation notes (never exposed publicly), abuse flags, public status messages.
- User role and suspension management, category/subcategory CRUD, notification feed.

### Security & privacy
- bcryptjs password hashing, JWT in HTTP-only cookies (never localStorage), secure/SameSite cookie options.
- Server-side RBAC on every protected endpoint; rate limiting on auth, submission and general API traffic.
- Zod validation on both frontend and backend, Mongo injection sanitization, Helmet, controlled CORS with credentials.
- Cloudinary credentials are optional: without them uploads return a clear 503 and the rest of the app works.
- Public serializers strip passwords, moderation notes, private user data and precise sensitive coordinates.

---

## Bilingual support (বাংলা / English)

The interface is fully bilingual. New visitors start in **Bangla**; a language switcher in the navbar (desktop dropdown and mobile sheet) switches instantly without a reload. The choice is stored in `localStorage` (`tangail-watch-language`) and restored on refresh across all routes, dashboards and forms. Switching languages does not clear form values, filters or the current page.

### Architecture

```
client/src/
  locales/            # centralized translation dictionaries (English source → Bangla)
    common.js  auth.js  home.js  reports.js  dashboard.js
    admin.js   about.js  forms.js  misc.js  extra.js  index.js
  context/LanguageContext.jsx   # provider: language, t, locale-aware formatters
  hooks/useLanguage.js          # component hook
  hooks/useZodResolver.js       # rebuilds Zod resolvers on language change
  utils/localization.js         # t(), storage, subscribers, bn-BD/en-US formatting
```

- `t("English source")` returns Bangla when active and the English source otherwise; missing keys fall back to the source string, so no raw key identifiers are shown.
- Dates and numbers use `bn-BD` / `en-US` via `formatDate`, `formatDateTime` and `formatNumber`.
- Zod schemas are factories (`createLoginSchema`, etc.) and `useZodResolver` rebuilds them on language change, so validation messages follow the active language without losing form values.
- Reporter-submitted content, report IDs, emails and technical identifiers are intentionally **not** machine-translated. Database-backed category names present in the dictionary are translated; unknown names fall back to their stored value.
- Bangla uses **Hind Siliguri** with slightly looser line height and safe wrapping; English uses **Inter**.

Add a translation by adding `"Exact English text": "বাংলা অনুবাদ"` to the appropriate file in `client/src/locales/`.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 6, JavaScript/JSX only, Tailwind CSS v4, shadcn/ui (project-local Radix-based components), React Router DOM, Redux Toolkit + RTK Query, React Hook Form, Zod, `@hookform/resolvers`, Lucide React, Sonner, Leaflet + React Leaflet, Framer Motion, date-fns |
| Backend | Node.js, Express 4, MongoDB + Mongoose 8, JWT, HTTP-only cookies, bcryptjs, Multer, Cloudinary, Zod, Helmet, CORS, express-rate-limit, express-mongo-sanitize, Morgan |
| Tooling | npm workspaces, ESLint 9, Git, environment variables, REST API |

**No TypeScript is used anywhere in the project.**

---

## Project structure

```
.
├── package.json                 # npm workspace scripts
├── server/
│   ├── index.js                 # bootstrap: DB connect, listen
│   ├── .env.example
│   └── src/
│       ├── app.js               # Express app, security middleware, routes
│       ├── seed.js              # idempotent real reference categories/subcategories
│       ├── createAdmin.js       # provision a real administrator from env credentials
│       ├── config/              # env, Mongoose connection, Cloudinary
│       ├── models/              # User, Report, Category, Notification
│       ├── controllers/         # auth, reports, admin, categories, users, notifications, dashboards
│       ├── routes/              # REST route modules
│       ├── middlewares/         # auth/RBAC, validation, uploads, rate limits, errors
│       ├── services/            # report queries, notifications
│       ├── validators/          # Zod schemas
│       └── utils/               # responses, errors, constants, geo masking
└── client/
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    └── src/
        ├── app/                 # Redux store + RTK Query base API
        ├── features/            # auth, reports, categories, notifications, admin, dashboard
        ├── components/          # ui (shadcn-style), common, forms, layout, reports, maps
        ├── pages/               # home, reports, reportIssue, map, auth, dashboard, admin, about
        ├── layouts/             # public and dashboard layouts
        ├── routes/              # app routes and protection
        ├── lib/                 # cn, schemas, constants
        ├── main.jsx / App.jsx / index.css
```

---

## Getting started

### Requirements
- Node.js 18+ (Node 24 tested).
- npm 9+.
- MongoDB (local or Atlas). A real `MONGODB_URI` is required in every environment.
- Optional Cloudinary account for photo uploads.

### Install

```bash
git init                 # if starting from a plain folder
npm install
npm install-scripts approve esbuild
```

The second command is needed with npm 11+, which blocks install scripts by default. It allows Vite's esbuild binary to be prepared.

### Environment

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`**

| Variable | Description |
| --- | --- |
| `PORT` | API port (default `5000`). |
| `NODE_ENV` | `development` or `production`. |
| `MONGODB_URI` | MongoDB connection string. **Required in every environment**; the API refuses to start without it. |
| `JWT_SECRET` | Long random secret for signing tokens. **Required.** |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d`. |
| `CLIENT_URL` | Allowed CORS origin(s), comma-separated, e.g. `http://localhost:5173`. **Required.** |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (optional; uploads return 503 without it). |
| `CLOUDINARY_API_KEY` | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD` | SMTP credentials. Required for password reset; reset requests return 503 without them. |
| `EMAIL_FROM` | Sender address for reset emails. **Required.** |
| `PASSWORD_RESET_TTL_MINUTES` | Reset link lifetime in minutes (default `30`). |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used only by `npm run create:admin` to provision the first real administrator. |

**`client/.env`**

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | API origin without trailing slash. Leave blank in development to use Vite's `/api` proxy; set to your deployed API URL in production. |

Never commit real credentials. `.env` files are git-ignored.

### MongoDB

- Set `MONGODB_URI` to a real deployment (e.g. `mongodb://127.0.0.1:27017/tangail-watch` or an Atlas SRV URL) in every environment. There is no in-memory or mock database fallback.
- Geospatial and text indexes are created by the Mongoose models. Data persists in the configured database.

### Cloudinary

Create a Cloudinary account, copy the three `CLOUDINARY_*` values into `server/.env` and restart the API. Without them:
- the app starts normally;
- report/profile photo uploads return a descriptive `503` response;
- the UI continues to work for text-only reports.

No fake upload behaviour is implemented.

### Reference data and first administrator

```bash
npm run seed           # idempotently upsert 21 real categories and 33 subcategories
npm run create:admin   # create the first administrator from ADMIN_* credentials
```

`npm run seed` only maintains the reference taxonomy in MongoDB (21 categories and 33 subcategories). It never deletes data and never creates users or reports. All reports and citizen accounts come from real submissions and registrations.

`npm run create:admin` reads `ADMIN_EMAIL`, `ADMIN_PASSWORD` and optional `ADMIN_NAME` from `server/.env`. There are no default credentials.

### Run

```bash
npm run dev          # API on :5000 and Vite on :5173
npm run build        # production frontend build
npm run preview -w client  # preview build on :4173 (proxies /api to :5000)
npm start            # production API (after configure .env)
npm run lint         # frontend ESLint
npm run seed         # upsert reference categories/subcategories
npm run create:admin # provision the first administrator
```

Open <http://localhost:5173>.

> **Troubleshooting:** If Vite logs `http proxy error … ECONNREFUSED` for `/api/*`, the frontend is running without the API. Start both together with `npm run dev` (not just `npm run dev:client`), or run `npm run dev:server` in a second terminal. Confirm the API with `curl http://localhost:5000/api/health`.

---

## Deploying to Vercel

The repository is configured as a **single Vercel project**: Vite builds the frontend into `client/dist`, and the Express API runs as one Node.js serverless function (`api/index.js`) that handles every `/api/*` request. Both share one domain, so the browser uses a relative `/api` URL — no CORS or cross-site cookie issues, and no `VITE_API_URL` required.

### 1. Import the project

Push to GitHub/GitLab/Bitbucket and import at <https://vercel.com/new>. Keep the **Root Directory** at the repository root. All build settings come from `vercel.json`:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `client/dist` |
| Install command | `npm install` |

Alternatively, from this directory: `npm i -g vercel && vercel && vercel --prod`.

### 2. Environment variables

Add these under **Project Settings → Environment Variables** (Production, and Preview if previews should use a separate database):

| Variable | Production value |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string. **Required.** |
| `JWT_SECRET` | Long random secret. **Required.** |
| `CLIENT_URL` | The deployed domain, e.g. `https://tangail-watch.vercel.app`. **Required** (CORS allow-list); several origins may be comma-separated. |
| `EMAIL_FROM` | Sender address. **Required** by config even if SMTP is unused. |
| `JWT_EXPIRES_IN` | Optional, default `7d`. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional; uploads return 503 without them. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `PASSWORD_RESET_TTL_MINUTES` | Optional; password reset returns 503 without them. |

`NODE_ENV=production` is set by Vercel for production deployments; it enables `Secure; SameSite=None` auth cookies. Leave `VITE_API_URL` **unset** — the built frontend calls `/api` on its own domain. Set it only when the API is hosted separately.

> Preview deployments inherit Production values unless overridden. Point Preview's `MONGODB_URI` at a staging database so test data never lands in production.

### 3. Deploy and verify

Deploy with `vercel --prod` or by pushing to the connected branch, then check:

- `https://<your-domain>/api/health` returns `{ "success": true, ... }`.
- `https://<your-domain>/` loads, and client-side routes such as `/reports` and `/map` work on refresh (SPA fallback in `vercel.json`).

### 4. Seed the database and create the first administrator

These are one-time **local** commands; Vercel does not run them. Use the same values as production:

```powershell
# Windows PowerShell
$env:MONGODB_URI = "mongodb+srv://..."
$env:JWT_SECRET = "..."
$env:CLIENT_URL = "https://your-domain.vercel.app"
$env:EMAIL_FROM = "Tangail Watch <no-reply@example.com>"
npm run seed
npm run create:admin
```

```bash
# macOS / Linux
export MONGODB_URI="mongodb+srv://..." JWT_SECRET="..." CLIENT_URL="https://your-domain.vercel.app" EMAIL_FROM="Tangail Watch <no-reply@example.com>"
npm run seed && npm run create:admin
```

Alternatively, place those values in `server/.env` locally (git-ignored) and run the scripts normally.

### 5. Hosting the API elsewhere (optional)

If the Express API lives on another platform, set `VITE_API_URL=https://your-api-origin` in the Vercel project and `CLIENT_URL=https://your-frontend-domain` on the API, then remove the `/api/:path*` rewrite from `vercel.json`. The browser will call the external origin directly.

### Vercel-specific notes

- **Upload size:** functions accept request bodies up to 4.5 MB by default; several large photos can trigger `413 FUNCTION_PAYLOAD_TOO_LARGE`. Compress photos, upload directly to Cloudinary, or enable the 20 MiB beta (`VERCEL_SUPPORT_LARGE_REQUEST_BODY=1`, Performance memory, Pro plan).
- **Live notifications:** the SSE stream at `/api/notifications/stream` can stay open up to 300 s, but the in-process pub/sub is scoped to one function instance, so events from other instances can be missed. RTK Query refetching is the fallback; guaranteed real-time delivery needs Redis pub/sub and a long-running service.
- **Rate limiting:** `express-rate-limit` keeps counters in memory per instance, not globally.
- **Database connections:** `api/index.js` caches the Mongoose connection per warm instance (pool size 10) to avoid connection storms.
- **Region:** functions run in `iad1` by default; on Pro, choose a region closer to Bangladesh if latency matters.

---

## API overview

All endpoints are prefixed with `/api`. Successful responses use `{ success, message, data, meta? }`; errors use `{ success: false, message, details? }`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | public | Register citizen |
| POST | `/auth/login` | public | Sign in (sets HTTP-only cookie) |
| POST | `/auth/logout` | auth | Sign out |
| GET | `/auth/me` | auth | Current user |
| GET | `/reports` | public | Approved public reports with filters/pagination |
| GET | `/reports/nearby` | public | Geospatial query |
| GET | `/reports/my-reports` | auth | Reporter's own reports |
| POST | `/reports` | auth | Submit report (multipart, rate limited) |
| GET | `/reports/:id` | public/auth | Safe report detail |
| PATCH | `/reports/:id` | auth | Edit own report (returns to moderation) |
| DELETE | `/reports/:id` | auth/admin | Delete own/admin report |
| POST | `/reports/:id/abuse` | auth | Flag content |
| GET | `/categories` | public | Active categories with subcategories |
| GET | `/categories/:id` | public | Category detail |
| GET | `/admin/dashboard/stats` | staff | Platform analytics |
| GET/PATCH/DELETE | `/admin/reports[/:id]` | staff | Moderation and management |
| PATCH | `/admin/reports/:id/{status,approve,reject,verify,note}` | staff | Status and notes |
| GET/PATCH | `/admin/users[/:id]/{role,status}` | admin | User management |
| POST/PATCH/DELETE | `/admin/categories[/:id]` | staff | Category management |
| GET | `/admin/notifications` | staff | Platform notifications |
| GET | `/notifications` | auth | In-app notifications |
| PATCH | `/notifications/:id/read`, `/notifications/read-all` | auth | Read state |
| GET | `/dashboard/public-stats`, `/dashboard/my-stats` | public/auth | Statistics |
| PATCH | `/users/me/profile`, `/users/me/password`, `/users/me/avatar` | auth | Profile management |
| DELETE | `/users/me` | auth | Account deletion |
| GET | `/health` | public | Health check |

---

## Moderation & privacy model

- New reports start `submitted`, `isApproved: false` and never appear in public feeds or map queries.
- `publicFilter` requires `isApproved: true`, `visibility: 'public'` and `isArchived: false`.
- Approving moves a report to `under_review` (public) and records an `approvedAt` timestamp.
- Every status change appends a history entry with public message and optional private note. Only public messages are returned by public/owner serializers.
- Sensitive reports must choose `restricted` or `private` visibility. Public coordinates are rounded to ~1° and locality fields are removed; restricted reports return 404 to non-staff.
- Reporter identity, moderation notes and abuse details are staff-only.

---

## Verification performed

The following checks were actually run in this workspace:

- `npm run build` — Vite production build **passed**.
- `npm run lint` — ESLint **passed** (0 errors).
- `node scripts/api-check.mjs` — 19/19 API checks passed: authentication, duplicate email, RBAC (403), sensitive visibility validation, creation, moderation approval, public visibility, status history, notifications, restricted-report hiding, abuse reports, safe user payload, logout.
- `node scripts/smoke.mjs` — 18/18 browser checks passed using headless Edge: home, stats, feed, detail, map markers, admin login, admin tables, citizen dashboard, profile and full report submission; no page or console errors.
- `node scripts/mobile-check.mjs` — 5/5 mobile checks passed: hamburger navigation, sheet menu, no horizontal overflow, map rendering, no page errors.
- `node scripts/sidebar-check.mjs` — 11/11 checks passed: citizen/admin sidebar visibility, width, header offset, collapse/reopen and mobile sheet navigation.
- `node scripts/i18n-check.mjs` — 20/20 checks passed: Bangla default, switcher, English switch, refresh persistence, Bangla rendering on 6 public routes plus both dashboards, form-value preservation across switch, and Bangla/English validation messages.
- Manual multipart check confirmed photo uploads return a clear `503` when Cloudinary is unconfigured.
- Verified the built preview on `:4173` proxies `/api` correctly and that killing the API shows “Live statistics unavailable” with dashes instead of misleading zero counts.

The smoke scripts are development utilities and require the dev servers to be running.

---

## Known limitations

- Without Cloudinary credentials there are no photo uploads; this is explicit, not simulated.
- Password reset requires SMTP configuration; without it, reset requests return 503 and no preview link is generated.
- In-app notifications are polled by RTK Query; WebSockets are intentionally out of MVP scope.
- Email/SMS notifications, external authority integrations, automated verification and marker clustering are not implemented.
- Map tiles require internet access to OpenStreetMap.
- Localization covers the application UI and seeded category names. Free-text submitted by citizens is never auto-translated, and uncommon backend error strings fall back to their English source when no dictionary entry exists.

## Recommended next steps

1. Configure a real MongoDB, JWT secret, CORS origin, Cloudinary and SMTP.
2. Run `npm run seed` once against the database, then `npm run create:admin` with strong credentials.
3. Add automated test runners (Vitest/Playwright test suites) around the existing smoke scripts.
4. Add marker clustering and offline map tiles if needed at scale.
5. Add audit logs, two-factor authentication and email notifications before a public launch.
