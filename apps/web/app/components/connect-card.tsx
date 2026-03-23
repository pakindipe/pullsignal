import type { GitHubRepository } from "../lib/github";

interface ConnectCardProps {
  connected: boolean;
  oauthReady: boolean;
  currentRepo?: string;
  currentUser?: string;
  repositories: GitHubRepository[];
}

export function ConnectCard({
  connected,
  oauthReady,
  currentRepo,
  currentUser,
  repositories
}: ConnectCardProps) {
  return (
    <section className="panel">
      <h2>Connect GitHub</h2>
      {connected ? (
        <>
          <p>
            Connected as <strong>{currentUser ?? "GitHub user"}</strong>.
          </p>
          <p className="muted">
            Choose a repository to analyze. PullSignal will rank open pull requests from that repo.
          </p>
          <form action="/api/github/select-repo" method="POST" className="stack-form">
            <label className="form-label" htmlFor="repository">
              Repository
            </label>
            <select
              className="input"
              defaultValue={currentRepo ?? ""}
              id="repository"
              name="repository"
            >
              <option value="" disabled>
                Select a repository
              </option>
              {repositories.map((repository) => (
                <option key={repository.id} value={repository.full_name}>
                  {repository.full_name}
                  {repository.private ? " (private)" : ""}
                </option>
              ))}
            </select>
            <button className="button" type="submit">
              Load pull requests
            </button>
          </form>

          {currentRepo ? <p className="muted">Current repository: {currentRepo}</p> : null}

          <form action="/api/auth/github/disconnect" method="POST">
            <button className="button button-secondary" type="submit">
              Disconnect GitHub
            </button>
          </form>
        </>
      ) : oauthReady ? (
        <>
          <p className="muted">
            Authorize PullSignal with GitHub to load repositories and analyze real pull requests.
          </p>
          <a className="button" href="/api/auth/github/start">
            Connect GitHub
          </a>
        </>
      ) : (
        <p className="muted">
          GitHub OAuth is not configured yet. Add `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, and
          `APP_URL` to enable one-click connect.
        </p>
      )}
    </section>
  );
}
