import { NextRequest, NextResponse } from "next/server";
import { disasterQuerySchema } from "@sentinel/shared";
import { getDisasterSnapshot } from "@/lib/pipeline/ingest";
import { checkRateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`disasters:${ip}`, 90, 60_000).allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const parsed = disasterQuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters", details: parsed.error.flatten() }, { status: 400 });
  }

  const snapshot = await getDisasterSnapshot();
  const { category, state, level, source, includeExpired, limit } = parsed.data;

  const filtered = snapshot.events
    .filter((ev) => !ev.isSynthetic)
    .filter((ev) => (includeExpired ? true : ev.isActive))
    .filter((ev) => (category ? ev.category === category : true))
    .filter((ev) => (state ? (ev.state ?? "").toLowerCase() === state.toLowerCase() : true))
    .filter((ev) => (level ? ev.alertLevel === level : true))
    .filter((ev) => (source ? ev.primarySource.sourceId === source : true))
    .slice(0, limit);

  return NextResponse.json(
    {
      ok: true,
      mode: snapshot.mode,
      fetchedAtUtc: snapshot.fetchedAtUtc,
      cacheHit: snapshot.cacheHit,
      stats: snapshot.stats,
      count: filtered.length,
      events: filtered,
      disclaimer:
        "Independent disaster intelligence aggregator. Not an official government warning service. In emergencies call 112."
    },
    { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300" } }
  );
}