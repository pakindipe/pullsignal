import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/", request.url));

  response.cookies.delete("github_token");
  response.cookies.delete("github_user");
  response.cookies.delete("github_owner");
  response.cookies.delete("github_repo");
  response.cookies.delete("github_oauth_state");

  return response;
}
