<<<<<<< HEAD
# JobFlow - Job Application Management System
Developed a full-stack platform to manage job applications through a Kanban pipeline, with interview scheduling, reminders, resume versioning, activity tracking, analytics, and CSV export; implemented JWT-based authentication with refresh-token rotation and user-level access controls. 

Technologies: Java 21, Spring Boot, PostgreSQL, Redis, React, TypeScript, Tailwind CSS, Docker.
=======
# JobFlow

**A personal job application and career workflow management platform.**

[![CI/CD](https://github.com/YOUR_USERNAME/jobflow/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/YOUR_USERNAME/jobflow/actions)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Local Setup](#local-setup)
- [Running with Docker](#running-with-docker)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)

---

## Overview

JobFlow helps job seekers organize their entire job-search journey — from discovering a vacancy to receiving an offer. It provides Kanban-style tracking, interview scheduling, smart reminders, resume management, and rich analytics — all backed by a secure, production-grade Spring Boot API.

---

## Features

| Module | Description |
|--------|-------------|
| **Authentication** | JWT-based auth with refresh-token rotation, password reset, Redis token blacklist |
| **Job Applications** | Full CRUD, status tracking, search/filter/sort/pagination, CSV export |
| **Kanban Pipeline** | Drag-and-drop board across 7 status columns, backend-validated |
| **Interview Management** | Schedule/edit/cancel interviews, calendar view, outcome tracking |
| **Reminders** | Scheduled reminders with retry/backoff, in-app + email notifications |
| **Resume Manager** | Upload PDF/DOCX, version history, secure download |
| **Activity Timeline** | Full audit trail for every application |
| **Analytics Dashboard** | KPI cards, status distribution, trends, conversion rates |
| **Search & Export** | Global search, date range filters, CSV export |

---

## Tech Stack

### Backend
- **Java 21** · Spring Boot 3.3 · Spring Security · Spring Data JPA
- **PostgreSQL 16** · Flyway migrations · Redis 7
- **JWT** (JJWT 0.12) · BCrypt · Bean Validation
- **SpringDoc OpenAPI 3** · Spring Mail · Spring Actuator
- Maven Wrapper · Docker

### Frontend
- **React 18** · TypeScript · Vite 5
- **Tailwind CSS 3** · Lucide icons
- **TanStack Query v5** · React Router v6 · Zustand
- **React Hook Form + Zod** · Recharts
- **@dnd-kit** (drag-and-drop) · react-big-calendar · react-hot-toast

### Infrastructure
- Docker + Docker Compose
- GitHub Actions CI/CD
- Vercel (frontend) · Render (backend)

---

## Local Setup

### Prerequisites

- **Docker Desktop** 27+ (recommended) — runs backend + Postgres + Redis
- **Node.js 20+** — for frontend development
- **Java 21+** — only needed if building backend without Docker

### Quick Start (Docker)

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/jobflow.git
cd jobflow

# 2. Create your .env file
cp .env.example .env
# Edit .env and set a strong JWT_SECRET

# 3. Start everything
docker compose up --build

# Frontend:  http://localhost:3000
# Backend:   http://localhost:8081
# API Docs:  http://localhost:8081/swagger-ui.html
```

The Docker backend uses host port `8081` by default to avoid conflicts with other local projects. To use a different host port in PowerShell, set `BACKEND_PORT` before starting Compose, for example: `$env:BACKEND_PORT=8082`.

### Development Mode (hot-reload)

```bash
# 1. Start only infrastructure (Postgres + Redis + MailHog)
docker compose -f docker-compose.dev.yml up -d

# 2. Start backend (requires Java 21)
cd backend
cp .env.example .env   # fill in values
./mvnw spring-boot:run

# 3. Start frontend (new terminal)
cd frontend
npm install
npm run dev
# Open http://localhost:5173

# MailHog web UI (catch all emails in dev): http://localhost:8025
```

---

## Running with Docker

```bash
# Full stack (all services)
docker compose up --build

# Stop
docker compose down

# Stop and remove volumes (fresh start)
docker compose down -v
```

---

## API Documentation

When running, visit:

```
http://localhost:8080/swagger-ui.html
```

Or the raw OpenAPI spec:

```
http://localhost:8080/v3/api-docs
```

---

## Testing

### Backend tests

```bash
cd backend
./mvnw test
```

Tests use **Testcontainers** (requires Docker) for integration tests with a real PostgreSQL instance.

### Test categories

| Suite | Type |
|-------|------|
| `AuthControllerTest` | Integration — register, login, tokens, security |
| `ApplicationServiceTest` | Unit — CRUD, ownership, pagination |
| `SecurityTest` | Integration — cross-user access prevention |
| `AnalyticsServiceTest` | Unit — metric calculations |

---

## Deployment

### Backend → Render

1. Create a new **Web Service** on [render.com](https://render.com)
2. Connect your GitHub repository
3. Set **Docker** as the environment, root directory `backend`
4. Add all environment variables from `.env.example`
5. Add a **PostgreSQL** managed database and a **Redis** instance on Render
6. Enable the **Render deploy hook** and add the URL as `RENDER_DEPLOY_HOOK_BACKEND` in GitHub Secrets

### Frontend → Vercel

```bash
cd frontend
npx vercel --prod
# Set VITE_API_BASE_URL to your Render backend URL
```

Or connect the GitHub repo to Vercel with:
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_BASE_URL=https://your-backend.onrender.com`

### GitHub Actions Secrets Required

| Secret | Description |
|--------|-------------|
| `RENDER_DEPLOY_HOOK_BACKEND` | Render deploy webhook URL |
| `VERCEL_TOKEN` | Vercel personal access token |
| `VERCEL_ORG_ID` | Vercel organization ID |
| `VERCEL_PROJECT_ID` | Vercel project ID |

---

## Environment Variables

See [`.env.example`](.env.example) for all required variables.

**Critical variables:**

| Variable | Description |
|----------|-------------|
| `JWT_SECRET` | Min 256-bit random string. Generate: `openssl rand -base64 64` |
| `DB_PASSWORD` | PostgreSQL password |
| `REDIS_PASSWORD` | Redis password (can be empty in dev) |
| `MAIL_USERNAME` / `MAIL_PASSWORD` | SMTP credentials for email notifications |

---

## Project Structure

```
jobflow/
├── backend/                    # Spring Boot application
│   ├── src/
│   │   ├── main/java/com/jobflow/
│   │   │   ├── auth/           # Authentication & JWT
│   │   │   ├── user/           # User management
│   │   │   ├── application/    # Job applications (central module)
│   │   │   ├── interview/      # Interview scheduling
│   │   │   ├── reminder/       # Reminders + background processor
│   │   │   ├── notification/   # In-app notifications
│   │   │   ├── resume/         # Resume file management
│   │   │   ├── activity/       # Activity timeline
│   │   │   ├── analytics/      # Dashboard metrics
│   │   │   ├── export/         # CSV export
│   │   │   ├── config/         # Spring config beans
│   │   │   ├── security/       # JWT filter, UserPrincipal
│   │   │   ├── common/         # Shared classes
│   │   │   └── exception/      # Global error handling
│   │   └── resources/
│   │       ├── db/migration/   # Flyway SQL migrations (V1–V10)
│   │       ├── application.yml
│   │       └── application-test.yml
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/                   # React + TypeScript application
│   ├── src/
│   │   ├── api/                # Axios API clients
│   │   ├── components/         # Reusable UI components
│   │   │   ├── ui/             # Base components
│   │   │   ├── layout/         # AppLayout, Sidebar, Navbar
│   │   │   ├── applications/
│   │   │   ├── pipeline/       # Kanban board
│   │   │   ├── interviews/     # Calendar view
│   │   │   └── reminders/
│   │   ├── hooks/              # TanStack Query hooks
│   │   ├── pages/              # All route pages
│   │   ├── store/              # Zustand auth store
│   │   ├── types/              # TypeScript interfaces
│   │   └── utils/              # Helpers, formatters
│   ├── Dockerfile
│   └── package.json
│
├── .github/
│   └── workflows/
│       └── ci-cd.yml           # GitHub Actions CI/CD
├── docker-compose.yml          # Full stack (production-like)
├── docker-compose.dev.yml      # Dev: infra only (Postgres + Redis)
├── .env.example                # Environment variable template
└── README.md
```

---

## Contributing

This is a personal project. If you find bugs or have suggestions, open an issue.

---

## License

MIT
>>>>>>> 2ec9083 (Initial commit)
