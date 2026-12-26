import {
  deduplicateEvents,
  isExpired,
  nowUtcIso,
  type DisasterEvent,
  type SourceHealth,
  type WeatherSnapshot
} from "@sentinel/shared";
import { fetchGdacsEvents } from "../adapters/gdacs";
import { fetchNasaEonet } from "../adapters/nasa-eonet";
import { fetchNasaFirmsFires } from "../adapters/nasa-firms";
import { fetchNdmaSachet } from "../adapters/ndma-sachet";
import { fetchIndiaDisasterNewsRss } from "../adapters/news-rss";
import { fetchOpenMeteoWeather } from "../adapters/open-meteo";
import { getPendingSourceStatuses } from "../adapters/pending-adapters";
import { fetchUsgsEarthquakes } from "../adapters/usgs";
import { isSupabaseConfigured } from "../supabase/client";

export interface AggregatedSnapshot {
  events: DisasterEvent[];
  sources: SourceHealth[];
  weather: WeatherSnapshot[];
  fetchedAtUtc: string;
  mode: "supabase_persistent" | "live_direct_fetch";
  cacheHit: boolean;
  stats: {
    activeEvents: number;
    officialWarnings: number;
    criticalCount: number;
    warningCount: number;
    affectedStatesCount: number;
    sourcesOnline: number;
    sourcesTotal: number;
    deduplicatedCount: number;
  };
}

let cachedSnapshot: { data: AggregatedSnapshot; expiresAt: number } | null = null;
const CACHE_TTL_MS = 5 * 60_000; // 5 minutes TTL to respect provider rate limits & free tier

export async function getDisasterSnapshot(forceRefresh = false): Promise<AggregatedSnapshot> {
  if (!forceRefresh && cachedSnapshot && cachedSnapshot.expiresAt > Date.now()) {
    return { ...cachedSnapshot.data, cacheHit: true };
  }

  const results = await Promise.allSettled([
    fetchNdmaSachet(),
    fetchUsgsEarthquakes(),
    fetchGdacsEvents(),
    fetchNasaEonet(),
    fetchNasaFirmsFires(),
    fetchOpenMeteoWeather(),
    fetchIndiaDisasterNewsRss()
  ]);

  const rawEvents: DisasterEvent[] = [];
  const sources: SourceHealth[] = [];
  let weather: WeatherSnapshot[] = [];

  for (const r of results) {
    if (r.status === "fulfilled") {
      rawEvents.push(...r.value.events);
      sources.push(r.value.health);
      if (r.value.weather && r.value.weather.length > 0) weather = r.value.weather;
    }
  }

  sources.push(...getPendingSourceStatuses());

  // Mark expired events inactive automatically
  const nowMs = Date.now();
  const normalized = rawEvents.map((ev) => {
    if (isExpired(ev.expiresAtUtc, nowMs)) {
      return { ...ev, isActive: false, verificationStatus: "expired" as const };
    }
    return ev;
  });

  const deduplicated = deduplicateEvents(normalized).sort(
    (a, b) => new Date(b.publishedAtUtc).getTime() - new Date(a.publishedAtUtc).getTime()
  );

  const active = deduplicated.filter((e) => e.isActive && !e.isSynthetic);
  const affectedStates = new Set(active.map((e) => e.state).filter(Boolean));
  const onlineSources = sources.filter((s) => s.status === "online").length;

  const snapshot: AggregatedSnapshot = {
    events: deduplicated,
    sources,
    weather,
    fetchedAtUtc: nowUtcIso(),
    mode: isSupabaseConfigured() ? "supabase_persistent" : "live_direct_fetch",
    cacheHit: false,
    stats: {
      activeEvents: active.length,
      officialWarnings: active.filter((e) => e.verificationStatus === "official_warning").length,
      criticalCount: active.filter((e) => e.alertLevel === "critical").length,
      warningCount: active.filter((e) => e.alertLevel === "warning").length,
      affectedStatesCount: affectedStates.size,
      sourcesOnline: onlineSources,
      sourcesTotal: sources.length,
      deduplicatedCount: Math.max(0, rawEvents.length - deduplicated.length)
    }
  };

  cachedSnapshot = { data: snapshot, expiresAt: Date.now() + CACHE_TTL_MS };
  return snapshot;
}