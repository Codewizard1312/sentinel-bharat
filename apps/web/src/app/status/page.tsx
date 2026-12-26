"use client";
import React from "react";
import { formatIst } from "@sentinel/shared";
import { AppShell } from "@/components/layout/AppShell";
import { useSourceHealth } from "@/components/hooks/useDisasterData";
import { SourceStatusBadge } from "@/components/ui/Badges";

export default function StatusPage() {
  const { data, isLoading } = useSourceHealth();
  return (
    <AppShell title="System Operational Status" subtitle="Real-time feed availability, ingestion mode & infrastructure disclosures">
      <div className="space-y-4">
        <div className="card-surface rounded-xl p-4 text-xs text-slate-300">
          <div><strong className="text-white">Runtime Mode:</strong> <span className="font-mono text-cyan-300">{data?.mode ?? "loading"}</span></div>
          <div className="mt-1"><strong className="text-white">Last Pipeline Sweep:</strong> {data?.fetchedAtUtc ? formatIst(data.fetchedAtUtc, true) : "—"}</div>
          <div className="mt-1 text-amber-300/90">Note: Deployed on free-tier serverless infrastructure (Vercel Hobby). Free tiers do NOT constitute a guaranteed 24/7 mission-critical emergency service.</div>
        </div>
        {isLoading ? <div className="h-40 animate-pulse rounded-xl bg-slate-800/60" /> : (
          <div className="space-y-2">
            {(data?.sources ?? []).map((s) => (
              <div key={s.sourceId} className="card-surface flex items-center justify-between gap-3 rounded-xl p-3.5 text-xs">
                <div><div className="font-semibold text-white">{s.sourceName}</div><div className="text-[11px] text-slate-500">{s.endpointUrl}</div></div>
                <div className="flex items-center gap-3">
                  <span className="hidden font-mono text-slate-400 sm:inline">{s.latencyMs ? `${s.latencyMs}ms` : "—"}</span>
                  <SourceStatusBadge status={s.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}