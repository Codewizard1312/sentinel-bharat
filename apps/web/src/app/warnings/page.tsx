"use client";
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import type { DisasterEvent } from "@sentinel/shared";
import { AppShell } from "@/components/layout/AppShell";
import { EventCard } from "@/components/events/EventCard";
import { useApp } from "@/components/providers";

export default function WarningsPage() {
  const { locale, t } = useApp();
  const { data, isLoading } = useQuery<{ warnings: DisasterEvent[] }>({
    queryKey: ["warnings"],
    queryFn: async () => (await fetch("/api/warnings")).json(),
    refetchInterval: 120_000
  });
  const list = data?.warnings ?? [];
  return (
    <AppShell title="Official & Verified Warnings" subtitle="Excludes unverified news headlines, expired alerts, and synthetic drills">
      <div className="space-y-4">
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-200">
          <ShieldCheck className="h-4 w-4 shrink-0" /> Showing only Tier 1 official warnings and Tier 2/3 scientific observations at Watch severity or higher.
        </div>
        {isLoading ? (
          <div className="grid gap-3 md:grid-cols-2">{[1, 2, 3, 4].map((i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-slate-800/60" />)}</div>
        ) : list.length === 0 ? (
          <div className="card-surface rounded-xl p-8 text-center text-sm text-slate-300">
            <p className="font-semibold text-white">No active verified Watch/Warning/Critical alerts returned.</p>
            <p className="mt-1 text-xs text-slate-400">{t.noDataDisclaimer}</p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">{list.map((w) => <EventCard key={w.id} event={w} locale={locale} />)}</div>
        )}
      </div>
    </AppShell>
  );
}