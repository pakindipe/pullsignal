export type ReviewPriority = "low" | "medium" | "high";

export interface PullRequestFile {
  path: string;
  additions: number;
  deletions: number;
  testTouched: boolean;
}

export interface PullRequestSnapshot {
  id: number;
  number: number;
  title: string;
  author: string;
  repository: string;
  createdAt: string;
  updatedAt: string;
  status: "open" | "merged" | "closed";
  fileCount: number;
  additions: number;
  deletions: number;
  reviewersRequested: number;
  commentsCount: number;
  files: PullRequestFile[];
}

export interface RiskFactor {
  label: string;
  detail: string;
  weight: number;
}

export interface PullRequestAnalysis {
  pullRequest: PullRequestSnapshot;
  score: number;
  priority: ReviewPriority;
  riskFactors: RiskFactor[];
  summary: string;
}

