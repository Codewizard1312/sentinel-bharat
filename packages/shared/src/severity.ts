import { DISASTER_META } from "./disasters";
import { haversineDistanceKm } from "./dedup";
import { isExpired } from "./time";
import type { AlertLevel, DisasterEvent, GeoPoint, RiskAssessment, VerificationStatus } from "./types";

export const ALERT_LEVEL_ORDER: Record<AlertLevel, number> = {
  informational: 1,
  advisory: 2,
  watch: 3,
  warning: 4,
  critical: 5
};

export const ALERT_LEVEL_META: Record<AlertLevel, { labelEn: string; labelHi: string; color: string; badgeClass: string }> = {
  informational: { labelEn: "Informational", labelHi: "सूचनात्मक", color: "#38bdf8", badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30" },
  advisory: { labelEn: "Advisory", labelHi: "परामर्श", color: "#22c55e", badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  watch: { labelEn: "Watch", labelHi: "निगरानी", color: "#eab308", badgeClass: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30" },
  warning: { labelEn: "Warning", labelHi: "चेतावनी", color: "#f97316", badgeClass: "bg-orange-500/15 text-orange-300 border-orange-500/30" },
  critical: { labelEn: "Critical", labelHi: "गंभीर आपातकाल", color: "#ef4444", badgeClass: "bg-red-500/20 text-red-300 border-red-500/40" }
};

export const VERIFICATION_META: Record<VerificationStatus, { labelEn: string; labelHi: string; badgeClass: string }> = {
  official_warning: { labelEn: "Official Warning", labelHi: "आधिकारिक चेतावनी", badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  confirmed_observation: { labelEn: "Confirmed Observation", labelHi: "पुष्ट अवलोकन", badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30" },
  corroborated_report: { labelEn: "Corroborated Report", labelHi: "पुष्ट समाचार रिपोर्ट", badgeClass: "bg-blue-500/15 text-blue-300 border-blue-500/30" },
  unverified_report: { labelEn: "Unverified Report", labelHi: "अपुष्ट रिपोर्ट", badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  expired: { labelEn: "Expired", labelHi: "समाप्त", badgeClass: "bg-slate-500/20 text-slate-400 border-slate-500/30" },
  cancelled: { labelEn: "Cancelled", labelHi: "रद्द", badgeClass: "bg-slate-500/20 text-slate-400 border-slate-500/30" }
};

export function mapCapSeverityToAlertLevel(severity?: string, urgency?: string): AlertLevel {
  const s = (severity ?? "").toLowerCase();
  const u = (urgency ?? "").toLowerCase();
  if (s === "extreme" || (s === "severe" && u === "immediate")) return "critical";
  if (s === "severe") return "warning";
  if (s === "moderate") return "watch";
  if (s === "minor") return "advisory";
  return "informational";
}

export function mapEarthquakeMagnitudeToAlertLevel(mag: number): AlertLevel {
  if (mag >= 6.5) return "critical";
  if (mag >= 5.5) return "warning";
  if (mag >= 4.5) return "watch";
  if (mag >= 3.5) return "advisory";
  return "informational";
}

export function canEventTriggerCriticalAlarm(event: DisasterEvent, nowMs = Date.now()): boolean {
  if (event.isSynthetic) return false;
  if (!event.isActive) return false;
  if (isExpired(event.expiresAtUtc, nowMs)) return false;
  if (event.verificationStatus === "cancelled" || event.verificationStatus === "expired") return false;
  if (event.verificationStatus === "unverified_report") return false;
  if (event.primarySource.reliabilityTier === "tier_4_news" || event.primarySource.reliabilityTier === "tier_5_community") return false;
  return event.alertLevel === "critical" || event.alertLevel === "warning";
}

export function assessGeospatialRisk(event: DisasterEvent, userLocation: GeoPoint, userAccuracyKm = 1, nowMs = Date.now()): RiskAssessment {
  const meta = DISASTER_META[event.category];
  const distanceKm = haversineDistanceKm(userLocation, event.location);

  let effectiveRadiusKm = event.radiusKm ?? meta.defaultRadiusKm;
  if (event.category === "earthquake" && event.magnitude) {
    effectiveRadiusKm = Math.min(meta.maxImpactRadiusKm, Math.max(40, Math.pow(10, 0.45 * event.magnitude)));
  } else if (event.category === "cyclone") {
    effectiveRadiusKm = event.radiusKm ?? 300;
  } else if (event.category === "forest_fire") {
    effectiveRadiusKm = event.radiusKm ?? 25;
  } else if (event.category === "tsunami") {
    effectiveRadiusKm = event.radiusKm ?? 350;
  }

  const effectiveDistance = Math.max(0, distanceKm - userAccuracyKm);
  const insideOfficialPolygon = false;
  const reasons: string[] = [];

  if (!event.isActive || isExpired(event.expiresAtUtc, nowMs) || event.verificationStatus === "cancelled" || event.verificationStatus === "expired") {
    return {
      eventId: event.id,
      score: 0,
      level: "informational",
      distanceKm: Math.round(distanceKm * 10) / 10,
      effectiveRadiusKm: Math.round(effectiveRadiusKm),
      insideOfficialPolygon,
      canTriggerCriticalAlarm: false,
      reasons: ["Event is expired, cancelled, or inactive."],
      hazardRuleUsed: `${event.category}_rule_v1`
    };
  }

  const distanceFactor = effectiveDistance <= effectiveRadiusKm
    ? 1 - (effectiveDistance / effectiveRadiusKm) * 0.65
    : Math.max(0, 0.35 * Math.exp(-(effectiveDistance - effectiveRadiusKm) / Math.max(25, effectiveRadiusKm * 0.6)));
  const severityFactor = ALERT_LEVEL_ORDER[event.alertLevel] / 5;
  const eventMs = new Date(event.observedAtUtc ?? event.publishedAtUtc).getTime();
  const ageHours = Math.max(0, (nowMs - eventMs) / 3_600_000);
  const recencyFactor = Math.exp(-ageHours / Math.max(6, meta.decayHours));
  const reliabilityFactor =
    event.primarySource.reliabilityTier === "tier_1_official" ? 1.0
    : event.primarySource.reliabilityTier === "tier_2_scientific" ? 0.92
    : event.primarySource.reliabilityTier === "tier_3_multilateral" ? 0.85
    : event.verificationStatus === "corroborated_report" ? 0.6 : 0.35;

  const rawScore = 100 * (0.42 * distanceFactor + 0.30 * severityFactor + 0.14 * recencyFactor + 0.14 * reliabilityFactor);
  const score = Math.round(Math.max(0, Math.min(100, rawScore)));

  reasons.push(`Distance ${Math.round(distanceKm)} km vs hazard radius ${Math.round(effectiveRadiusKm)} km`);
  reasons.push(`Severity: ${event.alertLevel} (${event.verificationStatus.replaceAll("_", " ")})`);
  reasons.push(`Recency: ${ageHours.toFixed(1)}h old (decay window ${meta.decayHours}h)`);
  if (event.verificationStatus === "unverified_report") reasons.push("Unverified report capped below critical alarm threshold.");

  let level: AlertLevel = "informational";
  if (score >= 78 && canEventTriggerCriticalAlarm(event, nowMs)) level = "critical";
  else if (score >= 60) level = event.verificationStatus === "unverified_report" ? "watch" : "warning";
  else if (score >= 40) level = "watch";
  else if (score >= 22) level = "advisory";

  return {
    eventId: event.id,
    score,
    level,
    distanceKm: Math.round(distanceKm * 10) / 10,
    effectiveRadiusKm: Math.round(effectiveRadiusKm),
    insideOfficialPolygon,
    canTriggerCriticalAlarm: canEventTriggerCriticalAlarm(event, nowMs) && distanceKm <= effectiveRadiusKm,
    reasons,
    hazardRuleUsed: `${event.category}_rule_v1`
  };
}