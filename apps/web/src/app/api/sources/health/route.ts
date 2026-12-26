import { NextResponse } from "next/server";
import { getDisasterSnapshot } from "@/lib/pipeline/ingest";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getDisasterSnapshot();
  return NextResponse.json(
    {
      ok: true,
      mode: snapshot.mode,
      fetchedAtUtc: snapshot.fetchedAtUtc,
      stats: snapshot.stats,
      sources: snapshot.sources
    },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=180" } }
  );
}