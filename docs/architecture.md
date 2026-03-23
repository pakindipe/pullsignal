# PullSignal Architecture

## Product goal

Help reviewers answer two questions quickly:

1. Which pull requests deserve attention right now?
2. Which changes inside a pull request are most likely to hide regressions?

## MVP system design

### Web app

- Next.js App Router frontend
- server-side API routes for health and pull request data
- dashboard for ranked PR triage

### Shared domain package

- pull request types
- risk heuristics
- recommendation generation

### Data strategy

The current MVP uses in-memory mock data so the product can be demoed immediately.
The production path is:

1. GitHub OAuth to connect organizations and repositories
2. webhook receiver or scheduled sync job
3. Postgres for repositories, pull requests, files, and findings
4. queue-backed workers for analysis

## Risk scoring heuristics

The current score is intentionally simple and explainable:

- large lines changed increase risk
- more touched files increase risk
- backend, auth, payment, and config files increase risk
- low test coverage signal increases risk
- stale PRs get a smaller attention boost

## Suggested next milestones

1. Add repository connection and OAuth
2. Replace mock data with GitHub REST or GraphQL ingestion
3. Store snapshots in a database
4. Add trend views and reviewer workload insights
5. Introduce tests and CI

