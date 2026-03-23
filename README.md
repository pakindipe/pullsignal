# PullSignal

PullSignal is a GitHub PR review assistant designed to help engineers triage pull requests faster.
It ingests pull request metadata, assigns a simple risk score, and surfaces the changes most likely
to deserve extra reviewer attention.

This repository is intentionally scoped as a portfolio-friendly MVP:

- a modern TypeScript monorepo
- a Next.js dashboard
- shared domain logic for PR analysis
- GitHub-backed ingestion with mock fallback

## Why this project matters

This project is relevant for SWE internships because it demonstrates:

- product thinking around developer workflows
- full-stack architecture instead of a toy script
- typed domain modeling
- API design
- a roadmap for auth, background jobs, and persistence

## MVP features

- dashboard showing open pull requests
- per-PR risk score
- highlighted risk factors
- simple API routes for health and PR data
- reusable analysis logic in a shared package

## Monorepo layout

```text
apps/
  web/                Next.js app and API routes
packages/
  review-core/        Shared scoring logic and domain types
docs/
  architecture.md     Product and engineering plan
```

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the web app:

   ```bash
   npm run dev --workspace @pullsignal/web
   ```

3. Open `http://localhost:3000`.

## Environment variables

Copy `.env.example` to `.env.local` in `apps/web` or set these in your shell:

```bash
GITHUB_TOKEN=your_github_token
GITHUB_OWNER=octocat
GITHUB_REPO=hello-world
GITHUB_CLIENT_ID=github_oauth_app_client_id
GITHUB_CLIENT_SECRET=github_oauth_app_client_secret
APP_URL=http://localhost:3000
```

If `GITHUB_TOKEN`, `GITHUB_OWNER`, and `GITHUB_REPO` are set, PullSignal will fetch live pull
requests from GitHub. Otherwise it falls back to the bundled mock dataset.

If `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` are set, the app also enables a GitHub OAuth
connect flow. After connecting, you can choose one of your accessible repositories directly from
the UI.

## Creating a GitHub OAuth app

1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Create a new OAuth App
3. Set the homepage URL to `http://localhost:3000`
4. Set the authorization callback URL to `http://localhost:3000/api/auth/github/callback`
5. Copy the client ID and client secret into your local environment

The current MVP stores the OAuth access token in an HTTP-only cookie for local development. Before
going public, move that token storage into an encrypted server-side session or database-backed auth
layer.

## Roadmap

1. Add GitHub OAuth and repo connection flow
2. Persist repositories and pull requests in Postgres
3. Run background sync jobs on a schedule or webhook events
4. Add file-level heuristics and reviewer suggestions
5. Add tests around scoring and API behavior
