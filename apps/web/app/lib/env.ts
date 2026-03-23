import { cookies } from "next/headers";

function readEnv(name: string) {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

export async function getGitHubSession() {
  const cookieStore = await cookies();

  return {
    token: cookieStore.get("github_token")?.value,
    owner: cookieStore.get("github_owner")?.value,
    repo: cookieStore.get("github_repo")?.value,
    user: cookieStore.get("github_user")?.value
  };
}

export function getGitHubConfig() {
  return {
    token: readEnv("GITHUB_TOKEN"),
    owner: readEnv("GITHUB_OWNER"),
    repo: readEnv("GITHUB_REPO"),
    clientId: readEnv("GITHUB_CLIENT_ID"),
    clientSecret: readEnv("GITHUB_CLIENT_SECRET"),
    appUrl: readEnv("APP_URL") ?? "http://localhost:3000"
  };
}

export async function getResolvedGitHubConfig() {
  const config = getGitHubConfig();
  const session = await getGitHubSession();

  return {
    token: session.token ?? config.token,
    owner: session.owner ?? config.owner,
    repo: session.repo ?? config.repo,
    user: session.user,
    clientId: config.clientId,
    clientSecret: config.clientSecret,
    appUrl: config.appUrl
  };
}

export async function hasGitHubRepoConfig() {
  const config = await getResolvedGitHubConfig();
  return Boolean(config.token && config.owner && config.repo);
}

export function hasGitHubOAuthConfig() {
  const config = getGitHubConfig();
  return Boolean(config.clientId && config.clientSecret);
}
