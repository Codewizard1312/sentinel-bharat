import {
  DISASTER_META,
  buildEventFingerprint,
  isWithinIndiaBbox,
  nearestIndianState,
  nowUtcIso,
  type DisasterEvent
} from "@sentinel/shared";
import { safeFetchText } from "../security/safe-fetch";
import type { AdapterResult } from "./types";

const ENDPOINT =
  "https://firms.modaps.eosdis.nasa.gov/data/active_fire/suomi-npp-viirs-c2/csv/SUOMI_VIIRS_C2_South_Asia_24h.csv";

export async function fetchNasaFirmsFires(): Promise<AdapterResult> {
  const checkedAt = nowUtcIso();
  const res = await safeFetchText(ENDPOINT, { sourceId: "nasa_firms_csv", timeoutMs: 9000, retries: 1, maxBytes: 4_000_000 });
  if (!res.ok) {
    return {
      events: [],
      health: {
        sourceId: "nasa_firms_csv",
        sourceName: "NASA FIRMS VIIRS South Asia (24h)",
        category: "satellite",
        status: "offline",
        reliabilityTier: "tier_2_scientific",
        endpointUrl: ENDPOINT,
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: 0,
        errorMessage: res.error,
        pollIntervalMinutes: 60,
        dataLatencyNote: "Delayed satellite pass (30–180 min; NOT instantaneous)",
        coverageNote: "South Asia active thermal anomalies (375m VIIRS)",
        licenseNote: "NASA EOSDIS Open Data"
      }
    };
  }

  const lines = res.body.split(/\r?\n/).filter(Boolean);
  const events: DisasterEvent[] = [];
  const header = lines[0]?.split(",") ?? [];
  const idxLat = header.indexOf("latitude");
  const idxLng = header.indexOf("longitude");
  const idxBright = header.indexOf("bright_ti4");
  const idxDate = header.indexOf("acq_date");
  const idxTime = header.indexOf("acq_time");
  const idxConf = header.indexOf("confidence");

  if (idxLat < 0 || idxLng < 0) {
    return {
      events: [],
      health: {
        sourceId: "nasa_firms_csv",
        sourceName: "NASA FIRMS VIIRS South Asia (24h)",
        category: "satellite",
        status: "degraded",
        reliabilityTier: "tier_2_scientific",
        endpointUrl: ENDPOINT,
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: 0,
        errorMessage: "Unexpected CSV header format",
        pollIntervalMinutes: 60,
        dataLatencyNote: "Delayed satellite pass (30–180 min)",
        coverageNote: "South Asia thermal anomalies",
        licenseNote: "NASA EOSDIS Open Data"
      }
    };
  }

  // Cap at 45 high-confidence anomalies so map stays responsive on low-end Android devices
  for (let i = 1; i < lines.length && events.length < 45; i++) {
    const cols = lines[i]!.split(",");
    const lat = Number(cols[idxLat]);
    const lng = Number(cols[idxLng]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !isWithinIndiaBbox(lat, lng)) continue;

    const conf = String(cols[idxConf] ?? "nominal").toLowerCase();
    if (conf === "low" || conf === "l") continue;

    const bright = idxBright >= 0 ? Number(cols[idxBright]) : undefined;
    const acqDate = idxDate >= 0 ? cols[idxDate] : new Date().toISOString().slice(0, 10);
    const acqTimeRaw = idxTime >= 0 ? (cols[idxTime] ?? "0000").padStart(4, "0") : "0000";
    const observedAtUtc = `${acqDate}T${acqTimeRaw.slice(0, 2)}:${acqTimeRaw.slice(2, 4)}:00.000Z`;
    const nearest = nearestIndianState(lat, lng);
    const ingestedAtUtc = nowUtcIso();

    const prov = {
      sourceId: "nasa_firms_csv",
      sourceName: "NASA FIRMS VIIRS (S-NPP)",
      sourceUrl: "https://firms.modaps.eosdis.nasa.gov/map/",
      sourceEventId: `viirs-${acqDate}-${acqTimeRaw}-${lat.toFixed(3)}-${lng.toFixed(3)}`,
      reliabilityTier: "tier_2_scientific" as const,
      publishedAtUtc: observedAtUtc,
      observedAtUtc,
      ingestedAtUtc,
      latencyNote: "Delayed satellite thermal detection (30–180 min); may include agricultural fires"
    };

    events.push({
      id: `firms-${i}-${lat.toFixed(2)}-${lng.toFixed(2)}`,
      fingerprint: buildEventFingerprint("forest_fire", lat, lng, observedAtUtc),
      category: "forest_fire",
      title: `Thermal Hotspot Detected (${nearest.name})`,
      summary: `VIIRS satellite thermal anomaly (${conf} confidence)${bright ? `, brightness ${bright.toFixed(1)} K` : ""}. Note: satellite hotspots include agricultural stubble or industrial flares.`,
      alertLevel: conf === "high" || conf === "h" ? "watch" : "advisory",
      verificationStatus: "confirmed_observation",
      location: { lat, lng },
      radiusKm: 15,
      state: nearest.name,
      country: "India",
      brightnessK: bright,
      publishedAtUtc: observedAtUtc,
      observedAtUtc,
      ingestedAtUtc,
      isActive: true,
      isSynthetic: false,
      version: 1,
      confidenceScore: conf === "high" || conf === "h" ? 0.88 : 0.72,
      corroborationCount: 1,
      primarySource: prov,
      sources: [prov],
      safetyActions: DISASTER_META.forest_fire.safetyActionsEn,
      tags: ["satellite", "viirs", "delayed-pass", "thermal-anomaly"]
    });
  }

  return {
    events,
    health: {
      sourceId: "nasa_firms_csv",
      sourceName: "NASA FIRMS VIIRS South Asia (24h)",
      category: "satellite",
      status: "online",
      reliabilityTier: "tier_2_scientific",
      endpointUrl: ENDPOINT,
      requiresAuth: false,
      configured: true,
      lastCheckedUtc: checkedAt,
      lastSuccessUtc: checkedAt,
      latencyMs: res.latencyMs,
      eventCount: events.length,
      pollIntervalMinutes: 60,
      dataLatencyNote: "Delayed satellite pass (30–180 min; NOT instantaneous)",
      coverageNote: "South Asia active thermal anomalies (capped to top 45 for mobile performance)",
      licenseNote: "NASA EOSDIS Open Data — Attribution Required"
    }
  };
}