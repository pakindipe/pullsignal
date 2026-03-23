import { ConnectCard } from "./components/connect-card";
import { getGitHubSession, getResolvedGitHubConfig, hasGitHubOAuthConfig } from "./lib/env";
import { fetchViewerRepositories } from "./lib/github";
import { getAnalyzedPullRequests } from "./lib/pull-requests";

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export default async function HomePage() {
  const session = await getGitHubSession();
  const config = await getResolvedGitHubConfig();
  const { items: analyses, source } = await getAnalyzedPullRequests();
  const repositories =
    session.token && hasGitHubOAuthConfig() ? await fetchViewerRepositories().catch(() => []) : [];
  const highestRisk = analyses[0];
  const openCount = analyses.length;
  const highPriorityCount = analyses.filter((item) => item.priority === "high").length;
  const totalLinesChanged = analyses.reduce(
    (sum, item) => sum + item.pullRequest.additions + item.pullRequest.deletions,
    0
  );

  return (
    <main className="page-shell">
      <section className="hero">
        <div className="hero-card">
          <span className="eyebrow">Developer Workflow Intelligence</span>
          <h1>Review the pull requests that matter most first.</h1>
          <p>
            PullSignal ranks open pull requests by likely review risk using simple, explainable
            heuristics. It can ingest live GitHub pull requests when configured and falls back to
            curated mock data for demo mode.
          </p>
          <p className="muted">Current data source: {source === "github" ? "Live GitHub" : "Demo mode"}</p>
          {config.owner && config.repo ? (
            <p className="muted">
              Target repository: {config.owner}/{config.repo}
            </p>
          ) : null}
        </div>

        <div className="stats">
          <div className="hero-card stat-card">
            <span className="muted">Open PRs</span>
            <strong>{openCount}</strong>
            <span className="muted">Currently available for review</span>
          </div>
          <div className="hero-card stat-card">
            <span className="muted">High priority</span>
            <strong>{highPriorityCount}</strong>
            <span className="muted">Needs focused attention</span>
          </div>
          <div className="hero-card stat-card">
            <span className="muted">Lines changed</span>
            <strong>{formatNumber(totalLinesChanged)}</strong>
            <span className="muted">Across the active queue</span>
          </div>
        </div>
      </section>

      <section className="grid">
        <div className="panel">
          <h2>Priority Queue</h2>
          <p className="muted">
            Ranked by score so reviewers can spend their time where regressions are more likely.
          </p>

          <div className="pr-list">
            {analyses.map((analysis) => (
              <article className="pr-card" key={analysis.pullRequest.id}>
                <div className="pr-topline">
                  <div>
                    <h3>
                      #{analysis.pullRequest.number} {analysis.pullRequest.title}
                    </h3>
                    <p className="muted">
                      {analysis.pullRequest.repository} by {analysis.pullRequest.author}
                    </p>
                  </div>

                  <div className="pr-topline">
                    <span className="score-pill">Score {analysis.score}</span>
                    <span className="priority-pill" data-priority={analysis.priority}>
                      {analysis.priority} priority
                    </span>
                  </div>
                </div>

                <div className="meta-row">
                  <span className="meta-pill">{analysis.pullRequest.fileCount} files</span>
                  <span className="meta-pill">
                    {analysis.pullRequest.additions + analysis.pullRequest.deletions} lines changed
                  </span>
                  <span className="meta-pill">
                    {analysis.pullRequest.reviewersRequested} reviewers requested
                  </span>
                  <span className="meta-pill">{analysis.pullRequest.commentsCount} comments</span>
                </div>

                <p>{analysis.summary}</p>

                <div className="factor-list">
                  {analysis.riskFactors.map((factor) => (
                    <span className="factor-pill" key={factor.label}>
                      {factor.label}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="panel">
          <ConnectCard
            connected={Boolean(session.token)}
            oauthReady={hasGitHubOAuthConfig()}
            currentRepo={config.owner && config.repo ? `${config.owner}/${config.repo}` : undefined}
            currentUser={session.user}
            repositories={repositories}
          />

          <h2>Current Focus</h2>
          {highestRisk ? (
            <>
              <p>
                Highest-risk item right now is <strong>#{highestRisk.pullRequest.number}</strong> in{" "}
                <strong>{highestRisk.pullRequest.repository}</strong>.
              </p>
              <p className="muted">{highestRisk.summary}</p>
            </>
          ) : (
            <p className="muted">No open pull requests found yet for the configured repository.</p>
          )}

          <h2>Build Roadmap</h2>
          <div className="roadmap-list">
            <div className="roadmap-item">
              <strong>Connect GitHub</strong>
              <p className="muted">OAuth is in place; next is moving token storage server-side.</p>
            </div>
            <div className="roadmap-item">
              <strong>Persist data</strong>
              <p className="muted">Store PR snapshots, files, and findings in Postgres.</p>
            </div>
            <div className="roadmap-item">
              <strong>Automate analysis</strong>
              <p className="muted">Add webhook or queue-driven sync workers for fresh risk signals.</p>
            </div>
            <div className="roadmap-item">
              <strong>Add OAuth</strong>
              <p className="muted">Use GitHub App or OAuth flow so tokens are not manually copied.</p>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
