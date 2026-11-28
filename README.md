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
- Reporter-submitted content, report IDs, emails and technical identifiers are intentionally **not** machine-translated. Database-backed category names known to the seed are translated; unknown names fall back to their stored value.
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
│   ├── index.js                 # bootstrap: DB connect, dev seed, listen
│   ├── .env.example
│   └── src/
│       ├── app.js               # Express app, security middleware, routes
│       ├── seed.js              # categories, demo users, labelled sample reports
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
- MongoDB (local or Atlas) **or** no configuration at all for development — see below.
- Optional Cloudinary account for photo uploads.

### Install

```bash
git init                 # if starting from a plain folder
npm install
npm install-scripts approve esbuild mongodb-memory-server
```

The second command is needed with npm 11+, which blocks install scripts by default. It allows Vite's esbuild binary and the dev MongoDB binary to be prepared.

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
| `MONGODB_URI` | MongoDB connection string. **Required in production.** Leave blank in development to use an ephemeral in-memory MongoDB. |
| `JWT_SECRET` | Long random secret for signing tokens. Change in production. |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d`. |
| `CLIENT_URL` | Allowed CORS origin(s), comma-separated, e.g. `http://localhost:5173`. |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. |
| `ADMIN_EMAIL` | Admin account email used by the seed script. |
| `ADMIN_PASSWORD` | Admin password used by the seed script (required for production seeding). |

**`client/.env`**

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | API origin without trailing slash. Leave blank in development to use Vite's `/api` proxy; set to your deployed API URL in production. |

Never commit real credentials. `.env` files are git-ignored.

### MongoDB

- **Development with zero setup:** leave `MONGODB_URI` empty. The server starts `mongodb-memory-server` (a real MongoDB engine) and seeds it automatically on every start. Data is ephemeral by design.
- **Development/Production with MongoDB:** set `MONGODB_URI` (e.g. `mongodb://127.0.0.1:27017/tangail-watch` or an Atlas SRV URL). Geospatial and text indexes are created by the Mongoose models.

### Cloudinary

Create a Cloudinary account, copy the three `CLOUDINARY_*` values into `server/.env` and restart the API. Without them:
- the app starts normally;
- report/profile photo uploads return a descriptive `503` response;
- the UI continues to work for text-only reports.

No fake upload behaviour is implemented.

### Seed data

```bash
npm run seed
```

This creates:
- 9 categories and 6 subcategories;
- an admin account (`ADMIN_EMAIL` / `ADMIN_PASSWORD`, dev fallback `admin@tangailwatch.local` / `Admin@12345`);
- a demo citizen (`citizen@tangailwatch.local` / `Citizen@12345`);
- 4 fictional reports prefixed with `[SAMPLE]` and a `Sample` badge — they are **not** real incidents.

When using the in-memory dev database, seeding also happens automatically on server start.

### Run

```bash
npm run dev          # API on :5000 and Vite on :5173
npm run build        # production frontend build
npm run preview -w client  # preview build on :4173 (proxies /api to :5000)
npm start            # production API (after configure .env)
npm run lint         # frontend ESLint
npm run seed         # seed script
```

Open <http://localhost:5173>.

> **Troubleshooting:** If Vite logs `http proxy error … ECONNREFUSED` for `/api/*`, the frontend is running without the API. Start both together with `npm run dev` (not just `npm run dev:client`), or run `npm run dev:server` in a second terminal. Confirm the API with `curl http://localhost:5000/api/health`.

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
- Without `MONGODB_URI` the dev database is in-memory and resets on each restart. Use a real MongoDB for persistence.
- In-app notifications are polled by RTK Query; WebSockets are intentionally out of MVP scope.
- Email/SMS notifications, external authority integrations, automated verification and marker clustering are not implemented.
- Map tiles require internet access to OpenStreetMap.
- Localization covers the application UI and seeded category names. Free-text submitted by citizens is never auto-translated, and uncommon backend error strings fall back to their English source when no dictionary entry exists.
- Sample data is fictional and labelled; do not treat it as real civic information.

## Recommended next steps

1. Configure production MongoDB, JWT secret, CORS origin and Cloudinary.
2. Run `npm run seed` once against the production database with strong admin credentials.
3. Add automated test runners (Vitest/Playwright test suites) around the existing smoke scripts.
4. Add marker clustering and offline map tiles if needed at scale.
5. Add audit logs, two-factor authentication and email notifications before a public launch.
