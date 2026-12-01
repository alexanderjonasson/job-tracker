# Job Tracker

[![CI](https://github.com/alexanderjonasson/job-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/alexanderjonasson/job-tracker/actions/workflows/ci.yml)

A full-stack web app for keeping track of job applications: company, role, link to the job ad and status (Applied → Interview → Offer / Rejected). I built it to learn full-stack development with Next.js, a database and Docker, and I use it myself while I'm looking for a job.

By [Alexander Jonasson](https://github.com/alexanderjonasson).

<p>
  <img src="docs/light.png" alt="Job Tracker in light mode" width="49%" />
  <img src="docs/dark.png" alt="Job Tracker in dark mode" width="49%" />
</p>

## Features

- Add job applications with company, role and an optional link to the ad
- Change the status of each application, with a colored badge per status
- See how many applications, interviews and offers you have
- Delete applications
- Light and dark mode, with a toggle that remembers your choice
- All data is stored in a PostgreSQL database
- The whole app (database, migrations and Next.js) starts with one command using Docker Compose

## Tech stack

- Next.js 16 (App Router) with TypeScript
- React Server Components and Server Actions
- Prisma ORM
- PostgreSQL
- Tailwind CSS
- Docker and Docker Compose
- Vitest for unit tests, and GitHub Actions for CI

## How it works

The home page is a Server Component that reads the applications straight from the database with Prisma, so the database connection never reaches the browser. The forms use Server Actions: they call functions on the server directly, without a separate API, and the input is validated on the server before anything is saved.

The validation lives in plain functions (`src/lib/job-input.ts`) that are unit-tested: company and role are required and limited in length, ids must be positive whole numbers, the status must be one the database knows, and a link is only saved if it's a real `http` or `https` address, so something like `javascript:...` can never end up in a link on the page.

Docker Compose runs three services:

- `db`: PostgreSQL, with a health check
- `migrate`: applies the Prisma migrations once the database is ready, then exits
- `app`: the Next.js app, built with a multi-stage Dockerfile and `output: "standalone"` to keep the image small

## CI

GitHub Actions runs on every pull request and every push to `main` (`.github/workflows/ci.yml`):

- **Checks:** type checking, ESLint and the unit tests
- **Docker Compose smoke test:** starts the whole app exactly as in "Getting started" below, then waits until the page answers. That proves the image builds, the migrations run and the app can read from the database.

## Getting started

You need Docker Desktop.

```bash
git clone https://github.com/alexanderjonasson/job-tracker.git
cd job-tracker
cp .env.example .env
docker compose up --build
```

Set your own password in `.env` (in both places), then open [http://localhost:3000](http://localhost:3000).

### Local development

To work on the code with hot reload, run only the database in Docker and Next.js on your machine (you also need Node.js):

```bash
npm install
docker compose up -d db
npx prisma migrate dev
npx prisma generate
npm run dev
```

Run the checks and tests:

```bash
npm run typecheck
npm run lint
npm test
```

## Next steps

- Notes for each application
- Filter applications by status
- Edit company, role and link
