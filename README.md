# Tanushka Gupta — Developer Portfolio

A full-stack personal portfolio built with React, TypeScript, Vite, Tailwind CSS, and a lightweight Node.js + SQLite backend.

## Features

- **Responsive Sections:** Home, About Me, Skills, Services, Experience, Projects, Certifications, and Contact
- **Dark & Light Theme:** Persisted theme preference with smooth transitions and accessible reduced-motion support
- **Interactive Previews:** Uncropped lightbox modal for certificates, internship completion certificates, and project screenshots
- **Backend API:** Node.js HTTP server (`server/index.mjs`) with automatic SQLite (`node:sqlite`) schema initialization & seeding
- **Secure Admin APIs:** Fail-closed admin authentication (`ADMIN_KEY` >= 16 chars), timing-safe verification, signed Bearer session tokens, rate limiting, and input/URL validation

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, React Icons
- **Backend:** Node.js 22+ (`node:http`, `node:sqlite`)

## Getting Started (Fresh Clone)

### 1. Prerequisites

- **Node.js 22+** (required for built-in `node:sqlite`)

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

(On Windows PowerShell, `Copy-Item .env.example .env` or `cp .env.example .env` both work.)

Then edit `.env` and set a strong `ADMIN_KEY` (at least 16 characters, not the placeholder) if you want to enable protected admin endpoints:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> **Security notes:**
> - Never commit `.env` or SQLite database files (`*.db`, `*.db-shm`, `*.db-wal`).
> - Admin endpoints (`/api/admin/verify`, `/api/stats`, `GET/PATCH/DELETE /api/contact`, `PUT /api/profile`, `POST/DELETE` content routes) fail closed (`503`) unless a valid `ADMIN_KEY` (>= 16 chars, non-placeholder) is configured in `.env` or your process environment.
> - Authenticate via `POST /api/admin/login` (returns a signed Bearer session token) or pass `x-admin-key: <key>` / `Authorization: Bearer <key-or-token>`.

### 4. Run in development

```bash
npm run dev
```

This automatically initializes and seeds the SQLite database (at `PORTFOLIO_DB_PATH` or `server/portfolio.db`) if missing and starts:
- Frontend dev server at `http://localhost:5173`
- Backend API server at `http://localhost:4000`

### 5. Typecheck, lint, and production build

```bash
npm run typecheck
npm run lint
npm run build
```

### 6. Run production build + API server

```bash
npm run build
npm start
```

Then open `http://localhost:4000` in your browser.
