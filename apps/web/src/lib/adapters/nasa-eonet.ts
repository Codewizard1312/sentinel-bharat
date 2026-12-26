import {
  DISASTER_META,
  buildEventFingerprint,
  isWithinIndiaBbox,
  nearestIndianState,
  nowUtcIso,
  type DisasterCategory,
  type DisasterEvent
} from "@sentinel/shared";
import { safeFetchText } from "../security/safe-fetch";
import type { AdapterResult } from "./types";

const ENDPOINT = "https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=100&bbox=67.5,37.8,98.0,6.0";

export async function fetchNasaEonet(): Promise<AdapterResult> {
  const checkedAt = nowUtcIso();
  const res = await safeFetchText(ENDPOINT, { sourceId: "nasa_eonet", timeoutMs: 9000, retries: 1 });
  if (!res.ok) {
    return {
      events: [],
      health: {
        sourceId: "nasa_eonet",
        sourceName: "NASA EONET v3",
        category: "satellite",
        status: "offline",
        reliabilityTier: "tier_2_scientific",
        endpointUrl: "https://eonet.gsfc.nasa.gov/api/v3/events",
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: 0,
        errorMessage: res.error,
        pollIntervalMinutes: 30,
        dataLatencyNote: "Hours to 1 day (curated satellite tracker)",
        coverageNote: "South Asia / India bounding box",
        licenseNote: "NASA Open Data"
      }
    };
  }

  try {
    const json = JSON.parse(res.body) as { events?: Array<Record<string, unknown>> };
    const list = Array.isArray(json.events) ? json.events : [];
    const events: DisasterEvent[] = [];

    for (const ev of list) {
      const geoms = Array.isArray(ev.geometry) ? ev.geometry : [];
      const latest = geoms[geoms.length - 1] as { coordinates?: number[]; date?: string } | undefined;
      if (!latest?.coordinates || latest.coordinates.length < 2) continue;
      const lng = Number(latest.coordinates[0]);
      const lat = Number(latest.coordinates[1]);
      if (!isWithinIndiaBbox(lat, lng)) continue;

      const cats = Array.isArray(ev.categories) ? ev.categories : [];
      const catId = String((cats[0] as { id?: string } | undefined)?.id ?? "").toLowerCase();
      const category: DisasterCategory =
        catId.includes("wildfire") ? "forest_fire"
        : catId.includes("storm") ? "cyclone"
        : catId.includes("flood") ? "flood"
        : catId.includes("landslide") ? "landslide"
        : catId.includes("earthquake") ? "earthquake"
        : "other_emergency";

      const id = String(ev.id ?? "");
      const title = String(ev.title ?? "NASA EONET Natural Event");
      const observedAtUtc = latest.date ? new Date(latest.date).toISOString() : nowUtcIso();
      const nearest = nearestIndianState(lat, lng);
      const ingestedAtUtc = nowUtcIso();

      const prov = {
        sourceId: "nasa_eonet",
        sourceName: "NASA EONET v3",
        sourceUrl: typeof ev.link === "string" ? ev.link : undefined,
        sourceEventId: id,
        reliabilityTier: "tier_2_scientific" as const,
        publishedAtUtc: observedAtUtc,
        observedAtUtc,
        ingestedAtUtc,
        latencyNote: "Curated satellite/agency event (hours to 1 day)"
      };

      events.push({
        id: `eonet-${id}`,
        fingerprint: buildEventFingerprint(category, lat, lng, observedAtUtc),
        category,
        title,
        summary: `Tracked by NASA Earth Observatory Natural Event Tracker (EONET v3). Nearest state: ${nearest.name}.`,
        alertLevel: category === "cyclone" ? "warning" : "watch",
        verificationStatus: "confirmed_observation",
        location: { lat, lng },
        radiusKm: DISASTER_META[category].defaultRadiusKm,
        state: nearest.name,
        country: "India Region",
        publishedAtUtc: observedAtUtc,
        observedAtUtc,
        ingestedAtUtc,
        isActive: true,
        isSynthetic: false,
        version: 1,
        confidenceScore: 0.9,
        corroborationCount: 1,
        primarySource: prov,
        sources: [prov],
        safetyActions: DISASTER_META[category].safetyActionsEn,
        tags: ["nasa", "eonet", "satellite"]
      });
    }

    return {
      events,
      health: {
        sourceId: "nasa_eonet",
        sourceName: "NASA EONET v3",
        category: "satellite",
        status: "online",
        reliabilityTier: "tier_2_scientific",
        endpointUrl: "https://eonet.gsfc.nasa.gov/api/v3/events",
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        lastSuccessUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: events.length,
        pollIntervalMinutes: 30,
        dataLatencyNote: "Hours to 1 day (NOT instantaneous)",
        coverageNote: "South Asia / India bounding box",
        licenseNote: "NASA Open Data"
      }
    };
  } catch (err) {
    return {
      events: [],
      health: {
        sourceId: "nasa_eonet",
        sourceName: "NASA EONET v3",
        category: "satellite",
        status: "degraded",
        reliabilityTier: "tier_2_scientific",
        endpointUrl: "https://eonet.gsfc.nasa.gov/api/v3/events",
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: 0,
        errorMessage: err instanceof Error ? err.message : "Parse error",
        pollIntervalMinutes: 30,
        dataLatencyNote: "Hours to 1 day",
        coverageNote: "South Asia / India bounding box",
        licenseNote: "NASA Open Data"
      }
    };
  }
}