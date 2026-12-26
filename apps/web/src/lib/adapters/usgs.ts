import {
  DISASTER_META,
  buildEventFingerprint,
  mapEarthquakeMagnitudeToAlertLevel,
  nearestIndianState,
  nowUtcIso,
  type DisasterEvent
} from "@sentinel/shared";
import { safeFetchText } from "../security/safe-fetch";
import type { AdapterResult } from "./types";

const ENDPOINT =
  "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minlatitude=6&maxlatitude=38&minlongitude=68&maxlongitude=98&limit=60&orderby=time";

export async function fetchUsgsEarthquakes(): Promise<AdapterResult> {
  const checkedAt = nowUtcIso();
  const res = await safeFetchText(ENDPOINT, { sourceId: "usgs_earthquakes", timeoutMs: 9000, retries: 1 });
  if (!res.ok) {
    return {
      events: [],
      health: {
        sourceId: "usgs_earthquakes",
        sourceName: "USGS Earthquake Hazards Program",
        category: "international_scientific",
        status: "offline",
        reliabilityTier: "tier_2_scientific",
        endpointUrl: "https://earthquake.usgs.gov/fdsnws/event/1/query",
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: 0,
        errorMessage: res.error,
        pollIntervalMinutes: 5,
        dataLatencyNote: "2–15 min post-event",
        coverageNote: "India & surrounding seismic belt",
        licenseNote: "Public Domain (USGS)"
      }
    };
  }

  try {
    const parsed = JSON.parse(res.body) as { features?: Array<Record<string, unknown>> };
    const features = Array.isArray(parsed.features) ? parsed.features : [];
    const events: DisasterEvent[] = [];

    for (const f of features) {
      const id = String(f.id ?? "");
      const props = (f.properties ?? {}) as Record<string, unknown>;
      const geom = (f.geometry ?? {}) as { coordinates?: number[] };
      const coords = geom.coordinates;
      if (!id || !Array.isArray(coords) || coords.length < 2) continue;

      const lng = Number(coords[0]);
      const lat = Number(coords[1]);
      const depthKm = Number.isFinite(Number(coords[2])) ? Math.round(Number(coords[2]) * 10) / 10 : undefined;
      const mag = Number.isFinite(Number(props.mag)) ? Math.round(Number(props.mag) * 10) / 10 : 0;
      const timeMs = Number(props.time ?? Date.now());
      const publishedAtUtc = new Date(timeMs).toISOString();
      const nearest = nearestIndianState(lat, lng);
      const alertLevel = mapEarthquakeMagnitudeToAlertLevel(mag);
      const title = String(props.title ?? `M ${mag.toFixed(1)} Earthquake near ${nearest.name}`);
      const url = typeof props.url === "string" ? props.url : undefined;
      const ingestedAtUtc = nowUtcIso();

      const prov = {
        sourceId: "usgs_earthquakes",
        sourceName: "USGS Earthquake Hazards Program",
        sourceUrl: url,
        sourceEventId: id,
        reliabilityTier: "tier_2_scientific" as const,
        publishedAtUtc,
        observedAtUtc: publishedAtUtc,
        ingestedAtUtc,
        latencyNote: "2–15 min seismic review"
      };

      events.push({
        id: `usgs-${id}`,
        fingerprint: buildEventFingerprint("earthquake", lat, lng, publishedAtUtc),
        category: "earthquake",
        title,
        summary: `Magnitude ${mag.toFixed(1)} earthquake${depthKm !== undefined ? ` at depth ${depthKm} km` : ""}. Location: ${String(props.place ?? nearest.name)}.`,
        alertLevel,
        verificationStatus: "confirmed_observation",
        location: { lat, lng },
        radiusKm: Math.min(500, Math.max(40, Math.round(Math.pow(10, 0.45 * mag)))),
        state: nearest.name,
        country: "India Region",
        magnitude: mag,
        depthKm,
        publishedAtUtc,
        observedAtUtc: publishedAtUtc,
        ingestedAtUtc,
        expiresAtUtc: new Date(timeMs + 72 * 3_600_000).toISOString(),
        isActive: Date.now() - timeMs < 7 * 24 * 3_600_000,
        isSynthetic: false,
        version: 1,
        confidenceScore: 0.96,
        corroborationCount: 1,
        primarySource: prov,
        sources: [prov],
        safetyActions: DISASTER_META.earthquake.safetyActionsEn,
        tags: ["seismic", `M${Math.floor(mag)}`],
        cap: {
          identifier: id,
          sender: "USGS",
          msgType: "Alert",
          certainty: "Observed",
          severity: mag >= 6.5 ? "Extreme" : mag >= 5.5 ? "Severe" : mag >= 4.5 ? "Moderate" : "Minor",
          originalSeverityLabel: `M ${mag.toFixed(1)}`
        }
      });
    }

    return {
      events,
      health: {
        sourceId: "usgs_earthquakes",
        sourceName: "USGS Earthquake Hazards Program",
        category: "international_scientific",
        status: "online",
        reliabilityTier: "tier_2_scientific",
        endpointUrl: "https://earthquake.usgs.gov/fdsnws/event/1/query",
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        lastSuccessUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: events.length,
        pollIntervalMinutes: 5,
        dataLatencyNote: "2–15 min post-event",
        coverageNote: "India & surrounding seismic belt (6°N–38°N, 68°E–98°E)",
        licenseNote: "Public Domain (USGS)"
      }
    };
  } catch (err) {
    return {
      events: [],
      health: {
        sourceId: "usgs_earthquakes",
        sourceName: "USGS Earthquake Hazards Program",
        category: "international_scientific",
        status: "degraded",
        reliabilityTier: "tier_2_scientific",
        endpointUrl: "https://earthquake.usgs.gov/fdsnws/event/1/query",
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: 0,
        errorMessage: err instanceof Error ? err.message : "Invalid GeoJSON",
        pollIntervalMinutes: 5,
        dataLatencyNote: "2–15 min post-event",
        coverageNote: "India & surrounding seismic belt",
        licenseNote: "Public Domain (USGS)"
      }
    };
  }
}