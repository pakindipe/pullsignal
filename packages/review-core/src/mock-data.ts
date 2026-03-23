import type { PullRequestSnapshot } from "./types";

export const mockPullRequests: PullRequestSnapshot[] = [
  {
    id: 1,
    number: 184,
    title: "Refactor session handling for org-scoped auth",
    author: "maya",
    repository: "acme/platform",
    createdAt: "2026-03-17T14:10:00.000Z",
    updatedAt: "2026-03-20T18:55:00.000Z",
    status: "open",
    fileCount: 14,
    additions: 522,
    deletions: 203,
    reviewersRequested: 1,
    commentsCount: 2,
    files: [
      { path: "apps/api/src/auth/session.ts", additions: 110, deletions: 42, testTouched: false },
      { path: "apps/api/src/auth/permissions.ts", additions: 89, deletions: 13, testTouched: false },
      { path: "apps/web/src/lib/api-client.ts", additions: 35, deletions: 8, testTouched: false },
      { path: "packages/config/src/index.ts", additions: 12, deletions: 5, testTouched: false }
    ]
  },
  {
    id: 2,
    number: 185,
    title: "Add CSV export to billing dashboard",
    author: "jon",
    repository: "acme/platform",
    createdAt: "2026-03-21T11:05:00.000Z",
    updatedAt: "2026-03-22T21:22:00.000Z",
    status: "open",
    fileCount: 7,
    additions: 178,
    deletions: 54,
    reviewersRequested: 2,
    commentsCount: 4,
    files: [
      { path: "apps/web/src/app/billing/page.tsx", additions: 66, deletions: 10, testTouched: false },
      { path: "apps/api/src/routes/billing-export.ts", additions: 58, deletions: 14, testTouched: false },
      { path: "apps/api/tests/billing-export.test.ts", additions: 30, deletions: 0, testTouched: true }
    ]
  },
  {
    id: 3,
    number: 186,
    title: "Fix typo in onboarding tooltip copy",
    author: "riley",
    repository: "acme/growth-site",
    createdAt: "2026-03-22T09:00:00.000Z",
    updatedAt: "2026-03-22T09:14:00.000Z",
    status: "open",
    fileCount: 1,
    additions: 1,
    deletions: 1,
    reviewersRequested: 2,
    commentsCount: 0,
    files: [
      { path: "apps/web/src/components/tooltip.tsx", additions: 1, deletions: 1, testTouched: false }
    ]
  }
];

