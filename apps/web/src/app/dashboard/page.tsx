"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Activity, AlertCircle, AlertTriangle, Database, MapPin, RefreshCw, ShieldCheck } from "lucide-react";
import { DISASTER_LIST, INDIA_STATES, formatIst } from "@sentinel/shared";
import { AppShell } from "@/components/layout/AppShell";
import { useDisasters } from "@/components/hooks/useDisasterData";
import { LazyIndiaMap } from "@/components/map/LazyMap";
import { CategoryBreakdownChart, StateDistributionChart } from "@/components/charts/DisasterCharts";
import { EventCard } from "@/components/events/EventCard";
import { SourceStatusBadge } from "@/components/ui/Badges";
import { useApp } from "@/components/providers";

export default function DashboardPage() {
  const { locale, t } = useApp();
  const [categoryFilter, setCategoryFilter] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const { data, isLoading, isError, refetch, isFetching } = useDisasters({
    category: categoryFilter || undefined,
    state: stateFilter || undefined,
    level: levelFilter || undefined
  });

  const events = useMemo(() => data?.events ?? [], [data]);
  const stats = data?.stats;

  return (
    <AppShell title="Command Dashboard" subtitle="Live India disaster intelligence, source health & risk telemetry">
      <div className="space-y-6">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="card-surface rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400"><span>{t.activeAlerts}</span><Activity className="h-4 w-4 text-cyan-400" /></div>
            <div className="mt-2 font-mono text-2xl font-bold text-white">{isLoading ? "…" : (stats?.activeEvents ?? 0)}</div>
            <div className="mt-1 text-[11px] text-slate-500">Deduplicated: {stats?.deduplicatedCount ?? 0}</div>
          </div>
          <div className="card-surface rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400"><span>{t.officialWarnings}</span><ShieldCheck className="h-4 w-4 text-emerald-400" /></div>
            <div className="mt-2 font-mono text-2xl font-bold text-emerald-300">{isLoading ? "…" : (stats?.officialWarnings ?? 0)}</div>
            <div className="mt-1 text-[11px] text-slate-500">Critical: {stats?.criticalCount ?? 0} • Warning: {stats?.warningCount ?? 0}</div>
          </div>
          <div className="card-surface rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400"><span>{t.affectedStates}</span><MapPin className="h-4 w-4 text-amber-400" /></div>
            <div className="mt-2 font-mono text-2xl font-bold text-amber-300">{isLoading ? "…" : (stats?.affectedStatesCount ?? 0)}</div>
            <div className="mt-1 text-[11px] text-slate-500">Across 36 States / UTs</div>
          </div>
          <div className="card-surface rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400"><span>{t.sourcesOnline}</span><Database className="h-4 w-4 text-sky-400" /></div>
            <div className="mt-2 font-mono text-2xl font-bold text-sky-300">{isLoading ? "…" : `${stats?.sourcesOnline ?? 0}/${stats?.sourcesTotal ?? 0}`}</div>
            <div className="mt-1 text-[11px] text-slate-500">{data?.mode === "supabase_persistent" ? "Supabase Persistent" : "Live Direct-Fetch"}</div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="card-surface flex flex-wrap items-center gap-3 rounded-xl p-3">
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200">
            <option value="">All 20 Hazards</option>
            {DISASTER_LIST.map((d) => <option key={d.id} value={d.id}>{locale === "hi" ? d.labelHi : d.labelEn}</option>)}
          </select>
          <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200">
            <option value="">All States / UTs</option>
            {INDIA_STATES.map((s) => <option key={s.code} value={s.name}>{s.name}</option>)}
          </select>
          <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200">
            <option value="">All Severities</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="watch">Watch</option>
            <option value="advisory">Advisory</option>
            <option value="informational">Informational</option>
          </select>
          <button type="button" onClick={() => { setCategoryFilter(""); setStateFilter(""); setLevelFilter(""); }} className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-400 hover:text-white">Reset</button>
          <div className="ml-auto flex items-center gap-3 text-[11px] text-slate-400">
            <span>{data?.fetchedAtUtc ? `Updated ${formatIst(data.fetchedAtUtc)}` : "Loading…"}</span>
            <button type="button" onClick={() => void refetch()} disabled={isFetching} className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1.5 font-medium text-cyan-300 hover:bg-cyan-500/20 disabled:opacity-50">
              <RefreshCw className={`h-3 w-3 ${isFetching ? "animate-spin" : ""}`} /> Refresh
            </button>
          </div>
        </div>

        {/* Map + Source Health */}
        <div className="grid gap-4 xl:grid-cols-12">
          <div className="card-surface rounded-xl p-3 xl:col-span-8">
            <div className="mb-2 flex items-center justify-between px-1 text-xs">
              <span className="font-semibold text-white">Interactive India Disaster Map</span>
              <Link href="/map" className="text-cyan-400 hover:underline">Full Screen Map →</Link>
            </div>
            <LazyIndiaMap events={events} height="430px" />
          </div>
          <div className="card-surface flex flex-col rounded-xl p-4 xl:col-span-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Source Health</h2>
              <Link href="/sources" className="text-xs text-cyan-400 hover:underline">Coverage Matrix →</Link>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto pr-1 text-xs">
              {/* Source health queried separately on /sources; here show compact notice */}
              <SourceHealthCompact />
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card-surface rounded-xl p-4">
            <h2 className="mb-3 text-sm font-semibold text-white">Events by Hazard Category</h2>
            <CategoryBreakdownChart events={events} />
          </div>
          <div className="card-surface rounded-xl p-4">
            <h2 className="mb-3 text-sm font-semibold text-white">Top Affected States / Regions</h2>
            <StateDistributionChart events={events} />
          </div>
        </div>

        {/* Alert Timeline */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-white"><AlertTriangle className="h-4 w-4 text-amber-400" /> Latest Disaster Events & Alerts</h2>
            <Link href="/warnings" className="text-xs text-cyan-400 hover:underline">Official Warnings Only →</Link>
          </div>
          {isLoading ? (
            <div className="grid gap-3 md:grid-cols-2">{[1, 2, 3, 4].map((i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-slate-800/50" />)}</div>
          ) : isError ? (
            <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"><AlertCircle className="h-5 w-5" /> Unable to load disaster feeds. Please verify connectivity or visit System Status.</div>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-8 text-center">
              <p className="text-sm font-semibold text-white">No active events match your current filters.</p>
              <p className="mt-1.5 text-xs text-slate-400">{t.noDataDisclaimer}</p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">{events.slice(0, 20).map((ev) => <EventCard key={ev.id} event={ev} locale={locale} />)}</div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

function SourceHealthCompact() {
  const { data, isLoading } = useSourceHealthLocal();
  if (isLoading) return <div className="space-y-2">{[1, 2, 3, 4].map((i) => <div key={i} className="h-11 animate-pulse rounded-lg bg-slate-800/60" />)}</div>;
  return (
    <>
      {(data?.sources ?? []).map((s) => (
        <div key={s.sourceId} className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2">
          <div className="min-w-0">
            <div className="truncate font-medium text-slate-200">{s.sourceName}</div>
            <div className="truncate text-[10px] text-slate-500">{s.eventCount} items {s.latencyMs ? `• ${s.latencyMs}ms` : ""}</div>
          </div>
          <SourceStatusBadge status={s.status} />
        </div>
      ))}
    </>
  );
}

import { useSourceHealth as useSourceHealthLocal } from "@/components/hooks/useDisasterData";