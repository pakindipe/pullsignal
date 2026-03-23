import { NextRequest, NextResponse } from "next/server";
import { exchangeCodeForToken, fetchViewer } from "../../../../lib/github";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const storedState = request.cookies.get("github_oauth_state")?.value;

  if (!code || !state || state !== storedState) {
    return NextResponse.redirect(new URL("/?error=github_oauth", request.url));
  }

  try {
    const token = await exchangeCodeForToken(code);
    const viewer = await fetchViewer(token);
    const response = NextResponse.redirect(new URL("/", request.url));

    response.cookies.set("github_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    });
    response.cookies.set("github_user", viewer.login, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    });
    response.cookies.delete("github_oauth_state");

    return response;
  } catch {
    return NextResponse.redirect(new URL("/?error=github_exchange", request.url));
  }
}
