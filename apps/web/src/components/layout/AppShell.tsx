"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, AlertTriangle, BarChart3, BellRing, Bookmark, BookOpen, CloudSun, Database,
  Flame, Globe2, Home, Layers, Lock, Map, Menu, Navigation, PhoneCall,
  Radar, Satellite, Shield, Users, Waves, WifiOff, X
} from "lucide-react";
import { useApp } from "../providers";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  {
    label: "Intelligence",
    items: [
      { href: "/dashboard", key: "navDashboard", fallback: "Dashboard", icon: Home },
      { href: "/map", key: "navMap", fallback: "Live Map", icon: Map },
      { href: "/warnings", key: "navWarnings", fallback: "Warnings", icon: AlertTriangle },
      { href: "/nearby", key: "navNearby", fallback: "Nearby Hazards", icon: Navigation },
      { href: "/satellite", key: "navSatellite", fallback: "Satellite", icon: Satellite },
      { href: "/weather", key: "navWeather", fallback: "Weather & AQI", icon: CloudSun }
    ]
  },
  {
    label: "Hazard Monitors",
    items: [
      { href: "/earthquakes", key: "", fallback: "Earthquakes", icon: Activity },
      { href: "/floods", key: "", fallback: "Floods", icon: Waves },
      { href: "/cyclones", key: "", fallback: "Cyclones", icon: Radar },
      { href: "/forest-fires", key: "", fallback: "Forest Fires", icon: Flame },
      { href: "/analytics", key: "navAnalytics", fallback: "Analytics", icon: BarChart3 }
    ]
  },
  {
    label: "Safety & Response",
    items: [
      { href: "/emergency", key: "navEmergency", fallback: "Emergency (112)", icon: PhoneCall },
      { href: "/family", key: "navFamily", fallback: "Family Safety", icon: Users },
      { href: "/guides", key: "navGuides", fallback: "Preparedness", icon: BookOpen },
      { href: "/locations", key: "navLocations", fallback: "Saved Places", icon: Bookmark },
      { href: "/settings/notifications", key: "", fallback: "Alert Settings", icon: BellRing }
    ]
  },
  {
    label: "Transparency & Ops",
    items: [
      { href: "/sources", key: "navSources", fallback: "Sources & Coverage", icon: Database },
      { href: "/status", key: "navStatus", fallback: "System Status", icon: Layers },
      { href: "/admin", key: "navAdmin", fallback: "Admin Centre", icon: Lock }
    ]
  }
];

export function AppShell({ children, title, subtitle }: { children: React.ReactNode; title?: string; subtitle?: string }) {
  const pathname = usePathname();
  const { locale, setLocale, t, triggerTestAlarm, isOffline } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2.5 border-b border-slate-800/80 px-4 py-4">
        <img src="/icons/logo.svg" alt="Sentinel Bharat" className="h-9 w-9 shrink-0" />
        <div className="min-w-0">
          <div className="truncate text-sm font-bold text-white">{t.brand}</div>
          <div className="truncate text-[10px] font-semibold uppercase tracking-widest text-cyan-400">Disaster Intel</div>
        </div>
      </Link>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((g) => (
          <div key={g.label}>
            <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">{g.label}</div>
            <div className="space-y-0.5">
              {g.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                const text = item.key ? (t as Record<string, string>)[item.key] ?? item.fallback : item.fallback;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition",
                      active ? "border border-cyan-500/30 bg-cyan-500/10 text-cyan-300" : "border border-transparent text-slate-300 hover:bg-slate-800/60 hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{text}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-slate-800/80 p-3 text-[11px] text-slate-400">
        <a href="tel:112" className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/40 bg-red-600/20 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-600/30">
          <PhoneCall className="h-3.5 w-3.5" /> {t.dial112}
        </a>
        <p className="text-[10px] leading-snug text-slate-500">Independent platform • Not official govt. warning service.</p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#050a14] text-slate-100">
      <aside className="hidden w-60 shrink-0 border-r border-slate-800/80 bg-[#070e1d] lg:sticky lg:top-0 lg:block lg:h-screen">{sidebar}</aside>
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 h-full w-64 border-r border-slate-800 bg-[#070e1d]">
            <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close menu" className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400"><X className="h-4 w-4" /></button>
            {sidebar}
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-800/80 bg-[#070e1d]/90 px-4 py-3 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Open menu" className="rounded-lg border border-slate-700 p-2 text-slate-300 lg:hidden"><Menu className="h-4 w-4" /></button>
            <div className="min-w-0">
              {title && <h1 className="truncate text-base font-bold text-white sm:text-lg">{title}</h1>}
              {subtitle && <p className="hidden truncate text-xs text-slate-400 sm:block">{subtitle}</p>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {isOffline && <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-300"><WifiOff className="h-3 w-3" /> Offline</span>}
            <button type="button" onClick={() => setLocale(locale === "en" ? "hi" : "en")} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/50">
              <Globe2 className="h-3.5 w-3.5 text-cyan-400" />{locale === "en" ? "हिन्दी" : "EN"}
            </button>
            <button type="button" onClick={() => void triggerTestAlarm("earthquake", "critical")} className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20">
              <BellRing className="h-3.5 w-3.5" /><span className="hidden sm:inline">{t.testAlarm}</span>
            </button>
            <Link href="/profile" aria-label="Profile" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/70 text-slate-300 hover:text-white"><Shield className="h-4 w-4" /></Link>
          </div>
        </header>
        <div className="border-b border-amber-500/15 bg-amber-500/[0.06] px-4 py-1.5 text-[11px] text-amber-200/90">{t.unofficialDisclaimer}</div>
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">{children}</main>
        <footer className="border-t border-slate-800/80 px-6 py-4 text-xs text-slate-500">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} Sentinel Bharat • MIT Open-Source</span>
            <div className="flex flex-wrap gap-4">
              <Link href="/sources" className="hover:text-cyan-400">Sources</Link>
              <Link href="/privacy" className="hover:text-cyan-400">Privacy</Link>
              <Link href="/terms" className="hover:text-cyan-400">Terms</Link>
              <Link href="/status" className="hover:text-cyan-400">Status</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}