import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getGitHubConfig } from "../../../../lib/env";

export async function GET() {
  const config = getGitHubConfig();

  if (!config.clientId) {
    return NextResponse.json(
      { error: "GitHub OAuth is not configured. Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET." },
      { status: 400 }
    );
  }

  const state = randomUUID();
  const redirectUri = `${config.appUrl}/api/auth/github/callback`;
  const authorizeUrl = new URL("https://github.com/login/oauth/authorize");

  authorizeUrl.searchParams.set("client_id", config.clientId);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("scope", "repo read:user");
  authorizeUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set("github_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 10
  });

  return response;
}

