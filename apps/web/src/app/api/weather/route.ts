import { NextResponse } from "next/server";
import { getDisasterSnapshot } from "@/lib/pipeline/ingest";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getDisasterSnapshot();
  return NextResponse.json(
    {
      ok: true,
      fetchedAtUtc: snapshot.fetchedAtUtc,
      cities: snapshot.weather,
      source: "Open-Meteo Weather & CAMS Air Quality API (CC BY 4.0)"
    },
    { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1200" } }
  );
}