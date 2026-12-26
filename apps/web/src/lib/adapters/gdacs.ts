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
import { extractTagValue, extractXmlBlocks } from "../security/xml-safe";
import type { AdapterResult } from "./types";

const ENDPOINT = "https://www.gdacs.org/xml/rss.xml";

export async function fetchGdacsEvents(): Promise<AdapterResult> {
  const checkedAt = nowUtcIso();
  const res = await safeFetchText(ENDPOINT, { sourceId: "gdacs", timeoutMs: 10000, retries: 1, maxBytes: 2_000_000 });
  if (!res.ok) {
    return {
      events: [],
      health: {
        sourceId: "gdacs",
        sourceName: "GDACS (UN / EC GeoRSS)",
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

  const items = extractXmlBlocks(res.body, "item");
  const events: DisasterEvent[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i]!;
    const lat = Number(extractTagValue(item, "geo:lat"));
    const lng = Number(extractTagValue(item, "geo:long"));
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !isWithinIndiaBbox(lat, lng)) continue;

    const eventType = (extractTagValue(item, "gdacs:eventtype") ?? "OT").toUpperCase();
    const category: DisasterCategory =
      eventType === "EQ" ? "earthquake"
      : eventType === "TC" ? "cyclone"
      : eventType === "FL" ? "flood"
      : eventType === "WF" ? "forest_fire"
      : eventType === "TS" ? "tsunami"
      : "other_emergency";

    const gdacsLevel = extractTagValue(item, "gdacs:alertlevel") ?? "Green";
    const alertLevel: AlertLevel = gdacsLevel === "Red" ? "critical" : gdacsLevel === "Orange" ? "warning" : "watch";
    const title = extractTagValue(item, "title") ?? `GDACS ${category} alert`;
    const desc = extractTagValue(item, "description") ?? title;
    const link = extractTagValue(item, "link");
    const guid = extractTagValue(item, "guid") ?? `${eventType}-${i}`;
    const pubDate = extractTagValue(item, "pubDate");
    const d = pubDate ? new Date(pubDate) : new Date();
    const publishedAtUtc = Number.isNaN(d.getTime()) ? nowUtcIso() : d.toISOString();
    const nearest = nearestIndianState(lat, lng);
    const ingestedAtUtc = nowUtcIso();

    const prov = {
      sourceId: "gdacs",
      sourceName: "GDACS (UN / European Commission)",
      sourceUrl: link,
      sourceEventId: guid,
      reliabilityTier: "tier_3_multilateral" as const,
      publishedAtUtc,
      observedAtUtc: publishedAtUtc,
      ingestedAtUtc
    };

    events.push({
      id: `gdacs-${eventType}-${i}-${Math.abs(hash(guid))}`,
      fingerprint: buildEventFingerprint(category, lat, lng, publishedAtUtc),
      category,
      title,
      summary: desc,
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
      cap: { identifier: guid, sender: "GDACS", originalSeverityLabel: gdacsLevel }
    });
  }

  return {
    events,
    health: {
      sourceId: "gdacs",
      sourceName: "GDACS (UN / EC GeoRSS)",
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
      dataLatencyNote: "5–30 min depending on hazard (filtered to India bbox)",
      coverageNote: "India & Indian Ocean basin",
      licenseNote: "UN / European Commission Open Data"
    }
  };
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h;
}