import { NextRequest, NextResponse } from "next/server";
import { assessGeospatialRisk, riskQuerySchema } from "@sentinel/shared";
import { getDisasterSnapshot } from "@/lib/pipeline/ingest";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const parsed = riskQuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid coordinates (India bbox: lat 6–38, lng 67–98)" }, { status: 400 });
  }
  const { lat, lng, accuracyKm } = parsed.data;
  const snapshot = await getDisasterSnapshot();
  const assessments = snapshot.events
    .filter((ev) => ev.isActive && !ev.isSynthetic)
    .map((event) => ({
      event,
      assessment: assessGeospatialRisk(event, { lat, lng }, accuracyKm)
    }))
    .sort((a, b) => b.assessment.score - a.assessment.score)
    .slice(0, 25);

  const highest = assessments[0]?.assessment.score ?? 0;
  return NextResponse.json({
    ok: true,
    location: { lat, lng, accuracyKm },
    fetchedAtUtc: snapshot.fetchedAtUtc,
    highestRiskScore: highest,
    disclaimer: "Risk score is an informational estimate — never a substitute for official NDMA/IMD/SDMA warnings.",
    results: assessments
  });
}