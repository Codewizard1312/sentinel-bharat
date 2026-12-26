"use client";
import dynamic from "next/dynamic";
export const LazyIndiaMap = dynamic(() => import("./IndiaDisasterMap").then((m) => m.IndiaDisasterMap), {
  ssr: false,
  loading: () => <div className="flex h-[440px] items-center justify-center rounded-xl border border-slate-800 bg-[#060c18] text-xs text-slate-400">Initializing MapLibre India Radar…</div>
});