import { NextResponse } from "next/server";
import { getDisasterSnapshot } from "@/lib/pipeline/ingest";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getDisasterSnapshot();
  const warnings = snapshot.events.filter(
    (ev) =>
      ev.isActive &&
      !ev.isSynthetic &&
      ev.verificationStatus !== "unverified_report" &&
      ev.verificationStatus !== "expired" &&
      ev.verificationStatus !== "cancelled" &&
      (ev.verificationStatus === "official_warning" || ev.alertLevel === "critical" || ev.alertLevel === "warning" || ev.alertLevel === "watch")
  );
  return NextResponse.json(
    { ok: true, fetchedAtUtc: snapshot.fetchedAtUtc, count: warnings.length, warnings },
    { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300" } }
  );
}