import { NextRequest, NextResponse } from "next/server";
import { DISASTER_META, nowUtcIso, testAlarmSchema } from "@sentinel/shared";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = testAlarmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid test alarm request" }, { status: 400 });
  }
  const { level, category, locale } = parsed.data;
  const meta = DISASTER_META[category];
  return NextResponse.json({
    ok: true,
    testOnly: true,
    alarm: {
      id: `test-alarm-${Date.now()}`,
      isSynthetic: true,
      category,
      level,
      title: locale === "hi" ? `[परीक्षण अलार्म] ${meta.labelHi} चेतावनी अभ्यास` : `[TEST ALARM] ${meta.labelEn} Alert Drill`,
      message:
        locale === "hi"
          ? "यह केवल आपके डिवाइस पर एक सुरक्षित परीक्षण अलार्म है। कोई वास्तविक आपदा चेतावनी नहीं भेजी गई है।"
          : "This is an isolated test alarm affecting ONLY this device. No public warning has been issued and no emergency service has been contacted.",
      safetyActions: locale === "hi" ? meta.safetyActionsHi : meta.safetyActionsEn,
      issuedAtUtc: nowUtcIso(),
      source: "Sentinel Bharat Local Test Engine"
    }
  });
}