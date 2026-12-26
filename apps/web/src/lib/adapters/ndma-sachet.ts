import {
  DISASTER_META,
  buildEventFingerprint,
  extractIndianStateFromText,
  nowUtcIso,
  type AlertLevel,
  type DisasterEvent
} from "@sentinel/shared";
import { classifyDisasterText } from "../ml/classifier";
import { safeFetchText } from "../security/safe-fetch";
import { extractTagValue, extractXmlBlocks } from "../security/xml-safe";
import type { AdapterResult } from "./types";

const ENDPOINT = "https://sachet.ndma.gov.in/cap_public_website/rss/rss_india.xml";

export async function fetchNdmaSachet(): Promise<AdapterResult> {
  const checkedAt = nowUtcIso();
  const res = await safeFetchText(ENDPOINT, { sourceId: "ndma_sachet", timeoutMs: 9000, retries: 1, useEtag: true });
  if (!res.ok) {
    return {
      events: [],
      health: {
        sourceId: "ndma_sachet",
        sourceName: "NDMA SACHET (CAP 1.2 RSS)",
        category: "official_india",
        status: "degraded",
        reliabilityTier: "tier_1_official",
        endpointUrl: ENDPOINT,
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: 0,
        errorMessage: res.error,
        pollIntervalMinutes: 5,
        dataLatencyNote: "Official CAP RSS with ETag caching",
        coverageNote: "Pan-India official alerts (IMD, CWC, INCOIS, DGRE, FSI, SDMAs)",
        licenseNote: "Indian Government Public Domain CAP Feed"
      }
    };
  }

  const items = extractXmlBlocks(res.body, "item").slice(0, 60);
  const events: DisasterEvent[] = [];

  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx]!;
    const title = extractTagValue(item, "title") ?? "Official Alert";
    const description = extractTagValue(item, "description") ?? title;
    const link = extractTagValue(item, "link");
    const guid = extractTagValue(item, "guid") ?? `${title.slice(0, 32)}-${idx}`;
    const pubDateRaw = extractTagValue(item, "pubDate");
    const publishedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();
    const publishedAtUtc = Number.isNaN(publishedDate.getTime()) ? nowUtcIso() : publishedDate.toISOString();

    const combined = `${title} ${description}`;
    const { category, confidence } = classifyDisasterText(combined);
    const geoMatch = extractIndianStateFromText(combined);
    const lat = geoMatch.state?.lat ?? 22.5937;
    const lng = geoMatch.state?.lng ?? 78.9629;

    const lower = combined.toLowerCase();
    let alertLevel: AlertLevel = "advisory";
    if (lower.includes("extreme") || lower.includes("red alert") || lower.includes("red warning")) alertLevel = "critical";
    else if (lower.includes("severe") || lower.includes("orange alert") || lower.includes("warning")) alertLevel = "warning";
    else if (lower.includes("moderate") || lower.includes("yellow alert") || lower.includes("watch")) alertLevel = "watch";

    const ingestedAtUtc = nowUtcIso();
    const prov = {
      sourceId: "ndma_sachet",
      sourceName: "NDMA SACHET (Official CAP Feed)",
      sourceUrl: link,
      sourceEventId: guid,
      reliabilityTier: "tier_1_official" as const,
      publishedAtUtc,
      observedAtUtc: publishedAtUtc,
      ingestedAtUtc,
      latencyNote: "Near real-time official government alert"
    };

    events.push({
      id: `sachet-${idx}-${Math.abs(hashString(guid))}`,
      fingerprint: buildEventFingerprint(category, lat, lng, publishedAtUtc),
      category,
      title,
      summary: description,
      alertLevel,
      verificationStatus: "official_warning",
      location: { lat, lng },
      radiusKm: DISASTER_META[category].defaultRadiusKm,
      state: geoMatch.state?.name,
      country: "India",
      publishedAtUtc,
      observedAtUtc: publishedAtUtc,
      ingestedAtUtc,
      expiresAtUtc: new Date(new Date(publishedAtUtc).getTime() + 48 * 3_600_000).toISOString(),
      isActive: true,
      isSynthetic: false,
      version: 1,
      confidenceScore: confidence,
      corroborationCount: 1,
      primarySource: prov,
      sources: [prov],
      safetyActions: DISASTER_META[category].safetyActionsEn,
      tags: ["official", "cap", "ndma_sachet"],
      cap: {
        identifier: guid,
        sender: "NDMA SACHET",
        msgType: "Alert",
        headline: title,
        areaDesc: geoMatch.state?.name ?? "India",
        originalSeverityLabel: alertLevel.toUpperCase()
      }
    });
  }

  return {
    events,
    health: {
      sourceId: "ndma_sachet",
      sourceName: "NDMA SACHET (CAP 1.2 RSS)",
      category: "official_india",
      status: "online",
      reliabilityTier: "tier_1_official",
      endpointUrl: ENDPOINT,
      requiresAuth: false,
      configured: true,
      lastCheckedUtc: checkedAt,
      lastSuccessUtc: checkedAt,
      latencyMs: res.latencyMs,
      eventCount: events.length,
      pollIntervalMinutes: 5,
      dataLatencyNote: res.notModified ? "HTTP 304 ETag cache hit" : "Official CAP RSS",
      coverageNote: "Pan-India alerts (IMD, CWC, INCOIS, DGRE, FSI, SDMAs)",
      licenseNote: "Indian Government Public Domain CAP Feed"
    }
  };
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h;
}