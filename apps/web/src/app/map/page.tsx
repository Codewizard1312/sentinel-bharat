"use client";
import React, { useState } from "react";
import { DISASTER_LIST } from "@sentinel/shared";
import { AppShell } from "@/components/layout/AppShell";
import { useDisasters } from "@/components/hooks/useDisasterData";
import { LazyIndiaMap } from "@/components/map/LazyMap";

export default function LiveMapPage() {
  const [cat, setCat] = useState("");
  const { data } = useDisasters({ category: cat || undefined });
  return (
    <AppShell title="Live Disaster Map" subtitle="Full-viewport MapLibre GL geospatial radar with OpenFreeMap / OSM attribution">
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setCat("")} className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${cat === "" ? "border-cyan-500 bg-cyan-500/15 text-cyan-300" : "border-slate-700 bg-slate-900 text-slate-300"}`}>All ({data?.count ?? 0})</button>
          {DISASTER_LIST.slice(0, 8).map((d) => (
            <button key={d.id} type="button" onClick={() => setCat(d.id)} className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${cat === d.id ? "border-cyan-500 bg-cyan-500/15 text-cyan-300" : "border-slate-700 bg-slate-900 text-slate-300"}`}>
              {d.labelEn}
            </button>
          ))}
        </div>
        <LazyIndiaMap events={data?.events ?? []} height="calc(100vh - 250px)" />
        <p className="text-[11px] text-slate-500">Map tiles: © OpenFreeMap / © OpenStreetMap contributors. Displayed event locations reflect source coordinates; satellite fire hotspots have 30–180 min pass latency. Do not treat map visuals as verified evacuation routing.</p>
      </div>
    </AppShell>
  );
}