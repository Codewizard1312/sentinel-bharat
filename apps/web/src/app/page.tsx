"use client";
import React from "react";
import Link from "next/link";
import { Activity, AlertTriangle, ArrowRight, BellRing, Database, Globe2, PhoneCall, Satellite, ShieldCheck, Smartphone } from "lucide-react";
import { useDisasters } from "@/components/hooks/useDisasterData";
import { LazyIndiaMap } from "@/components/map/LazyMap";
import { useApp } from "@/components/providers";

export default function LandingPage() {
  const { data } = useDisasters();
  const { locale, setLocale, t, triggerTestAlarm } = useApp();
  const stats = data?.stats;

  return (
    <div className="min-h-screen bg-[#050a14] text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#060c18]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/icons/logo.svg" alt="Sentinel Bharat" className="h-9 w-9" />
            <div>
              <div className="text-sm font-bold text-white">{t.brand}</div>
              <div className="text-[10px] font-semibold uppercase tracking-widest text-cyan-400">Disaster Intelligence</div>
            </div>
          </Link>
          <nav className="hidden items-center gap-6 text-xs font-medium text-slate-300 md:flex">
            <Link href="/dashboard" className="hover:text-cyan-300">Dashboard</Link>
            <Link href="/map" className="hover:text-cyan-300">Live Map</Link>
            <Link href="/sources" className="hover:text-cyan-300">Sources</Link>
            <Link href="/emergency" className="hover:text-cyan-300">Emergency (112)</Link>
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setLocale(locale === "en" ? "hi" : "en")} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1.5 text-xs text-slate-200 hover:border-cyan-500/50">
              <Globe2 className="h-3.5 w-3.5 text-cyan-400" /> {locale === "en" ? "हिन्दी" : "EN"}
            </button>
            <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400">
              Open Command Centre <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <div className="border-b border-amber-500/20 bg-amber-500/[0.07] px-4 py-1.5 text-center text-[11px] text-amber-200">{t.unofficialDisclaimer}</div>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-500/35 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> Live Multi-Source Ingestion Active
          </div>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Sentinel <span className="text-cyan-400">Bharat</span>
          </h1>
          <p className="mt-3 text-lg font-semibold text-amber-400">{t.tagline}</p>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            An India-focused, open-source disaster intelligence platform combining official NDMA SACHET CAP alerts,
            USGS seismic observations, GDACS warnings, NASA FIRMS satellite fire detections, Open-Meteo weather/AQI,
            geospatial risk scoring, and an emergency alarm engine.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500">
              <AlertTriangle className="h-4 w-4" /> Launch Live Dashboard
            </Link>
            <button type="button" onClick={() => void triggerTestAlarm("earthquake", "critical")} className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 py-3 text-sm font-semibold text-amber-300 transition hover:bg-amber-500/20">
              <BellRing className="h-4 w-4" /> Try Test Alarm
            </button>
            <a href="tel:112" className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-5 py-3 text-sm font-semibold text-slate-200 hover:border-slate-500">
              <PhoneCall className="h-4 w-4 text-emerald-400" /> 112 Directory
            </a>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Active Events", value: stats ? String(stats.activeEvents) : "—" },
              { label: "Official CAP", value: stats ? String(stats.officialWarnings) : "—" },
              { label: "Sources Online", value: stats ? `${stats.sourcesOnline}/${stats.sourcesTotal}` : "—" },
              { label: "Hazard Types", value: "20" }
            ].map((k) => (
              <div key={k.label} className="card-surface rounded-xl p-3">
                <div className="font-mono text-xl font-bold text-white">{k.value}</div>
                <div className="text-[11px] text-slate-400">{k.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="card-surface rounded-2xl p-3">
            <div className="mb-2 flex items-center justify-between px-1 text-xs">
              <span className="font-semibold text-cyan-300">Live India Geospatial Radar</span>
              <span className="text-slate-400">OpenFreeMap / OSM Attribution</span>
            </div>
            <LazyIndiaMap events={data?.events ?? []} height="420px" />
          </div>
        </div>
      </section>

      <section className="border-t border-slate-800/80 bg-[#070e1d]/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-white">Engineered for Reliability, Transparency & Speed</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">Zero fabricated alerts. Full source provenance, latency disclosure, and fail-safe degradation on free-tier infrastructure.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { icon: Database, title: "Multi-Source CAP Pipeline", desc: "NDMA SACHET CAP 1.2 RSS, USGS FDSNWS, GDACS, NASA EONET, NASA FIRMS VIIRS CSV, Open-Meteo & sanitized News RSS with deduplication and circuit breakers." },
              { icon: Satellite, title: "Honest Satellite Latency", desc: "NASA FIRMS thermal hotspots explicitly show delayed satellite pass timing (30–180 min) and distinguish agricultural fires from confirmed emergencies." },
              { icon: ShieldCheck, title: "Safe Emergency Alarming", desc: "Five severity tiers. Unverified news reports NEVER independently trigger critical alarms. Synthetic test drills are isolated strictly to your device." },
              { icon: Activity, title: "Hazard-Specific Risk Engine", desc: "Geospatial scoring applies different radii and decay windows for earthquakes, cyclones, floods, tsunamis, and wildfires." },
              { icon: Smartphone, title: "Installable PWA + Expo Mobile", desc: "Install directly from your browser with offline preparedness guides, or run the companion React Native Expo app sharing `@sentinel/shared`." },
              { icon: Globe2, title: "Bilingual EN / HI + Extensible", desc: "Full English and Hindi interface with RTL-ready translation architecture for 11 additional Indian languages." }
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card-surface rounded-xl p-5">
                  <Icon className="h-6 w-6 text-cyan-400" />
                  <h3 className="mt-3 text-sm font-semibold text-white">{f.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800/80 px-4 py-8 text-center text-xs text-slate-500">
        <p>Sentinel Bharat is an independent open-source project (MIT License). Not affiliated with NDMA, IMD, or any government body.</p>
        <div className="mt-3 flex justify-center gap-5">
          <Link href="/sources" className="hover:text-cyan-400">Data Attribution</Link>
          <Link href="/privacy" className="hover:text-cyan-400">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-cyan-400">Terms of Use</Link>
          <Link href="/status" className="hover:text-cyan-400">System Status</Link>
        </div>
      </footer>
    </div>
  );
}