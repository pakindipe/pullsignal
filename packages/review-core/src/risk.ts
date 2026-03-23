import type {
  PullRequestAnalysis,
  PullRequestSnapshot,
  ReviewPriority,
  RiskFactor
} from "./types";

const SENSITIVE_PATHS = [
  /auth/i,
  /payment/i,
  /billing/i,
  /config/i,
  /migration/i,
  /database/i,
  /api/i
];

function clampScore(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function classifyPriority(score: number): ReviewPriority {
  if (score >= 70) {
    return "high";
  }

  if (score >= 40) {
    return "medium";
  }

  return "low";
}

function getRiskFactors(pr: PullRequestSnapshot): RiskFactor[] {
  const factors: RiskFactor[] = [];
  const changedLines = pr.additions + pr.deletions;
  const touchedSensitivePaths = pr.files.filter((file) =>
    SENSITIVE_PATHS.some((pattern) => pattern.test(file.path))
  );
  const hasTests = pr.files.some((file) => file.testTouched);
  const hoursSinceUpdate =
    (Date.now() - new Date(pr.updatedAt).getTime()) / (1000 * 60 * 60);

  if (changedLines >= 600) {
    factors.push({
      label: "Large diff",
      detail: `${changedLines} total lines changed across the pull request.`,
      weight: 28
    });
  } else if (changedLines >= 250) {
    factors.push({
      label: "Medium-large diff",
      detail: `${changedLines} total lines changed may slow review quality.`,
      weight: 16
    });
  }

  if (pr.fileCount >= 12) {
    factors.push({
      label: "Wide surface area",
      detail: `${pr.fileCount} files touched increases regression surface.`,
      weight: 18
    });
  } else if (pr.fileCount >= 6) {
    factors.push({
      label: "Several files changed",
      detail: `${pr.fileCount} files changed across multiple areas.`,
      weight: 10
    });
  }

  if (touchedSensitivePaths.length > 0) {
    const examples = touchedSensitivePaths
      .slice(0, 2)
      .map((file) => file.path)
      .join(", ");

    factors.push({
      label: "Sensitive code paths",
      detail: `Touches higher-risk areas such as ${examples}.`,
      weight: 20
    });
  }

  if (!hasTests) {
    factors.push({
      label: "No test changes detected",
      detail: "The diff does not appear to update or add tests.",
      weight: 14
    });
  }

  if (pr.reviewersRequested <= 1 && pr.commentsCount === 0) {
    factors.push({
      label: "Thin review coverage",
      detail: "Few requested reviewers and no discussion yet.",
      weight: 8
    });
  }

  if (hoursSinceUpdate >= 72) {
    factors.push({
      label: "Stale pull request",
      detail: "The PR has been waiting for attention for multiple days.",
      weight: 6
    });
  }

  return factors;
}

export function analyzePullRequest(pr: PullRequestSnapshot): PullRequestAnalysis {
  const riskFactors = getRiskFactors(pr);
  const baseScore = riskFactors.reduce((total, factor) => total + factor.weight, 12);
  const score = clampScore(baseScore);
  const priority = classifyPriority(score);
  const summary =
    priority === "high"
      ? "Review soon. This PR has multiple signals that make regressions more likely."
      : priority === "medium"
        ? "Worth a closer look. The diff spans enough surface area to deserve focused review."
        : "Lower-risk change based on current heuristics.";

  return {
    pullRequest: pr,
    score,
    priority,
    riskFactors,
    summary
  };
}

export function analyzePullRequests(prs: PullRequestSnapshot[]) {
  return [...prs]
    .map(analyzePullRequest)
    .sort((left, right) => right.score - left.score);
}

