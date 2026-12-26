import { NextRequest, NextResponse } from "next/server";
import { getDisasterSnapshot } from "@/lib/pipeline/ingest";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const secret = process.env.INGEST_CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
  }
  const snapshot = await getDisasterSnapshot(true);
  return NextResponse.json({
    ok: true,
    refreshedAtUtc: snapshot.fetchedAtUtc,
    mode: snapshot.mode,
    stats: snapshot.stats
  });
}

export async function POST(req: NextRequest) {
  return GET(req);
}