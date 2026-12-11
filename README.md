# Atmosphere — Full-Stack Weather Dashboard

A full-stack Weather Dashboard built with **pure JavaScript**, **React (Custom Hooks + `useEffect` + modular Components)**, **Express + oRPC**, **Orchid ORM + PostgreSQL**, **Docker**, and **free zero-key public APIs** (**Open-Meteo Weather**, **Official Joke API / JokeAPI**, and **DummyJSON / ZenQuotes**). No login or logout required.

---

## Tech Stack

- **Frontend:** React 19, Vite, Custom React Hooks (`useEffect`, `useState`, `useCallback`), `@orpc/client`, Lucide Icons
- **Backend:** Node.js (ESM JavaScript), Express, `@orpc/server` (`RPCHandler` + `CORSPlugin`), Zod validation
- **Database & ORM:** PostgreSQL 16 + **Orchid ORM** (`orchid-orm/node-postgres`) with auto-schema initialization & seeding
- **External APIs (100% Free, No API Key Required):**
  - Weather & City Geocoding: [Open-Meteo](https://open-meteo.com/)
  - Jokes: Official Joke API + JokeAPI fallback
  - Quotes: DummyJSON Quotes + ZenQuotes fallback
- **Containers:** Docker & Docker Compose (`postgres`, `backend`, `frontend` served by Nginx)

---

## Project Folder Structure

```text
Weather/
├── docker-compose.yml
├── .env.example
├── .dockerignore
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── app.js                  # Express + oRPC RPCHandler setup
│       ├── server.js               # Server startup + DB initialization
│       ├── config/                 # Environment, DB, and API endpoint configs
│       ├── models/                 # Orchid ORM BaseTable, tables, db instance, initDb
│       ├── services/               # Open-Meteo, Jokes, Quotes, and DB location services
│       ├── controller/             # Request handler controllers for oRPC procedures
│       └── router/                 # Modular oRPC routers + auto-loader index.js
└── frontend/
    ├── Dockerfile
    ├── nginx.conf                  # Serves React app & reverse-proxies /rpc -> backend
    ├── package.json
    ├── vite.config.js              # Dev proxy /rpc -> http://localhost:5000
    └── src/
        ├── App.jsx
        ├── index.css
        ├── config/                 # Frontend environment config
        ├── services/               # oRPC client (@orpc/client + RPCLink)
        ├── hooks/                  # Custom hooks using useEffect (useWeather, useSavedLocations, useDailyFun, useDebounce)
        └── components/             # Modular UI components (SearchBar, CurrentWeatherCard, ForecastList, SavedLocationsPanel, JokeWidget, QuoteWidget, Header, StatusBanner)
```

---

## How to Run on Your System

### Option 1: One-Command Docker Setup (Easiest — Works Everywhere)

Prerequisites: [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Docker Compose).

1. Open a terminal in the `Weather` folder and run:
   ```bash
   docker compose up --build
   ```
2. Open your browser:
   - **Frontend Dashboard:** `http://localhost:3000`
   - **Backend Health Check:** `http://localhost:5000/health`
   - **PostgreSQL:** `localhost:5432` (database `weather_dashboard`, user/pass `postgres`/`postgres`)
3. Stop everything cleanly with:
   ```bash
   docker compose down
   ```

> No `.env` file or API keys are required—Docker Compose provides working defaults and the backend automatically creates PostgreSQL tables and seeds starter cities (`London`, `Tokyo`) on first boot.

---

### Option 2: Run Locally with Node.js (Development Mode)

Prerequisites: **Node.js >= 20** and **PostgreSQL 16** (either installed locally or started via Docker).

1. **Start PostgreSQL** (via Docker, or use your local PostgreSQL instance):
   ```bash
   docker compose up -d postgres
   ```
   *(If using your own local PostgreSQL instead of Docker, create a database named `weather_dashboard` and copy `backend/.env.example` to `backend/.env` with your PostgreSQL `DATABASE_URL`.)*

2. **Install dependencies** (skip if already installed):
   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   ```

3. **Start the Backend (Terminal 1):**
   ```bash
   npm --prefix backend run dev
   ```
   Runs Express + oRPC on `http://localhost:5000` and auto-initializes Orchid ORM tables.

4. **Start the Frontend (Terminal 2):**
   ```bash
   npm --prefix frontend run dev
   ```
   Runs Vite dev server on `http://localhost:5173` (automatically proxies `/rpc` and `/health` to `http://localhost:5000`).

---

## How Anyone Else Can Run Your Code on Their System

When a teammate, reviewer, or evaluator clones your repository:

```bash
git clone <your-github-repo-url>
cd Weather
```

### Method A (Fastest on any OS: Windows / macOS / Linux)
```bash
docker compose up --build
```
They immediately get PostgreSQL + Backend + Frontend running at `http://localhost:3000` with zero manual DB setup or API key configuration.

### Method B (Local Node.js without Docker for app code)
```bash
npm --prefix backend install
npm --prefix frontend install
# Ensure PostgreSQL is running and copy backend/.env.example -> backend/.env if custom credentials are needed
npm --prefix backend run db:init
npm --prefix backend run dev
# In a second terminal:
npm --prefix frontend run dev
```

---

## Git Branching & PR Submission Workflow

This repository is structured with a clean `main` base branch, **7 independent feature branches** (each with 2–3 commits), and a `develop` integration branch (currently checked out so you can run the complete app immediately):

| # | Branch | Purpose |
|---|--------|---------|
| 1 | `feature/database-orchid-orm` | PostgreSQL config, Orchid ORM `BaseTable`, `SavedLocation` & `WeatherLog` models, `initDb` |
| 2 | `feature/weather-api` | Open-Meteo free weather & geocoding service, controller, oRPC router |
| 3 | `feature/jokes-api` | Jokes API service with resilient fallback, controller, oRPC router |
| 4 | `feature/quotes-api` | Quotes API service with resilient fallback, controller, oRPC router |
| 5 | `feature/saved-locations` | Saved cities & search logs CRUD with Orchid ORM, controller, oRPC router |
| 6 | `feature/react-hooks-and-components` | `@orpc/client`, custom React hooks (`useEffect`), and modular dashboard components |
| 7 | `feature/docker-and-docs` | Dockerfiles, Nginx reverse proxy, `docker-compose.yml`, `.env.example`, and `README.md` |

### Pushing Branches & Opening PRs on GitHub

1. Create an empty repository on GitHub (do **not** initialize with README/gitignore).
2. Add your remote and push `main` plus all feature branches:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   git push -u origin --all
   ```
3. On GitHub, open a **Pull Request** for each `feature/*` branch targeting `main` (recommended merge order: #1 through #7; all 7 branches touch non-overlapping files and merge cleanly without conflicts).
