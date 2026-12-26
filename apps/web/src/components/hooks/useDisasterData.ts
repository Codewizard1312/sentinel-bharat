"use client";

import { useQuery } from "@tanstack/react-query";
import type { DisasterEvent, SourceHealth, WeatherSnapshot } from "@sentinel/shared";

export interface DisastersApiResponse {
  ok: boolean;
  mode: "supabase_persistent" | "live_direct_fetch";
  fetchedAtUtc: string;
  cacheHit: boolean;
  stats: { activeEvents: number; officialWarnings: number; criticalCount: number; warningCount: number; affectedStatesCount: number; sourcesOnline: number; sourcesTotal: number; deduplicatedCount: number; };
  count: number;
  events: DisasterEvent[];
}

export function useDisasters(params?: { category?: string; state?: string; level?: string }) {
  const sp = new URLSearchParams();
  if (params?.category) sp.set("category", params.category);
  if (params?.state) sp.set("state", params.state);
  if (params?.level) sp.set("level", params.level);
  const qs = sp.toString();
  return useQuery<DisastersApiResponse>({
    queryKey: ["disasters", qs],
    queryFn: async () => {
      const res = await fetch(`/api/disasters${qs ? `?${qs}` : ""}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
    refetchInterval: 180_000
  });
}

export function useSourceHealth() {
  return useQuery<{ ok: boolean; mode: string; fetchedAtUtc: string; sources: SourceHealth[] }>({
    queryKey: ["source-health"],
    queryFn: async () => {
      const res = await fetch("/api/sources/health");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
    refetchInterval: 120_000
  });
}

export function useWeather() {
  return useQuery<{ ok: boolean; fetchedAtUtc: string; cities: WeatherSnapshot[]; source: string }>({
    queryKey: ["weather"],
    queryFn: async () => {
      const res = await fetch("/api/weather");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
    refetchInterval: 300_000
  });
}