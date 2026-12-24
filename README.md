# Job Tracker

[![CI](https://github.com/alexanderjonasson/job-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/alexanderjonasson/job-tracker/actions/workflows/ci.yml)

Keeps track of job applications: company, role, the link to the ad, your notes and where each one stands. It tells you which applications have gone two weeks without an answer, so you know who to follow up with.

**[Try the live demo](https://job-tracker-topaz-xi.vercel.app)**: press *Try the demo* and you get an account of your own with eight example applications. It's deleted within two days.

<img src="docs/start.png" alt="The start page with a demo button and a preview of applications at different stages" width="100%" />

<p>
  <img src="docs/applications.png" alt="The applications page: status filters and the funnel in a sidebar, and the applications in a table" width="66%" />
  <img src="docs/mobile-dark.png" alt="The follow-up filter on a phone in dark mode" width="30%" />
</p>
<img src="docs/board.png" alt="The board view: one column per status, with cards that can be dragged to a new column" width="66%" />

<img src="docs/details-dark.png" alt="One application with its notes, status and a timeline of status changes" width="66%" />

## What it does

- Accounts, with every application belonging to its user
- Add, edit and delete applications, with notes for each one
- A timeline per application of when it was sent, got an interview, an offer or a rejection
- A list view and a board view, where cards can be dragged from one status column to the next
- Search across company, role and notes, and filter by status or by *needs a follow-up*
- A funnel of how many were sent, answered, got an interview and got an offer, counted from the timeline
- A demo button that gives each visitor their own account with example data
- Light and dark mode, and it works on a phone

Next.js 16 (Server Components and Server Actions), TypeScript, PostgreSQL with Prisma, Better Auth and Tailwind. The whole thing starts with one Docker Compose command.

## Things I thought about

**Data belongs to someone.** Every query filters on the signed-in user's id, including updates and deletes (`updateMany` with `{ id, userId }`), so sending someone else's id does nothing. Someone else's application gives the same 404 as one that doesn't exist. There's an end-to-end test that tries exactly that.

**Stats from history, not current status.** An application that got an interview and then a rejection is shown as *Rejected*, but it still counts as an interview. That's why status changes are stored as their own rows (`StatusChange`) instead of only overwriting the status.

**Filters live in the URL.** `/jobs?status=followup&q=react` is a plain GET form with no client-side state, so filters work without JavaScript, survive a reload and can be bookmarked.

**Drag and drop with a fallback.** The board uses the browser's own drag and drop with `useOptimistic`, so a card moves at once while the Server Action saves it, and the page settles on what the server returns. Dragging needs a mouse, so every card also has the status select, which works with a keyboard, a screen reader and on a phone. An end-to-end test covers both.

**A migration that keeps data.** Accounts were added after the app was in use. The migration moves existing applications to a placeholder owner and gives them a timeline from their dates, and `npm run claim-jobs -- you@example.com` moves them to a real account.

**A demo nobody can break for anyone else.** *Try the demo* creates a new account with a random email and password and fills it with eight example applications, so visitors can edit and delete freely. A Vercel cron job runs every night and deletes demo accounts older than 24 hours, and the endpoint only answers with the right `CRON_SECRET`.

**Validation with real messages.** Input is checked in plain functions ([`src/lib/job-input.ts`](src/lib/job-input.ts)) that are unit tested. Links must be http or https, so `javascript:` can never end up in an `href`, and a failed save keeps what you typed.

## Tests and CI

GitHub Actions runs on every pull request:

- type checks, ESLint and unit tests (validation, follow-up dates, stats, stages, demo data, time zones)
- the whole app built and started with Docker Compose, exactly as below, and then Playwright tests against it: adding, editing and deleting, search and filters, the board, the demo, signed-out redirects, closed auth endpoints, one user trying to read and change another user's application, and axe-core accessibility checks of the start page, sign in, the list and the board in both themes

## Running it

You need Docker.

```bash
git clone https://github.com/alexanderjonasson/job-tracker.git
cd job-tracker
cp .env.example .env      # set a database password and an auth secret
docker compose up --build
```

Open http://localhost:3000 and create an account, or press *Try the demo*.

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
npm run test:e2e                  # end-to-end and accessibility tests, with the app running
```

The screenshots above are taken by `npm run readme-images` with the app running. The live demo runs on Vercel with a Neon Postgres database, and migrations run as part of the build. On Vercel, set `CRON_SECRET` so the nightly clean-up of demo accounts can run (see `vercel.json`).
