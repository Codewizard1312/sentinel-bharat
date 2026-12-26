"use client";
import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, MapPin, PhoneCall, ShieldAlert } from "lucide-react";
import { formatIst, type DisasterEvent } from "@sentinel/shared";
import { AppShell } from "@/components/layout/AppShell";
import { AlertLevelBadge, CategoryBadge, VerificationBadge } from "@/components/ui/Badges";
import { LazyIndiaMap } from "@/components/map/LazyMap";

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const { data, isLoading, isError } = useQuery<{ ok: boolean; event?: DisasterEvent }>({
    queryKey: ["event", params.id],
    queryFn: async () => (await fetch(`/api/disasters/${encodeURIComponent(params.id)}`)).json()
  });
  const ev = data?.event;

  return (
    <AppShell title="Event Intelligence Detail" subtitle="Provenance, timestamps (IST), geospatial context & safety guidance">
      <Link href="/dashboard" className="mb-4 inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:underline"><ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard</Link>
      {isLoading ? (
        <div className="h-64 animate-pulse rounded-xl bg-slate-800/60" />
      ) : isError || !ev ? (
        <div className="card-surface rounded-xl p-6 text-sm text-slate-300">Event not found or rotated out of current live cache.</div>
      ) : (
        <div className="space-y-5">
          <div className="card-surface rounded-xl p-5">
            <div className="flex flex-wrap gap-2"><AlertLevelBadge level={ev.alertLevel} /><CategoryBadge category={ev.category} /><VerificationBadge status={ev.verificationStatus} /></div>
            <h2 className="mt-3 text-xl font-bold text-white">{ev.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{ev.summary}</p>
            <div className="mt-4 grid gap-3 border-t border-slate-800 pt-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div><span className="text-slate-500">Region</span><div className="mt-0.5 flex items-center gap-1 font-medium text-white"><MapPin className="h-3.5 w-3.5 text-cyan-400" /> {ev.state ?? "India Region"}</div></div>
              <div><span className="text-slate-500">Published (IST)</span><div className="mt-0.5 font-mono text-white">{formatIst(ev.publishedAtUtc)}</div></div>
              <div><span className="text-slate-500">Observed (IST)</span><div className="mt-0.5 font-mono text-white">{formatIst(ev.observedAtUtc)}</div></div>
              <div><span className="text-slate-500">Coordinates</span><div className="mt-0.5 font-mono text-white">{ev.location.lat.toFixed(3)}°N, {ev.location.lng.toFixed(3)}°E</div></div>
            </div>
          </div>

          <LazyIndiaMap events={[ev]} height="340px" />

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card-surface rounded-xl p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-amber-300"><ShieldAlert className="h-4 w-4" /> Recommended Safety Actions</h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-200">{ev.safetyActions.map((a, i) => <li key={i} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" /><span>{a}</span></li>)}</ul>
              <a href="tel:112" className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-600/20 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-600/30"><PhoneCall className="h-3.5 w-3.5" /> Open Dialler: 112</a>
            </div>
            <div className="card-surface rounded-xl p-5">
              <h3 className="text-sm font-bold text-cyan-300">Source Provenance ({ev.sources.length})</h3>
              <div className="mt-3 space-y-2 text-xs">
                {ev.sources.map((s, idx) => (
                  <div key={idx} className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
                    <div className="flex items-center justify-between"><span className="font-semibold text-white">{s.sourceName}</span><span className="text-[10px] uppercase text-slate-400">{s.reliabilityTier.replaceAll("_", " ")}</span></div>
                    <div className="mt-1 text-[11px] text-slate-400">Ingested: {formatIst(s.ingestedAtUtc)}</div>
                    {s.latencyNote && <div className="mt-1 text-[11px] text-amber-300/90">{s.latencyNote}</div>}
                    {s.sourceUrl && <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:underline">View original source <ExternalLink className="h-3 w-3" /></a>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}