import {
  DISASTER_META,
  buildEventFingerprint,
  extractIndianStateFromText,
  nowUtcIso,
  type AlertLevel,
  type DisasterCategory,
  type DisasterEvent
} from "@sentinel/shared";
import { classifyDisasterText } from "../ml/classifier";
import { safeFetchText } from "../security/safe-fetch";
import { decodeXmlEntities, extractTagValue, extractXmlBlocks } from "../security/xml-safe";
import type { AdapterResult } from "./types";

const ENDPOINT = "https://sachet.ndma.gov.in/cap_public_website/rss/rss_india.xml";

function detectIndicRegion(text: string): { state?: string; lat: number; lng: number } {
  const geo = extractIndianStateFromText(text);
  if (geo.state) return { state: geo.state.name, lat: geo.state.lat, lng: geo.state.lng };
  // Lightweight Hindi/Punjabi state heuristics for multilingual official SACHET bulletins
  const pairs: Array<[string, string, number, number]> = [
    ["हिमाचल", "Himachal Pradesh", 31.1048, 77.1734],
    ["लाहौल", "Himachal Pradesh", 32.5711, 77.0156],
    ["चंबा", "Himachal Pradesh", 32.5534, 76.1258],
    ["उत्तराखंड", "Uttarakhand", 30.0668, 79.0193],
    ["ਪੰਜਾਬ", "Punjab", 31.1471, 75.3412],
    ["ਸੰਗਰੂਰ", "Punjab", 30.2458, 75.8421],
    ["कश्मीर", "Jammu and Kashmir", 33.7782, 76.5762],
    ["राजस्थान", "Rajasthan", 27.0238, 74.2179],
    ["उत्तर प्रदेश", "Uttar Pradesh", 26.8467, 80.9462],
    ["बिहार", "Bihar", 25.0961, 85.3131],
    ["असम", "Assam", 26.2006, 92.9376],
    ["ओडिशा", "Odisha", 20.9517, 85.0985],
    ["गुजरात", "Gujarat", 22.2587, 71.1924],
    ["महाराष्ट्र", "Maharashtra", 19.7515, 75.7139],
    ["केरल", "Kerala", 10.8505, 76.2711],
    ["तमिलनाडु", "Tamil Nadu", 11.1271, 78.6569]
  ];
  for (const [needle, state, lat, lng] of pairs) {
    if (text.includes(needle)) return { state, lat, lng };
  }
  return { lat: 22.5937, lng: 78.9629 };
}

function classifyMultilingualAlert(text: string): { category: DisasterCategory; confidence: number } {
  const base = classifyDisasterText(text);
  if (base.category !== "other_emergency") return base;
  if (text.includes("बर्फबारी") || text.includes("हिमस्खलन")) return { category: "avalanche", confidence: 0.78 };
  if (text.includes("ਬਿਜਲੀ") || text.includes("बिजली")) return { category: "lightning", confidence: 0.8 };
  if (text.includes("ਗੜ੍ਹੇਮਾਰੀ") || text.includes("ओलावृष्टि") || text.includes("आंधी")) return { category: "severe_thunderstorm", confidence: 0.8 };
  if (text.includes("वर्षा") || text.includes("बारिश") || text.includes("ਮੀਂਹ")) return { category: "extreme_rainfall", confidence: 0.78 };
  if (text.includes("बाढ़")) return { category: "flood", confidence: 0.82 };
  if (text.includes("लू") || text.includes("गर्मी")) return { category: "heatwave", confidence: 0.78 };
  return base;
}

