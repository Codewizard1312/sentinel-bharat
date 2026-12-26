"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getTranslations, type AlertLevel, type DisasterCategory, type SupportedLocale } from "@sentinel/shared";
import { AlarmOverlay, type ActiveAlarm } from "./alerts/AlarmOverlay";

interface AppContextValue {
  locale: SupportedLocale;
  setLocale: (l: SupportedLocale) => void;
  t: ReturnType<typeof getTranslations>["t"];
  rtl: boolean;
  triggerTestAlarm: (category?: DisasterCategory, level?: AlertLevel) => Promise<void>;
  activeAlarm: ActiveAlarm | null;
  dismissAlarm: () => void;
  isOffline: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside Providers");
  return ctx;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false } } }));
  const [locale, setLocaleState] = useState<SupportedLocale>("en");
  const [activeAlarm, setActiveAlarm] = useState<ActiveAlarm | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("sb_locale") as SupportedLocale | null;
    if (saved) setLocaleState(saved);
    const onOff = () => setIsOffline(true);
    const onOn = () => setIsOffline(false);
    setIsOffline(!navigator.onLine);
    window.addEventListener("offline", onOff);
    window.addEventListener("online", onOn);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    return () => { window.removeEventListener("offline", onOff); window.removeEventListener("online", onOn); };
  }, []);

  const setLocale = (next: SupportedLocale) => {
    setLocaleState(next);
    localStorage.setItem("sb_locale", next);
  };

  const triggerTestAlarm = async (category: DisasterCategory = "earthquake", level: AlertLevel = "critical") => {
    try {
      const resp = await fetch("/api/alerts/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, level, locale: locale === "hi" ? "hi" : "en" })
      });
      const data = await resp.json();
      if (data?.alarm) setActiveAlarm(data.alarm);
    } catch {
      setActiveAlarm({
        id: `local-test-${Date.now()}`, isSynthetic: true, category, level,
        title: locale === "hi" ? "[परीक्षण अलार्म] स्थानीय अभ्यास" : "[TEST ALARM] Local Drill",
        message: "Offline-safe local test alarm affecting ONLY this device.",
        safetyActions: ["Follow official NDMA/IMD guidance.", "Call 112 in genuine emergencies."],
        issuedAtUtc: new Date().toISOString(), source: "Local Test Engine"
      });
    }
  };

  const { t, rtl } = getTranslations(locale);
  return (
    <QueryClientProvider client={queryClient}>
      <AppContext.Provider value={{ locale, setLocale, t, rtl, triggerTestAlarm, activeAlarm, dismissAlarm: () => setActiveAlarm(null), isOffline }}>
        <div dir={rtl ? "rtl" : "ltr"} className="min-h-screen">
          {children}
          {activeAlarm && <AlarmOverlay alarm={activeAlarm} onAcknowledge={() => setActiveAlarm(null)} />}
        </div>
      </AppContext.Provider>
    </QueryClientProvider>
  );
}