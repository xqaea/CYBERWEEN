# CYBERWEEN 2026 — The Haunted World of Computer Science

A responsive Halloween-themed Computer Science activity built with Next.js, React, TypeScript, Tailwind CSS and Lucide icons. Designed for deployment on Vercel.

## Run locally

Use Node.js 20.9 or later and PostgreSQL. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to your Postgres connection string. Keep the connection string server-side. For a managed database, use the provider's pooled connection string for the app.

Apply [db/001_leaderboard.sql](db/001_leaderboard.sql) in the provider's SQL editor or with `psql` using a connection that can create tables and indexes.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Complete the escape room or quiz, then open the leaderboard and publish the score using a public nickname or the default anonymous alias. The server scores each completed activity separately, and the leaderboard shows the top 10 published runs. Scores from the old browser-only leaderboard are excluded.

## Deploy to Vercel

1. Create or connect a PostgreSQL database and apply the migration.
2. Import this repository as a Next.js project.
3. Set `DATABASE_URL` in Vercel for the deployment environment. Use a separate database for previews if they should have separate rankings.
4. Deploy, publish a test run, and verify it appears in a second browser.

Scoring is designed for casual play. The browser receives the question data and answer keys for immediate feedback, so server grading does not prove that a player solved the challenges unaided.
