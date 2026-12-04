# Job Tracker

[![CI](https://github.com/alexanderjonasson/job-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/alexanderjonasson/job-tracker/actions/workflows/ci.yml)

Keeps track of job applications: company, role, the link to the ad, your notes and where each one stands. It tells you which applications have gone two weeks without an answer, so you know who to follow up with.

<p>
  <img src="docs/applications.png" alt="The applications page with stats, search, status filters and the list" width="66%" />
  <img src="docs/mobile-dark.png" alt="The follow-up filter on a phone in dark mode" width="30%" />
</p>
<img src="docs/details-dark.png" alt="One application with its notes, status and a timeline of status changes" width="66%" />

## What it does

- Accounts, with every application belonging to its user
- Add, edit and delete applications, with notes for each one
- A timeline per application of when it was sent, got an interview, an offer or a rejection
- Search across company, role and notes, and filter by status or by *needs a follow-up*
- Response rate, interviews and offers, counted from the timeline
- Light and dark mode, and it works on a phone

Next.js 16 (Server Components and Server Actions), TypeScript, PostgreSQL with Prisma, Better Auth and Tailwind. The whole thing starts with one Docker Compose command.

## Things I thought about

**Data belongs to someone.** Every query filters on the signed-in user's id, including updates and deletes (`updateMany` with `{ id, userId }`), so sending someone else's id does nothing. Someone else's application gives the same 404 as one that doesn't exist. There's an end-to-end test that tries exactly that.

**Stats from history, not current status.** An application that got an interview and then a rejection is shown as *Rejected*, but it still counts as an interview. That's why status changes are stored as their own rows (`StatusChange`) instead of only overwriting the status.

**Filters live in the URL.** `/jobs?status=followup&q=react` is a plain GET form with no client-side state, so filters work without JavaScript, survive a reload and can be bookmarked.

**A migration that keeps data.** Accounts were added after the app was in use. The migration moves existing applications to a placeholder owner and gives them a timeline from their dates, and `npm run claim-jobs -- you@example.com` moves them to a real account.

**Validation with real messages.** Input is checked in plain functions ([`src/lib/job-input.ts`](src/lib/job-input.ts)) that are unit tested. Links must be http or https, so `javascript:` can never end up in an `href`, and a failed save keeps what you typed.

## Tests and CI

GitHub Actions runs on every pull request:

- type checks, ESLint and 26 unit tests (validation, follow-up dates, stats, time zones)
- the whole app built and started with Docker Compose, exactly as below, and then 7 Playwright tests against it: adding, editing and deleting, search and filters, signed-out redirects, closed auth endpoints, and one user trying to read and change another user's application

## Running it

You need Docker.

```bash
git clone https://github.com/alexanderjonasson/job-tracker.git
cd job-tracker
cp .env.example .env      # set a database password and an auth secret
docker compose up --build
```

Open http://localhost:3000 and create an account.

For development with hot reload, run only the database in Docker:

```bash
npm install
docker compose up -d db
npx prisma migrate dev
npm run dev
```

```bash
npm test                          # unit tests
npx playwright install chromium   # once
npm run test:e2e                  # end-to-end tests, with the app running
```

To run a hosted demo, set `DEMO_MODE=true` and run `npm run seed:demo`. That adds a *Try the demo account* button, and a GitHub Action resets the demo account every night if the `DEMO_DATABASE_URL` secret is set.
