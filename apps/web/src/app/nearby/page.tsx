"use client";
import React, { useState } from "react";
import { Crosshair, MapPin } from "lucide-react";
import type { DisasterEvent, RiskAssessment } from "@sentinel/shared";
import { AppShell } from "@/components/layout/AppShell";
import { AlertLevelBadge, CategoryBadge, VerificationBadge } from "@/components/ui/Badges";
import { LazyIndiaMap } from "@/components/map/LazyMap";

interface RiskResult { event: DisasterEvent; assessment: RiskAssessment }

export default function NearbyPage() {
  const [lat, setLat] = useState("28.6139");
  const [lng, setLng] = useState("77.2090");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<RiskResult[]>([]);
  const [highest, setHighest] = useState<number | null>(null);

  const runCheck = async (la = lat, ln = lng) => {
    setLoading(true);
    setError("");
    try {
      const r = await fetch(`/api/risk?lat=${encodeURIComponent(la)}&lng=${encodeURIComponent(ln)}&accuracyKm=2`);
      const json = await r.json();
      if (!r.ok) throw new Error(json.error || "Risk query failed");
      setResults(json.results ?? []);
      setHighest(json.highestRiskScore ?? 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  const detectGps = () => {
    if (!navigator.geolocation) { setError("Geolocation not supported in this browser."); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const la = pos.coords.latitude.toFixed(4);
        const ln = pos.coords.longitude.toFixed(4);
        setLat(la); setLng(ln); void runCheck(la, ln);
      },
      () => setError("Location permission denied. Enter coordinates manually.")
    );
  };

  return (
    <AppShell title="Nearby Hazards & Risk Assessment" subtitle="Hazard-specific distance, recency, severity & source reliability scoring">
      <div className="space-y-5">
        <div className="card-surface flex flex-wrap items-end gap-3 rounded-xl p-4">
          <label className="text-xs text-slate-400">Latitude<input value={lat} onChange={(e) => setLat(e.target.value)} className="mt-1 block w-36 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-sm text-white" /></label>
          <label className="text-xs text-slate-400">Longitude<input value={lng} onChange={(e) => setLng(e.target.value)} className="mt-1 block w-36 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-sm text-white" /></label>
          <button type="button" onClick={() => void runCheck()} disabled={loading} className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50">{loading ? "Calculating…" : "Assess Risk"}</button>
          <button type="button" onClick={detectGps} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 hover:border-cyan-500/40"><Crosshair className="h-3.5 w-3.5 text-emerald-400" /> Use My GPS</button>
          {highest !== null && <div className="ml-auto rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs">Peak Score: <span className="font-mono text-base font-bold text-amber-300">{highest}/100</span></div>}
        </div>
        {error && <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">{error}</div>}
        <LazyIndiaMap events={results.map((r) => r.event)} userLocation={{ lat: Number(lat) || 28.6139, lng: Number(lng) || 77.209 }} height="340px" />
        <div className="space-y-3">
          {results.map(({ event, assessment }) => (
            <div key={event.id} className="card-surface rounded-xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <AlertLevelBadge level={assessment.level} />
                  <CategoryBadge category={event.category} />
                  <VerificationBadge status={event.verificationStatus} />
                </div>
                <div className="font-mono text-sm font-bold text-cyan-300">Risk {assessment.score}/100</div>
              </div>
              <h3 className="mt-2 text-sm font-semibold text-white">{event.title}</h3>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-400"><MapPin className="h-3 w-3" /> {assessment.distanceKm} km away • Rule: {assessment.hazardRuleUsed} (radius {assessment.effectiveRadiusKm} km)</div>
              <ul className="mt-2 list-inside list-disc text-[11px] text-slate-400">{assessment.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}