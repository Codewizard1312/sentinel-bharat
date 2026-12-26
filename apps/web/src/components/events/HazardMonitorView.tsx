"use client";
import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { COVERAGE_MATRIX, DISASTER_META, type DisasterCategory } from "@sentinel/shared";
import { AppShell } from "../layout/AppShell";
import { useDisasters } from "../hooks/useDisasterData";
import { LazyIndiaMap } from "../map/LazyMap";
import { EventCard } from "./EventCard";
import { useApp } from "../providers";

export function HazardMonitorView({ categories, title, subtitle }: { categories: DisasterCategory[]; title: string; subtitle: string }) {
  const { locale, t } = useApp();
  const { data, isLoading, isError, refetch } = useDisasters();
  const filtered = (data?.events ?? []).filter((e) => categories.includes(e.category));
  const coverage = COVERAGE_MATRIX.filter((c) => categories.includes(c.category));

  return (
    <AppShell title={title} subtitle={subtitle}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            Showing <span className="font-semibold text-white">{filtered.length}</span> live record(s) across {categories.map((c) => DISASTER_META[c].labelEn).join(", ")}.
          </div>
          <button type="button" onClick={() => void refetch()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-500/50">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Live Feed
          </button>
        </div>

        <LazyIndiaMap events={filtered} height="400px" />

        {coverage.length > 0 && (
          <div className="grid gap-3 md:grid-cols-2">
            {coverage.map((c) => (
              <div key={c.category} className="card-surface rounded-xl p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{DISASTER_META[c.category].labelEn} Coverage</span>
                  <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-cyan-300">{c.status.replaceAll("_", " ")}</span>
                </div>
                <p className="mt-1.5 text-slate-400"><strong className="text-slate-300">Sources:</strong> {c.primarySources.join(", ")}</p>
                <p className="mt-1 text-slate-400"><strong className="text-slate-300">Update:</strong> {c.updateFrequency}</p>
                <p className="mt-1 text-amber-300/90"><strong className="text-amber-300">Limitation:</strong> {c.limitations}</p>
              </div>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="grid gap-3 md:grid-cols-2">{[1, 2, 3, 4].map((i) => <div key={i} className="h-36 animate-pulse rounded-xl bg-slate-800/50" />)}</div>
        ) : isError ? (
          <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"><AlertCircle className="h-5 w-5 shrink-0" /> Failed to fetch live feeds. Check System Status.</div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-center text-sm text-slate-300">
            <p className="font-medium text-white">No active records returned for this hazard right now.</p>
            <p className="mt-1 text-xs text-slate-400">{t.noDataDisclaimer}</p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">{filtered.map((ev) => <EventCard key={ev.id} event={ev} locale={locale} />)}</div>
        )}
      </div>
    </AppShell>
  );
}