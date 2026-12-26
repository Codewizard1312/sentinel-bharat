"use client";

import React, { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import { ALERT_LEVEL_META, DISASTER_META, formatIst, type DisasterEvent } from "@sentinel/shared";

const STYLE_URL = process.env.NEXT_PUBLIC_MAP_STYLE_URL || "https://tiles.openfreemap.org/styles/dark";

export function IndiaDisasterMap({ events, height = "460px", userLocation }: { events: DisasterEvent[]; height?: string; userLocation?: { lat: number; lng: number } | null }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: STYLE_URL,
      center: [78.9629, 22.5937],
      zoom: 4.15,
      minZoom: 3,
      maxZoom: 14,
      attributionControl: { compact: true }
    });
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), "top-right");
    map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");
    map.on("load", () => setMapReady(true));
    map.on("error", () => setMapReady(true));
    mapRef.current = map;
    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    for (const ev of events.slice(0, 120)) {
      const lvlColor = ALERT_LEVEL_META[ev.alertLevel]?.color ?? DISASTER_META[ev.category]?.color ?? "#38bdf8";
      const size = ev.alertLevel === "critical" ? 18 : ev.alertLevel === "warning" ? 15 : 12;
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", `${ev.title} (${ev.alertLevel})`);
      el.style.cssText = `width:${size}px;height:${size}px;border-radius:9999px;background:${lvlColor};border:2px solid rgba(255,255,255,0.85);box-shadow:0 0 12px ${lvlColor}aa;cursor:pointer;`;

      const popupEl = document.createElement("div");
      popupEl.style.maxWidth = "260px";
      const b = document.createElement("div");
      b.textContent = `${ev.alertLevel.toUpperCase()} • ${DISASTER_META[ev.category].labelEn}`;
      b.style.cssText = `font-size:10px;font-weight:700;color:${lvlColor};`;
      const ti = document.createElement("div");
      ti.textContent = ev.title;
      ti.style.cssText = "font-size:13px;font-weight:600;margin-top:4px;";
      const m = document.createElement("div");
      m.textContent = `${ev.state ?? "India Region"} • ${ev.primarySource.sourceName}`;
      m.style.cssText = "font-size:11px;color:#94a3b8;margin-top:4px;";
      const ts = document.createElement("div");
      ts.textContent = formatIst(ev.publishedAtUtc);
      ts.style.cssText = "font-size:10px;color:#64748b;margin-top:2px;";
      const ln = document.createElement("a");
      ln.href = `/events/${encodeURIComponent(ev.id)}`;
      ln.textContent = "Inspect event & safety actions →";
      ln.style.cssText = "display:inline-block;margin-top:8px;font-size:11px;color:#38bdf8;";
      popupEl.append(b, ti, m, ts, ln);

      markersRef.current.push(new maplibregl.Marker({ element: el }).setLngLat([ev.location.lng, ev.location.lat]).setPopup(new maplibregl.Popup({ offset: 14 }).setDOMContent(popupEl)).addTo(map));
    }

    if (userLocation) {
      const uel = document.createElement("div");
      uel.style.cssText = "width:14px;height:14px;border-radius:9999px;background:#10b981;border:3px solid #fff;box-shadow:0 0 14px rgba(16,185,129,0.9);";
      markersRef.current.push(new maplibregl.Marker({ element: uel }).setLngLat([userLocation.lng, userLocation.lat]).setPopup(new maplibregl.Popup({ offset: 12 }).setText("Your location")).addTo(map));
    }
  }, [events, userLocation, mapReady]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800/80 bg-[#060c18]" style={{ height }}>
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute bottom-2 right-2 flex flex-wrap gap-2 rounded-lg border border-slate-700/70 bg-[#050a14]/85 px-2.5 py-1.5 text-[10px] text-slate-300 backdrop-blur">
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-500" /> Critical</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-orange-500" /> Warning</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-yellow-400" /> Watch</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Advisory</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-sky-400" /> Info</span>
      </div>
    </div>
  );
}