# Lively — Personal Health Dashboard

A full-stack personal health tracking web application. The **frontend** (this repository) is built with React 19, TypeScript, and Vite. The **backend** is a separate FastAPI project that exposes a REST API with JWT authentication, daily health logs, weight tracking, dashboard analytics, and wearable gadget integration.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup Guide](#setup-guide)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [User Flow](#user-flow)
- [Frontend ↔ Backend Integration](#frontend--backend-integration)
- [API Overview](#api-overview)
- [Available Scripts](#available-scripts)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---



## Overview

**Lively** helps users monitor daily wellness: log nutrition, sleep, water, exercise, mood, and weight; view summary metrics and charts on a dashboard; manage their profile; and link a wearable device to import real sync data when available.


| Layer        | Location                                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend** | This repo — `lively-personal-health-dashboard`                                                                                                    |
| **Backend**  | [Health-track-Software-Engineering-Project-Spring-1405](https://github.com/Shayan-haghigat/Health-track-Software-Engineering-Project-Spring-1405) |


The frontend reads the API base URL from `VITE_API_BASE_URL` and sends `Authorization: Bearer <token>` on all protected requests.

---



## Architecture

```
┌─────────────────────┐         HTTPS/HTTP          ┌──────────────────────────┐
│  React Frontend     │  ────  VITE_API_BASE_URL ──▶ │  FastAPI Backend         │
│  (port 3000)        │       /api/v1/*             │  (port 8000)             │
│                     │                             │                          │
│  • Login / Register │                             │  • JWT auth + refresh    │
│  • Onboarding       │                             │  • Profile & logs        │
│  • Dashboard        │                             │  • Weight & dashboard    │
│  • Log Data         │                             │  • Gadget sync API       │
│  • Sync Watch       │                             │  • SQLite (dev)          │
└─────────────────────┘                             └──────────────────────────┘
```

Authentication tokens are stored in `localStorage` (`auth_token`, `refresh_token`). On `401`, the client attempts one token refresh via `/auth/refresh` before logging the user out.

---



## Features



### Authentication & session

- Register and login against `/api/v1/auth`
- Client-side password validation (8+ chars, upper, lower, digit) matching backend rules
- Access + refresh token storage; automatic refresh on expired access token
- Logout revokes refresh token on the server and clears local session



### Onboarding & profile

- First-time wizard: name, birth date, gender, height, **weight**, activity level
- Weight is saved to profile (`initial_weight_kg`) and recorded in `WeightLog` for the dashboard
- Profile page for editing details and updating today's weight



### Dashboard

- Live cards: calories, exercise minutes, weight, water
- Weekly sleep chart (zero-filled last 7 days)
- Daily mood selector (synced to backend)
- Wearable summary strip when real gadget data exists (steps, HR, calories burned, distance, active minutes)
- Auto-refresh when health data is logged elsewhere in the app



### Log Data

Tabs for logging daily metrics via POST/PUT to the backend:


| Tab      | Backend endpoint              |
| -------- | ----------------------------- |
| Meal     | `POST /logs/{date}/nutrition` |
| Sleep    | `POST` or `PUT /logs/`        |
| Water    | `POST` or `PUT /logs/`        |
| Weight   | `POST /weight/`               |
| Activity | `POST /logs/{date}/exercises` |
| Mood     | `POST` or `PUT /logs/`        |


All log dates use the **local calendar date** (`YYYY-MM-DD`) to align with the server's `date.today()`.

### Sync Watch

- Link a device through the backend gadget OAuth-style flow (`/gadget/auth/*`)
- **No mock/random health data** — the frontend never fabricates steps, calories, or heart rate
- Refresh loads real entries from `GET /gadget/sync` and today's summary from `GET /gadget/sync/today`
- Empty state when no wearable readings exist yet



### UI & responsiveness

- Soft UI design with Tailwind CSS v4, Framer Motion animations, Recharts charts
- Desktop sidebar + mobile top bar and bottom navigation
- Responsive layouts for dashboard, forms, and sync view

---



## Tech Stack



### Frontend (this repo)


| Technology             | Purpose                       |
| ---------------------- | ----------------------------- |
| React 19               | UI framework                  |
| TypeScript             | Type-safe development         |
| Vite 6                 | Dev server & production build |
| Tailwind CSS v4        | Styling                       |
| Motion (Framer Motion) | Animations                    |
| Recharts               | Sleep & chart visualization   |
| Lucide React           | Icons                         |
| React Helmet Async     | Document title & meta tags    |




### Backend (separate repo)


| Technology     | Purpose                              |
| -------------- | ------------------------------------ |
| FastAPI        | REST API                             |
| SQLModel       | ORM + validation                     |
| SQLite         | Development database                 |
| PyJWT + bcrypt | JWT auth & password hashing          |
| Uvicorn        | ASGI server                          |
| jdatetime      | Jalali timestamps for gadget records |
| Pytest         | API tests                            |


---



## Project Structure

```
lively-personal-health-dashboard/
├── src/
│   ├── App.tsx                    # Auth gate, onboarding, view routing
│   ├── main.tsx                   # React entry point
│   ├── index.css                  # Global styles & Soft UI tokens
│   ├── vite-env.d.ts              # Vite env types (VITE_API_BASE_URL)
│   ├── lib/
│   │   ├── api.ts                 # fetchWithAuth, refresh, logWeight, upsertDailyLog
│   │   ├── dates.ts               # Local dates, sleep chart fill, profile/password helpers
│   │   ├── events.ts              # health:data-updated (dashboard refresh)
│   │   └── utils.ts               # cn() classname helper
│   └── components/
│       ├── Sidebar.tsx            # Desktop sidebar + mobile nav
│       └── views/
│           ├── LoginView.tsx      # Sign in / sign up
│           ├── OnboardingView.tsx # First-time profile + weight
│           ├── DashboardView.tsx  # Metrics, sleep chart, mood, gadget summary
│           ├── LogDataView.tsx    # Meal, sleep, water, weight, activity, mood
│           ├── ProfileView.tsx    # Edit profile & weight
│           ├── SyncWatchView.tsx  # Device link & real sync data
│           └── ErrorView.tsx      # Static placeholder (not wired to live errors)
├── index.html
├── vite.config.ts
├── package.json
├── .env.example
└── README.md

Health-track-Software-Engineering-Project-Spring-1405/Backend/
└── core/
    ├── main.py                    # FastAPI app, CORS, routers
    ├── models.py                  # SQLModel models & enums
    ├── database.py                # SQLite engine, migrations, seed admin
    ├── security.py                # JWT, password hashing
    ├── auth_routes.py             # /auth/register, login, refresh, logout
    ├── profile_routes.py          # /profile GET/PUT
    ├── logs_routes.py             # Daily logs, nutrition, exercises
    ├── weight_routes.py           # /weight POST, history
    ├── dashboard_routes.py        # Summary & weekly charts
    ├── gadget_routes.py           # Wearable auth & sync
    ├── goals_routes.py            # Health goals (API only)
    ├── notifications_routes.py  # Notifications (API only)
    ├── admin_routes.py            # Admin endpoints
    └── requirements.txt
```

---



## Prerequisites


| Tool    | Version |
| ------- | ------- |
| Node.js | ≥ 18.x  |
| npm     | ≥ 9.x   |
| Python  | ≥ 3.10  |
| Git     | Latest  |


---



## Setup Guide



### 1. Clone the repositories

```bash
git clone https://github.com/iamparhamohhh/Health-track-app.git
git clone https://github.com/Shayan-haghigat/Health-track-Software-Engineering-Project-Spring-1405.git
```

Place both folders in the same parent directory, or anywhere on disk — only `VITE_API_BASE_URL` must point to the running backend.

### 2. Backend setup

```bash
cd Health-track-Software-Engineering-Project-Spring-1405/Backend

# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate

pip install -r requirements.txt
cd core
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

- API base: **[http://localhost:8000](http://localhost:8000)**
- Swagger UI: **[http://localhost:8000/swagger](http://localhost:8000/swagger)**
- SQLite DB `database.db` is created automatically in `core/` on first run
- Default admin (seeded): `admin@health.com` / `Admin1234`



### 3. Frontend setup

Open a **second terminal**:

```bash
cd lively-personal-health-dashboard
npm install
cp .env.example .env   # Windows: copy .env.example .env
```

Edit `.env` and set at minimum:

```env
VITE_API_BASE_URL="http://localhost:8000/api/v1"
```

---



## Environment Variables


| Variable            | Required | Description                                             |
| ------------------- | -------- | ------------------------------------------------------- |
| `VITE_API_BASE_URL` | **Yes**  | Backend API prefix, e.g. `http://localhost:8000/api/v1` |
| `APP_URL`           | No       | App host URL (optional, for deployment)                 |
| `GEMINI_API_KEY`    | No       | Unused by core health features                          |


> Vite only exposes variables prefixed with `VITE_` to the browser. Restart `npm run dev` after changing `.env`.

---



## Running the Application

**Terminal 1 — Backend:**

```bash
cd Health-track-Software-Engineering-Project-Spring-1405/Backend/core
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 — Frontend:**

```bash
cd lively-personal-health-dashboard
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)**

### Quick smoke test

1. **Register** with a strong password (e.g. `MyPass123`)
2. Complete **onboarding** including weight
3. On the **Dashboard**, confirm weight, mood, and empty/zero metrics where nothing is logged
4. **Log Data** → add a meal, water, or sleep entry → return to Dashboard (data should refresh)
5. **Sync Watch** → Link Device → Refresh (empty until real wearable data exists)
6. Stay logged in 15+ minutes and perform an action — session should refresh via token, not force logout

---



## User Flow

```
Register / Login
       │
       ▼
Profile check (GET /profile/)
       │
       ├── no full_name ──▶ Onboarding (PUT /profile/ + POST /weight/)
       │
       └── profile OK ────▶ Main app
                              ├── Dashboard
                              ├── Log Data
                              ├── Sync Watch
                              └── Profile
```

---



## Frontend ↔ Backend Integration


| Concern            | Implementation                                                     |
| ------------------ | ------------------------------------------------------------------ |
| Base URL           | `import.meta.env.VITE_API_BASE_URL` in `src/lib/api.ts`            |
| Auth header        | `Authorization: Bearer <access_token>` on protected routes         |
| Token storage      | `localStorage`: `auth_token`, `refresh_token`                      |
| Token refresh      | On `401`, POST `/auth/refresh` once, then retry; else logout       |
| Log dates          | `getLocalLogDate()` — local timezone, not UTC                      |
| Daily log conflict | POST `/logs/` → on `409`, PUT `/logs/{date}`                       |
| Dashboard refresh  | `notifyHealthDataUpdated()` after saves; `refreshKey` in `App.tsx` |
| Gadget sync        | No fabricated payloads; only reads/writes real API responses       |
| CORS               | Backend allows `http://localhost:3000` and Vite defaults           |


---



## API Overview

All routes are prefixed with `/api/v1`. Protected routes require `Authorization: Bearer <access_token>`.


| Group      | Prefix                   | Key endpoints                                                                     |
| ---------- | ------------------------ | --------------------------------------------------------------------------------- |
| Auth       | `/auth`                  | `POST /register`, `/login`, `/refresh`, `/logout`                                 |
| Profile    | `/profile`               | `GET /`, `PUT /`                                                                  |
| Daily logs | `/logs`                  | `POST /`, `PUT /{date}`, `GET /{date}`, `GET /range`                              |
| Nutrition  | `/logs/{date}/nutrition` | `POST /`, `GET /`                                                                 |
| Exercise   | `/logs/{date}/exercises` | `POST /`, `GET /`                                                                 |
| Weight     | `/weight`                | `POST /`, `GET /history`                                                          |
| Dashboard  | `/dashboard`             | `GET /summary`, `GET /charts/weekly?metric=...`                                   |
| Gadget     | `/gadget`                | `POST /auth/request`, `/auth/token`, `POST /sync`, `GET /sync`, `GET /sync/today` |
| Goals      | `/goals`                 | CRUD (backend only — not exposed in frontend UI yet)                              |
| Admin      | `/admin`                 | Admin-only management                                                             |


Interactive docs: **[http://localhost:8000/swagger](http://localhost:8000/swagger)**

### Dashboard summary fields used by the frontend

```json
{
  "calories_consumed": 0,
  "exercise_duration_minutes": 0,
  "latest_weight": { "weight_kg": 72.5 },
  "today": {
    "mood": "good",
    "water_intake_glasses": 6,
    "sleep_hours": 7.5
  }
}
```

---



## Available Scripts



### Frontend


| Command           | Description                                                  |
| ----------------- | ------------------------------------------------------------ |
| `npm run dev`     | Dev server at [http://localhost:3000](http://localhost:3000) |
| `npm run build`   | Production build → `dist/`                                   |
| `npm run preview` | Preview production build                                     |
| `npm run lint`    | TypeScript check (`tsc --noEmit`)                            |




### Backend


| Command                     | Description                           |
| --------------------------- | ------------------------------------- |
| `uvicorn main:app --reload` | Dev server (run from `Backend/core/`) |
| `pytest`                    | Run API tests (from `Backend/core/`)  |


---



## Troubleshooting


| Problem                        | Likely cause                     | Fix                                                          |
| ------------------------------ | -------------------------------- | ------------------------------------------------------------ |
| Network error on login         | Backend not running or wrong URL | Start uvicorn; verify `VITE_API_BASE_URL`                    |
| CORS error                     | Origin not allowed               | Backend `main.py` allows port 3000; restart backend          |
| Immediate logout after ~15 min | Refresh token missing/invalid    | Log in again; check `refresh_token` in localStorage          |
| Weight shows `—` on dashboard  | No `WeightLog` entry             | Log weight in Onboarding, Profile, or Log Data → Weight      |
| Gadget today summary empty     | No real sync data                | Link device; data appears only when backend receives entries |
| Onboarding skipped after error | Old bug — fixed                  | Profile errors now show Retry, not skip to dashboard         |
| `422` on profile save          | Empty invalid fields             | Fixed via `buildProfilePayload()` — omit empty strings       |


---



## License

This project is licensed under the terms in the [LICENSE](https://github.com/Shayan-haghigat/Health-track-Software-Engineering-Project-Spring-1405/blob/main/LICENSE) file of the backend repository.