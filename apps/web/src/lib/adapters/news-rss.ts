import {
  DISASTER_META,
  buildEventFingerprint,
  extractIndianStateFromText,
  nowUtcIso,
  type DisasterEvent
} from "@sentinel/shared";
import { classifyDisasterText } from "../ml/classifier";
import { safeFetchText } from "../security/safe-fetch";
import { extractTagValue, extractXmlBlocks } from "../security/xml-safe";
import type { AdapterResult } from "./types";

const ENDPOINT =
  "https://news.google.com/rss/search?q=India+(earthquake+OR+flood+OR+cyclone+OR+landslide+OR+wildfire)+when:3d&hl=en-IN&gl=IN&ceid=IN:en";

export async function fetchIndiaDisasterNewsRss(): Promise<AdapterResult> {
  const checkedAt = nowUtcIso();
  const res = await safeFetchText(ENDPOINT, { sourceId: "india_news_rss", timeoutMs: 8000, retries: 1 });
  if (!res.ok) {
    return {
      events: [],
      health: {
        sourceId: "india_news_rss",
        sourceName: "India Disaster News RSS",
        category: "news_rss",
        status: "offline",
        reliabilityTier: "tier_4_news",
        endpointUrl: ENDPOINT,
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        latencyMs: res.latencyMs,
        eventCount: 0,
        errorMessage: res.error,
        pollIntervalMinutes: 20,
        dataLatencyNote: "Unverified news headlines — NEVER triggers critical alarms alone",
        coverageNote: "Pan-India media monitoring",
        licenseNote: "Headlines & links only with attribution"
      }
    };
  }

  const items = extractXmlBlocks(res.body, "item").slice(0, 25);
  const events: DisasterEvent[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i]!;
    const title = extractTagValue(item, "title") ?? "";
    if (!title) continue;
    const link = extractTagValue(item, "link");
    const pubDateRaw = extractTagValue(item, "pubDate");
    const publishedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();
    const publishedAtUtc = Number.isNaN(publishedDate.getTime()) ? nowUtcIso() : publishedDate.toISOString();

    const { category, confidence } = classifyDisasterText(title);
    const geo = extractIndianStateFromText(title);
    // Do not fabricate coordinates for reports with no Indian state detected
    if (!geo.state) continue;

    const ingestedAtUtc = nowUtcIso();
    const prov = {
      sourceId: "india_news_rss",
      sourceName: "India Disaster News RSS",
      sourceUrl: link,
      sourceEventId: `news-${i}-${title.slice(0, 24)}`,
      reliabilityTier: "tier_4_news" as const,
      publishedAtUtc,
      ingestedAtUtc,
      latencyNote: "Unverified news report; requires official corroboration"
    };

    events.push({
      id: `news-${i}-${Math.abs(hash(title))}`,
      fingerprint: buildEventFingerprint(category, geo.state.lat, geo.state.lng, publishedAtUtc),
      category,
      title,
      summary: `Media headline classified as ${DISASTER_META[category].labelEn} (confidence ${(confidence * 100).toFixed(0)}%, metadata only). Unverified until corroborated by official agencies.${geo.ambiguous ? " Multiple states mentioned; approximate primary region shown." : ""}`,
      alertLevel: "informational",
      verificationStatus: "unverified_report",
      location: { lat: geo.state.lat, lng: geo.state.lng },
      state: geo.state.name,
      country: "India",
      publishedAtUtc,
      ingestedAtUtc,
      isActive: true,
      isSynthetic: false,
      version: 1,
      confidenceScore: confidence,
      corroborationCount: 1,
      primarySource: prov,
      sources: [prov],
      safetyActions: DISASTER_META[category].safetyActionsEn,
      tags: ["news", "unverified", "ml-classified"]
    });
  }

  return {
    events,
    health: {
      sourceId: "india_news_rss",
      sourceName: "India Disaster News RSS",
      category: "news_rss",
      status: "online",
      reliabilityTier: "tier_4_news",
      endpointUrl: ENDPOINT,
      requiresAuth: false,
      configured: true,
      lastCheckedUtc: checkedAt,
      lastSuccessUtc: checkedAt,
      latencyMs: res.latencyMs,
      eventCount: events.length,
      pollIntervalMinutes: 20,
      dataLatencyNote: "Unverified media headlines — NEVER triggers critical alarms alone",
      coverageNote: "Pan-India disaster news monitoring",
      licenseNote: "Headlines & links only with attribution"
    }
  };
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h;
}