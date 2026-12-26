import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const adminKey = process.env.INGEST_CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!adminKey || auth !== `Bearer ${adminKey}`) {
    return NextResponse.json(
      { ok: false, error: "Administrative access requires authenticated RBAC role (Supabase Auth) or valid server bearer token." },
      { status: 401 }
    );
  }
  return NextResponse.json({ ok: true, message: "Authenticated admin access verified." });
}