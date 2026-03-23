import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    ok: true,
    service: "pullsignal-web",
    timestamp: new Date().toISOString()
  });
}

