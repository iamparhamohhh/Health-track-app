# 🌿 Lively — Personal Health Dashboard

> A modern, full-stack personal health tracking web application built with React + TypeScript on the frontend and FastAPI (Python) on the backend.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup Guide](#setup-guide)
  - [1. Clone the Repositories](#1-clone-the-repositories)
  - [2. Backend Setup](#2-backend-setup)
  - [3. Frontend Setup](#3-frontend-setup)
  - [4. Environment Variables](#4-environment-variables)
  - [5. Running the Application](#5-running-the-application)
- [API Overview](#api-overview)
- [License](#license)

---

## Overview

**Lively** is a comprehensive personal health dashboard that empowers users to monitor and improve their daily wellness. After a guided onboarding, users can log meals, workouts, mood, sleep, and water intake — all visualized through beautiful, animated charts and metric cards on a central dashboard.

The application is split into two repositories:

| Layer | Repository |
|-------|-----------|
| **Frontend** | This repository (`lively-personal-health-dashboard`) |
| **Backend** | [Health-track-Software-Engineering-Project-Spring-1405](https://github.com/Shayan-haghigat/Health-track-Software-Engineering-Project-Spring-1405) |

---

## Features

- 🔐 **JWT Authentication** — Secure login and registration with access/refresh token flow
- 🧭 **Onboarding Flow** — Profile setup wizard (name, age, gender, height, activity level)
- 📊 **Interactive Dashboard** — Live metrics for calories, exercise, weight, and water intake; weekly sleep chart powered by Recharts
- 📝 **Activity Logger** — Log meals (with calorie count), workouts (type, duration, intensity), and daily mood
- 🏋️ **Health Goals** — Set and track personal goals (weight loss/gain, steps, sleep, water, exercise, calories)
- 👤 **Profile Management** — View and edit personal health profile
- ⌚ **Sync Watch View** — Placeholder for wearable device integration
- 🎨 **Premium UI** — Smooth animations via Framer Motion, Tailwind CSS v4, responsive layout
- 🌙 **Jalali Calendar Support** — Backend timestamps support the Jalali (Solar Hijri) calendar

---

## Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| **React 19** | UI framework |
| **TypeScript** | Type-safe development |
| **Vite 6** | Build tool & dev server |
| **Tailwind CSS v4** | Utility-first styling |
| **Framer Motion** | Animations & transitions |
| **Recharts** | Data visualization |
| **Lucide React** | Icon library |
| **React Helmet Async** | SEO & document head management |

### Backend
| Technology | Purpose |
|-----------|---------|
| **FastAPI** | High-performance async REST API |
| **SQLModel** | ORM (built on SQLAlchemy + Pydantic) |
| **SQLite** | Embedded database (development) |
| **PyJWT** | JSON Web Token handling |
| **bcrypt** | Password hashing |
| **Uvicorn** | ASGI server |
| **jdatetime** | Jalali date/time support |
| **Pytest** | Testing framework |

---

## Project Structure

```
lively-personal-health-dashboard/       ← This repo (Frontend)
├── src/
│   ├── App.tsx                         # Root app with auth & routing logic
│   ├── main.tsx                        # Entry point
│   ├── index.css                       # Global styles
│   ├── lib/
│   │   ├── api.ts                      # Authenticated fetch helper
│   │   └── utils.ts                    # Utility functions (cn, etc.)
│   └── components/
│       ├── Sidebar.tsx                 # Navigation sidebar
│       └── views/
│           ├── LoginView.tsx           # Login & register screen
│           ├── OnboardingView.tsx      # First-time profile setup
│           ├── DashboardView.tsx       # Main health overview
│           ├── LogDataView.tsx         # Log meals / workouts / mood
│           ├── ProfileView.tsx         # User profile & settings
│           ├── SyncWatchView.tsx       # Wearable device sync
│           └── ErrorView.tsx           # Error boundary view
├── index.html
├── vite.config.ts
├── package.json
└── .env.example

Health-track-Software-Engineering-Project-Spring-1405/   ← Backend repo
└── Backend/
    ├── core/
    │   ├── main.py                     # FastAPI app, middleware, router registry
    │   ├── models.py                   # SQLModel database models
    │   ├── database.py                 # Database engine & session
    │   ├── security.py                 # JWT & password utilities
    │   ├── auth_routes.py              # /register, /login, /refresh, /logout
    │   ├── profile_routes.py           # /profile/ GET/PUT
    │   ├── logs_routes.py              # /logs/ daily activity logs
    │   ├── weight_routes.py            # /weight/ weight tracking
    │   ├── goals_routes.py             # /goals/ health goals
    │   ├── dashboard_routes.py         # /dashboard/summary & charts
    │   ├── admin_routes.py             # Admin-only endpoints
    │   └── conftest.py                 # Pytest fixtures
    └── requirements.txt
```

---

## Prerequisites

Make sure you have the following installed before proceeding:

| Tool | Version | Notes |
|------|---------|-------|
| **Node.js** | ≥ 18.x | [Download](https://nodejs.org/) |
| **npm** | ≥ 9.x | Comes with Node.js |
| **Python** | ≥ 3.10 | [Download](https://python.org/) |
| **Git** | Latest | [Download](https://git-scm.com/) |

---

## Setup Guide

### 1. Clone the Repositories

Clone both the frontend and backend into the same parent directory:

```bash
# Frontend
git clone https://github.com/<your-username>/lively-personal-health-dashboard.git

# Backend
git clone https://github.com/Shayan-haghigat/Health-track-Software-Engineering-Project-Spring-1405.git
```

---

### 2. Backend Setup

Navigate into the backend project:

```bash
cd Health-track-Software-Engineering-Project-Spring-1405/Backend
```

#### 2a. Create a Python virtual environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

#### 2b. Install dependencies

```bash
pip install -r requirements.txt
```

The `requirements.txt` includes:

```
fastapi
uvicorn
sqlmodel
bcrypt
PyJWT
fastapi_swagger
jdatetime
pytest
```

#### 2c. Start the backend server

Navigate into the `core/` directory (where `main.py` lives) and run:

```bash
cd core
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at: **http://localhost:8000**

Interactive API docs (Swagger UI) are served at: **http://localhost:8000/swagger**

> **Note:** The SQLite database (`database.db`) is automatically created on first startup inside the `core/` directory. No manual database setup is required.

---

### 3. Frontend Setup

Open a **new terminal** and navigate to the frontend project:

```bash
cd lively-personal-health-dashboard
```

#### 3a. Install dependencies

```bash
npm install
```

---

### 4. Environment Variables

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Open `.env` and configure:

```env
# Required for Gemini AI features (optional for core health tracking)
GEMINI_API_KEY="your_gemini_api_key_here"

# The URL where this app is hosted (use localhost for local dev)
APP_URL="http://localhost:3000"

# Base URL for the FastAPI backend — must match where uvicorn is running
VITE_API_BASE_URL="http://localhost:8000/api/v1"
```

> **`VITE_API_BASE_URL`** is the most critical variable. It must point to your running backend server. For local development this should be `http://localhost:8000/api/v1`.

---

### 5. Running the Application

#### Start the frontend dev server

```bash
npm run dev
```

The app will be available at: **http://localhost:3000**

#### Verify everything is working

1. Open **http://localhost:3000** in your browser
2. Click **Register** to create a new account
3. Complete the **onboarding** profile setup (name, age, gender, height, weight)
4. You'll land on the **Dashboard** — start logging your health data!

---

## API Overview

All backend endpoints are prefixed with `/api/v1`. The API uses **JWT Bearer token** authentication.

| Route Group | Prefix | Description |
|-------------|--------|-------------|
| Authentication | `/api/v1/auth` | Register, Login, Refresh token, Logout |
| Profile | `/api/v1/profile` | Get & update user profile |
| Daily Logs | `/api/v1/logs` | Create & update daily health logs (mood, sleep, water) |
| Nutrition | `/api/v1/logs/{date}/nutrition` | Log meals with calories & macros |
| Exercise | `/api/v1/logs/{date}/exercises` | Log workouts with type, duration, intensity |
| Weight | `/api/v1/weight` | Track weight over time |
| Goals | `/api/v1/goals` | Set and manage health goals |
| Dashboard | `/api/v1/dashboard` | Summary stats & weekly chart data |
| Admin | `/api/v1/admin` | Admin-only user management |

Full interactive documentation is available at **http://localhost:8000/swagger** while the server is running.

---

## Available Scripts

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server on port 3000 |
| `npm run build` | Build production bundle |
| `npm run preview` | Preview the production build |
| `npm run lint` | TypeScript type checking |

### Backend

| Command | Description |
|---------|-------------|
| `uvicorn main:app --reload` | Start dev server with hot reload |
| `pytest` | Run test suite (from `core/` directory) |

---

## License

This project is licensed under the terms included in the [LICENSE](https://github.com/Shayan-haghigat/Health-track-Software-Engineering-Project-Spring-1405/blob/main/LICENSE) file of the backend repository.
