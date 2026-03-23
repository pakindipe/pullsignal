import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const fullName = formData.get("repository");

  if (typeof fullName !== "string" || !fullName.includes("/")) {
    return NextResponse.redirect(new URL("/?error=repository", request.url));
  }

  const [owner, repo] = fullName.split("/", 2);
  const response = NextResponse.redirect(new URL("/", request.url));

  response.cookies.set("github_owner", owner, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
  response.cookies.set("github_repo", repo, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });

  return response;
}

