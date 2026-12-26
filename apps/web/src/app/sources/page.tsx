"use client";
import React from "react";
import { COVERAGE_MATRIX, DISASTER_META, formatIst } from "@sentinel/shared";
import { AppShell } from "@/components/layout/AppShell";
import { useSourceHealth } from "@/components/hooks/useDisasterData";
import { SourceStatusBadge } from "@/components/ui/Badges";

export default function SourcesPage() {
  const { data } = useSourceHealth();
  return (
    <AppShell title="Data Source Transparency & Coverage Matrix" subtitle="Honest disclosure of live feeds, licensing, update intervals, latency & known gaps">
      <div className="space-y-6">
        <div className="grid gap-3 md:grid-cols-2">
          {(data?.sources ?? []).map((s) => (
            <div key={s.sourceId} className="card-surface rounded-xl p-4 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-white">{s.sourceName}</h3>
                  <div className="mt-0.5 text-[10px] uppercase tracking-wide text-slate-400">{s.reliabilityTier.replaceAll("_", " ")} • Poll {s.pollIntervalMinutes}m</div>
                </div>
                <SourceStatusBadge status={s.status} />
              </div>
              <p className="mt-2 text-slate-300"><strong className="text-slate-400">Coverage:</strong> {s.coverageNote}</p>
              <p className="mt-1 text-slate-300"><strong className="text-slate-400">Latency:</strong> {s.dataLatencyNote}</p>
              <p className="mt-1 text-slate-400"><strong>License:</strong> {s.licenseNote}</p>
              {s.errorMessage && <p className="mt-1.5 rounded bg-amber-500/10 px-2 py-1 text-[11px] text-amber-300">{s.errorMessage}</p>}
              <div className="mt-2 text-[10px] text-slate-500">Checked: {formatIst(s.lastCheckedUtc)} {s.latencyMs ? `• ${s.latencyMs}ms` : ""} • Events: {s.eventCount}</div>
            </div>
          ))}
        </div>

        <div className="card-surface overflow-x-auto rounded-xl p-4">
          <h2 className="mb-3 text-base font-bold text-white">20-Hazard Actual Coverage Matrix</h2>
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr><th className="py-2 pr-3">Hazard</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Sources</th><th className="py-2 pr-3">Update</th><th className="py-2">Limitations</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {COVERAGE_MATRIX.map((c) => (
                <tr key={c.category}>
                  <td className="py-2 pr-3 font-medium text-white">{DISASTER_META[c.category].labelEn}</td>
                  <td className="py-2 pr-3"><span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] uppercase text-cyan-300">{c.status.replaceAll("_", " ")}</span></td>
                  <td className="py-2 pr-3 text-slate-300">{c.primarySources.join(", ")}</td>
                  <td className="py-2 pr-3 font-mono text-slate-400">{c.updateFrequency}</td>
                  <td className="py-2 text-amber-300/90">{c.limitations}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}