import {
  DISASTER_META,
  buildEventFingerprint,
  isWithinIndiaBbox,
  nearestIndianState,
  nowUtcIso,
  type AlertLevel,
  type DisasterCategory,
  type DisasterEvent
} from "@sentinel/shared";
import { safeFetchText } from "../security/safe-fetch";
import type { AdapterResult } from "./types";

const ENDPOINT = "https://www.gdacs.org/gdacsapi/api/events/geteventlist/MAP";

export async function fetchGdacsEvents(): Promise<AdapterResult> {
  const checkedAt = nowUtcIso();
  const res = await safeFetchText(ENDPOINT, { sourceId: "gdacs", timeoutMs: 9000, retries: 1 });
  if (!res.ok) {
    return {
      events: [],
      health: {
        sourceId: "gdacs",
        sourceName: "GDACS (UN / EC)",
        category: "international_scientific",
        status: "offline",
        reliabilityTier: "tier_3_multilateral",
        endpointUrl: ENDPOINT,
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: 0,
        errorMessage: res.error,
        pollIntervalMinutes: 10,
        dataLatencyNote: "5–30 min depending on hazard",
        coverageNote: "Filtered to India & Indian Ocean",
        licenseNote: "UN / European Commission Open Data"
      }
    };
  }

  try {
    const json = JSON.parse(res.body) as { features?: Array<Record<string, unknown>> };
    const features = Array.isArray(json.features) ? json.features : [];
    const events: DisasterEvent[] = [];

    for (const f of features) {
      const geom = (f.geometry ?? {}) as { type?: string; coordinates?: unknown };
      if (geom.type !== "Point" || !Array.isArray(geom.coordinates) || geom.coordinates.length < 2) continue;
      const lng = Number(geom.coordinates[0]);
      const lat = Number(geom.coordinates[1]);
      if (!isWithinIndiaBbox(lat, lng)) continue;

      const props = (f.properties ?? {}) as Record<string, unknown>;
      const eventType = String(props.eventtype ?? "OT").toUpperCase();
      const category: DisasterCategory =
        eventType === "EQ" ? "earthquake"
        : eventType === "TC" ? "cyclone"
        : eventType === "FL" ? "flood"
        : eventType === "WF" ? "forest_fire"
        : eventType === "TS" ? "tsunami"
        : "other_emergency";

      const gdacsLevel = String(props.alertlevel ?? "Green");
      const alertLevel: AlertLevel =
        gdacsLevel === "Red" ? "critical" : gdacsLevel === "Orange" ? "warning" : "watch";

      const id = `${eventType}-${String(props.eventid ?? Math.random())}`;
      const title = String(props.name ?? props.eventname ?? `GDACS ${category} alert`);
      const publishedAtUtc = props.fromdate ? new Date(String(props.fromdate)).toISOString() : nowUtcIso();
      const nearest = nearestIndianState(lat, lng);
      const ingestedAtUtc = nowUtcIso();

      const prov = {
        sourceId: "gdacs",
        sourceName: "GDACS (UN / European Commission)",
        sourceUrl: typeof props.url === "object" && props.url && "report" in props.url ? String((props.url as Record<string, unknown>).report) : undefined,
        sourceEventId: id,
        reliabilityTier: "tier_3_multilateral" as const,
        publishedAtUtc,
        observedAtUtc: publishedAtUtc,
        ingestedAtUtc
      };

      events.push({
        id: `gdacs-${id}`,
        fingerprint: buildEventFingerprint(category, lat, lng, publishedAtUtc),
        category,
        title,
        summary: String(props.description ?? `GDACS ${gdacsLevel} alert for ${nearest.name} region.`),
        alertLevel,
        verificationStatus: "confirmed_observation",
        location: { lat, lng },
        radiusKm: DISASTER_META[category].defaultRadiusKm,
        state: nearest.name,
        country: "India Region",
        publishedAtUtc,
        observedAtUtc: publishedAtUtc,
        ingestedAtUtc,
        isActive: true,
        isSynthetic: false,
        version: 1,
        confidenceScore: 0.9,
        corroborationCount: 1,
        primarySource: prov,
        sources: [prov],
        safetyActions: DISASTER_META[category].safetyActionsEn,
        tags: ["gdacs", gdacsLevel.toLowerCase()],
        cap: { identifier: id, sender: "GDACS", originalSeverityLabel: gdacsLevel }
      });
    }

    return {
      events,
      health: {
        sourceId: "gdacs",
        sourceName: "GDACS (UN / EC)",
        category: "international_scientific",
        status: "online",
        reliabilityTier: "tier_3_multilateral",
        endpointUrl: ENDPOINT,
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        lastSuccessUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: events.length,
        pollIntervalMinutes: 10,
        dataLatencyNote: "5–30 min depending on hazard",
        coverageNote: "India & Indian Ocean basin",
        licenseNote: "UN / European Commission Open Data"
      }
    };
  } catch (err) {
    return {
      events: [],
      health: {
        sourceId: "gdacs",
        sourceName: "GDACS (UN / EC)",
        category: "international_scientific",
        status: "degraded",
        reliabilityTier: "tier_3_multilateral",
        endpointUrl: ENDPOINT,
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: 0,
        errorMessage: err instanceof Error ? err.message : "Parse error",
        pollIntervalMinutes: 10,
        dataLatencyNote: "5–30 min",
        coverageNote: "India & Indian Ocean basin",
        licenseNote: "UN / European Commission Open Data"
      }
    };
  }
}