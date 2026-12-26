import { NextRequest, NextResponse } from "next/server";
import { getDisasterSnapshot } from "@/lib/pipeline/ingest";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const snapshot = await getDisasterSnapshot();
  const event = snapshot.events.find((e) => e.id === id);
  if (!event) {
    return NextResponse.json({ ok: false, error: "Event not found or expired from current cache" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, event, fetchedAtUtc: snapshot.fetchedAtUtc });
}