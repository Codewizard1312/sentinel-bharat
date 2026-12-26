import type { DisasterEvent, GeoPoint } from "./types";

const EARTH_RADIUS_KM = 6371;

export function haversineDistanceKm(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "near", "india", "alert",
  "warning", "report", "news", "latest", "today", "says", "after", "over", "into",
  "are", "was", "were", "has", "have", "been", "will", "about", "amid", "due"
]);

export function tokenizeText(text: string): Set<string> {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
  return new Set(tokens);
}

export function jaccardSimilarity(a: string, b: string): number {
  const setA = tokenizeText(a);
  const setB = tokenizeText(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function buildEventFingerprint(category: string, lat: number, lng: number, observedAtUtc: string): string {
  const bucketLat = (Math.round(lat * 4) / 4).toFixed(2);
  const bucketLng = (Math.round(lng * 4) / 4).toFixed(2);
  const dayBucket = observedAtUtc.slice(0, 13);
  return `${category}:${bucketLat}:${bucketLng}:${dayBucket}`;
}

export function areDuplicateEvents(a: DisasterEvent, b: DisasterEvent): boolean {
  if (a.primarySource.sourceId === b.primarySource.sourceId && a.primarySource.sourceEventId === b.primarySource.sourceEventId) {
    return true;
  }
  if (a.category !== b.category) return false;
  const tA = new Date(a.observedAtUtc ?? a.publishedAtUtc).getTime();
  const tB = new Date(b.observedAtUtc ?? b.publishedAtUtc).getTime();
  const hoursDiff = Math.abs(tA - tB) / 3_600_000;
  const distKm = haversineDistanceKm(a.location, b.location);
  const textSim = jaccardSimilarity(a.title, b.title);

  if (a.category === "earthquake") return hoursDiff <= 0.5 && distKm <= 60;
  if (a.category === "forest_fire") return hoursDiff <= 6 && distKm <= 5;
  if (distKm <= 50 && hoursDiff <= 12 && textSim >= 0.4) return true;
  if (distKm <= 15 && hoursDiff <= 6) return true;
  if (textSim >= 0.72 && hoursDiff <= 24 && distKm <= 150) return true;
  return false;
}

const RANK_BY_TIER: Record<string, number> = {
  tier_1_official: 5,
  tier_2_scientific: 4,
  tier_3_multilateral: 3,
  tier_4_news: 2,
  tier_5_community: 1
};

export function deduplicateEvents(events: DisasterEvent[]): DisasterEvent[] {
  const sorted = [...events].sort((a, b) => {
    const tierDiff = (RANK_BY_TIER[b.primarySource.reliabilityTier] ?? 0) - (RANK_BY_TIER[a.primarySource.reliabilityTier] ?? 0);
    if (tierDiff !== 0) return tierDiff;
    return new Date(b.publishedAtUtc).getTime() - new Date(a.publishedAtUtc).getTime();
  });

  const merged: DisasterEvent[] = [];
  for (const candidate of sorted) {
    const match = merged.find((existing) => areDuplicateEvents(existing, candidate));
    if (!match) {
      merged.push({ ...candidate, sources: [...candidate.sources] });
      continue;
    }
    const alreadyLinked = match.sources.some(
      (s) => s.sourceId === candidate.primarySource.sourceId && s.sourceEventId === candidate.primarySource.sourceEventId
    );
    if (!alreadyLinked) {
      match.sources.push(candidate.primarySource);
      match.corroborationCount = new Set(match.sources.map((s) => s.sourceId)).size;
      if (match.verificationStatus === "unverified_report" && match.corroborationCount >= 2) {
        match.verificationStatus = "corroborated_report";
      }
      match.version += 1;
    }
  }
  return merged;
}