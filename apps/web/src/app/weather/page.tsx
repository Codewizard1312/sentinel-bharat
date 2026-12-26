"use client";
import React from "react";
import { CloudSun, Droplets, Wind } from "lucide-react";
import { formatIst } from "@sentinel/shared";
import { AppShell } from "@/components/layout/AppShell";
import { useWeather } from "@/components/hooks/useDisasterData";

export default function WeatherPage() {
  const { data, isLoading, isError } = useWeather();
  const cities = data?.cities ?? [];
  return (
    <AppShell title="Weather & Air Quality Monitor" subtitle="Open-Meteo Weather & CAMS modelled AQI across 12 major Indian cities (supplementary to IMD & CPCB)">
      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-36 animate-pulse rounded-xl bg-slate-800/60" />)}</div>
      ) : isError ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">Open-Meteo weather API unavailable right now.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cities.map((c) => {
            const aqiColor = (c.usAqi ?? 0) >= 300 ? "text-red-400" : (c.usAqi ?? 0) >= 200 ? "text-orange-400" : (c.usAqi ?? 0) >= 100 ? "text-amber-300" : "text-emerald-400";
            return (
              <div key={c.city} className="card-surface rounded-xl p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">{c.city}</h3>
                    <p className="text-xs text-slate-400">{c.state}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-2xl font-bold text-cyan-300">{c.temperatureC}°C</div>
                    <div className="text-[11px] text-slate-400">{c.weatherLabel}</div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800 pt-3 text-xs text-slate-300">
                  <div className="flex items-center gap-1"><Droplets className="h-3.5 w-3.5 text-sky-400" /> {c.humidityPct}%</div>
                  <div className="flex items-center gap-1"><Wind className="h-3.5 w-3.5 text-slate-400" /> {c.windSpeedKmh} km/h</div>
                  <div className="flex items-center gap-1"><CloudSun className="h-3.5 w-3.5 text-amber-400" /> {c.precipitationMm} mm</div>
                </div>
                {c.usAqi !== undefined && (
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-900/70 px-3 py-1.5 text-xs">
                    <span className="text-slate-400">Modelled US AQI (CAMS)</span>
                    <span className={`font-mono font-bold ${aqiColor}`}>{c.usAqi} {c.pm25 !== undefined ? `• PM2.5: ${c.pm25}` : ""}</span>
                  </div>
                )}
                <div className="mt-2 text-[10px] text-slate-500">Observed: {formatIst(c.observedAtUtc)}</div>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}