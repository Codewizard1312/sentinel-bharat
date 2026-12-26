"use client";
import React from "react";
import { SUPPORTED_LANGUAGES } from "@sentinel/shared";
import { AppShell } from "@/components/layout/AppShell";
import { useApp } from "@/components/providers";

export default function ProfilePage() {
  const { locale, setLocale } = useApp();
  return (
    <AppShell title="User Profile & Language Preferences" subtitle="Manage language, privacy & local data controls">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="card-surface rounded-xl p-5">
          <h2 className="text-sm font-bold text-white">Interface Language</h2>
          <p className="mt-1 text-xs text-slate-400">English & Hindi are complete. Additional Indian languages are architected and fall back safely to English until reviewed.</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SUPPORTED_LANGUAGES.map((l) => (
              <button key={l.code} type="button" onClick={() => setLocale(l.code)} className={`rounded-lg border px-3 py-2 text-left text-xs ${locale === l.code ? "border-cyan-500 bg-cyan-500/15 text-cyan-200" : "border-slate-700 bg-slate-900 text-slate-300"}`}>
                <div className="font-semibold">{l.nativeName}</div>
                <div className="text-[10px] text-slate-500">{l.name} {l.complete ? "• Complete" : "• Fallback"}</div>
              </button>
            ))}
          </div>
        </div>
        <div className="card-surface rounded-xl p-5 text-xs text-slate-400">
          <h2 className="text-sm font-bold text-white">Local Privacy & Data Controls</h2>
          <p className="mt-1">Saved locations, checklists, and language settings remain on your device unless you sign into Supabase Auth.</p>
          <button type="button" onClick={() => { localStorage.clear(); window.location.reload(); }} className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 font-semibold text-red-300 hover:bg-red-500/20">Clear Local Device Data</button>
        </div>
      </div>
    </AppShell>
  );
}