import { NextResponse } from "next/server";
import { getAnalyzedPullRequests } from "../../lib/pull-requests";

export async function GET() {
  const analyses = await getAnalyzedPullRequests();

  return NextResponse.json({
    count: analyses.items.length,
    source: analyses.source,
    items: analyses.items
  });
}