export async function fetchNdmaSachet(): Promise<AdapterResult> {
  const checkedAt = nowUtcIso();
  const res = await safeFetchText(ENDPOINT, { sourceId: "ndma_sachet", timeoutMs: 9000, retries: 1, useEtag: true });
  if (!res.ok) {
    return {
      events: [],
      health: {
        sourceId: "ndma_sachet",
        sourceName: "NDMA SACHET (CAP 1.2 Official)",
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
        dataLatencyNote: "Official CAP feed (ETag cached)",
        coverageNote: "Pan-India official alerts (IMD, CWC, INCOIS, DGRE, FSI, SDMAs)",
        licenseNote: "Indian Government Public Domain CAP Feed"
      }
    };
  }

  const parsedEntries: Array<{ title: string; description: string; link?: string; guid: string; pubDateRaw?: string }> = [];

  // 1) Standard RSS XML <item> parsing
  const xmlItems = extractXmlBlocks(res.body, "item");
  for (let i = 0; i < xmlItems.length && parsedEntries.length < 50; i++) {
    const it = xmlItems[i]!;
    const title = extractTagValue(it, "title") ?? "Official Alert";
    parsedEntries.push({
      title,
      description: extractTagValue(it, "description") ?? title,
      link: extractTagValue(it, "link"),
      guid: extractTagValue(it, "guid") ?? `${title.slice(0, 24)}-${i}`,
      pubDateRaw: extractTagValue(it, "pubDate")
    });
  }

  // 2) NDMA SACHET HTML-rendered <dl><dd><a href="FetchXMLFile?identifier=...">...</a></dd><dt><span class="comments">date</span></dt>
  if (parsedEntries.length === 0) {
    const pairRegex = /<dd>\s*<a\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>\s*<\/dd>\s*<dt>[\s\S]*?<span\s+class="comments">([\s\S]*?)<\/span>/gi;
    let m: RegExpExecArray | null;
    let idx = 0;
    while ((m = pairRegex.exec(res.body)) !== null && parsedEntries.length < 50) {
      const link = m[1]?.trim();
      const title = decodeXmlEntities(m[2] ?? "");
      const pubDateRaw = decodeXmlEntities(m[3] ?? "");
      if (!title) continue;
      parsedEntries.push({
        title,
        description: title,
        link: link && link.startsWith("https://sachet.ndma.gov.in/") ? link : undefined,
        guid: link ?? `sachet-html-${idx}`,
        pubDateRaw
      });
      idx++;
    }
  }

  const events: DisasterEvent[] = [];
  for (let i = 0; i < parsedEntries.length; i++) {
    const entry = parsedEntries[i]!;
    const combined = `${entry.title} ${entry.description}`;
    const { category, confidence } = classifyMultilingualAlert(combined);
    const region = detectIndicRegion(combined);
    const d = entry.pubDateRaw ? new Date(entry.pubDateRaw) : new Date();
    const publishedAtUtc = Number.isNaN(d.getTime()) ? nowUtcIso() : d.toISOString();

    const lower = combined.toLowerCase();
    let alertLevel: AlertLevel = "advisory";
    if (lower.includes("extreme") || lower.includes("red alert") || lower.includes("red warning")) alertLevel = "critical";
    else if (lower.includes("severe") || lower.includes("orange alert") || lower.includes("heavy")) alertLevel = "warning";
    else if (lower.includes("moderate") || lower.includes("yellow alert") || lower.includes("thunderstorm") || lower.includes("lightning")) alertLevel = "watch";

    const ingestedAtUtc = nowUtcIso();
    const prov = {
      sourceId: "ndma_sachet",
      sourceName: "NDMA SACHET (Official CAP Feed)",
      sourceUrl: entry.link,
      sourceEventId: entry.guid,
      reliabilityTier: "tier_1_official" as const,
      publishedAtUtc,
      observedAtUtc: publishedAtUtc,
      ingestedAtUtc,
      latencyNote: "Near real-time official government alert (original language preserved)"
    };

    events.push({
      id: `sachet-${i}-${Math.abs(hashString(entry.guid))}`,
      fingerprint: buildEventFingerprint(category, region.lat, region.lng, publishedAtUtc),
      category,
      title: entry.title,
      summary: entry.description,
      alertLevel,
      verificationStatus: "official_warning",
      location: { lat: region.lat, lng: region.lng },
      radiusKm: DISASTER_META[category].defaultRadiusKm,
      state: region.state,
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
        identifier: entry.guid,
        sender: "NDMA SACHET",
        msgType: "Alert",
        headline: entry.title,
        areaDesc: region.state ?? "India",
        originalSeverityLabel: alertLevel.toUpperCase()
      }
    });
  }

  return {
    events,
    health: {
      sourceId: "ndma_sachet",
      sourceName: "NDMA SACHET (CAP 1.2 Official)",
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
      dataLatencyNote: res.notModified ? "HTTP 304 ETag cache hit" : "Official CAP feed (multilingual original text preserved)",
      coverageNote: "Pan-India official alerts (IMD, CWC, INCOIS, DGRE, FSI, SDMAs)",
      licenseNote: "Indian Government Public Domain CAP Feed"
    }
  };
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h;
}