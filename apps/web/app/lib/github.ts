import type { PullRequestFile, PullRequestSnapshot } from "@pullsignal/review-core";
import { getResolvedGitHubConfig } from "./env";

export interface GitHubRepository {
  id: number;
  full_name: string;
  owner: {
    login: string;
  };
  name: string;
  private: boolean;
  updated_at: string;
}

export interface GitHubViewer {
  login: string;
  avatar_url: string;
  html_url: string;
}

interface GitHubPullRequestListItem {
  number: number;
  title: string;
  state: "open" | "closed";
  created_at: string;
  updated_at: string;
  user: {
    login: string;
  };
  requested_reviewers: Array<{ login: string }>;
  comments: number;
}

interface GitHubPullRequestDetails {
  additions: number;
  deletions: number;
  changed_files: number;
}

interface GitHubPullRequestFile {
  filename: string;
  additions: number;
  deletions: number;
}

const GITHUB_API_BASE = "https://api.github.com";

function isTestFile(path: string) {
  return /test|spec/i.test(path);
}

async function githubFetch<T>(path: string, tokenOverride?: string): Promise<T> {
  const config = await getResolvedGitHubConfig();
  const token = tokenOverride ?? config.token;

  if (!token) {
    throw new Error("Missing GitHub token.");
  }

  const response = await fetch(`${GITHUB_API_BASE}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "PullSignal"
    },
    next: {
      revalidate: 300
    }
  });

  if (!response.ok) {
    throw new Error(`GitHub API request failed: ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as T;
}

async function fetchPullRequestFiles(owner: string, repo: string, number: number) {
  return githubFetch<GitHubPullRequestFile[]>(`/repos/${owner}/${repo}/pulls/${number}/files`);
}

async function fetchPullRequestDetails(owner: string, repo: string, number: number) {
  return githubFetch<GitHubPullRequestDetails>(`/repos/${owner}/${repo}/pulls/${number}`);
}

function mapFiles(files: GitHubPullRequestFile[]): PullRequestFile[] {
  return files.map((file) => ({
    path: file.filename,
    additions: file.additions,
    deletions: file.deletions,
    testTouched: isTestFile(file.filename)
  }));
}

export async function fetchRepositoryPullRequests(): Promise<PullRequestSnapshot[]> {
  const config = await getResolvedGitHubConfig();

  if (!config.token || !config.owner || !config.repo) {
    return [];
  }

  const owner = config.owner;
  const repo = config.repo;

  const pullRequests = await githubFetch<GitHubPullRequestListItem[]>(
    `/repos/${owner}/${repo}/pulls?state=open&per_page=10&sort=updated&direction=desc`
  );

  const snapshots = await Promise.all(
    pullRequests.map(async (pullRequest) => {
      const [details, files] = await Promise.all([
        fetchPullRequestDetails(owner, repo, pullRequest.number),
        fetchPullRequestFiles(owner, repo, pullRequest.number)
      ]);

      return {
        id: pullRequest.number,
        number: pullRequest.number,
        title: pullRequest.title,
        author: pullRequest.user.login,
        repository: `${owner}/${repo}`,
        createdAt: pullRequest.created_at,
        updatedAt: pullRequest.updated_at,
        status: pullRequest.state,
        fileCount: details.changed_files,
        additions: details.additions,
        deletions: details.deletions,
        reviewersRequested: pullRequest.requested_reviewers.length,
        commentsCount: pullRequest.comments,
        files: mapFiles(files)
      } satisfies PullRequestSnapshot;
    })
  );

  return snapshots;
}

export async function fetchViewer(tokenOverride?: string) {
  return githubFetch<GitHubViewer>("/user", tokenOverride);
}

export async function fetchViewerRepositories() {
  const repositories = await githubFetch<GitHubRepository[]>(
    "/user/repos?sort=updated&per_page=20&affiliation=owner,collaborator,organization_member"
  );

  return repositories.sort(
    (left, right) =>
      new Date(right.updated_at).getTime() - new Date(left.updated_at).getTime()
  );
}

export async function exchangeCodeForToken(code: string) {
  const config = await getResolvedGitHubConfig();

  if (!config.clientId || !config.clientSecret) {
    throw new Error("Missing GitHub OAuth app credentials.");
  }

  const response = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "PullSignal"
    },
    body: JSON.stringify({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code
    }),
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`GitHub OAuth token exchange failed: ${response.status}`);
  }

  const payload = (await response.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  if (!payload.access_token) {
    throw new Error(payload.error_description ?? payload.error ?? "Missing access token.");
  }

  return payload.access_token;
}
