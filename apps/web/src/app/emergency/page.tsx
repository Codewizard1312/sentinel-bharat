"use client";
import React, { useState } from "react";
import { PhoneCall, Search } from "lucide-react";
import { VERIFIED_EMERGENCY_CONTACTS } from "@sentinel/shared";
import { AppShell } from "@/components/layout/AppShell";

export default function EmergencyPage() {
  const [query, setQuery] = useState("");
  const filtered = VERIFIED_EMERGENCY_CONTACTS.filter((c) =>
    `${c.name} ${c.number} ${c.state ?? ""} ${c.category}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AppShell title="Emergency Assistance Directory" subtitle="Verified Indian national & SDMA helplines — buttons open your phone dialler (never auto-dial)">
      <div className="space-y-5">
        <div className="rounded-xl border border-red-500/40 bg-red-950/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-red-300">India Pan-India Emergency</div>
              <div className="mt-1 text-3xl font-extrabold text-white">112 — ERSS</div>
              <p className="mt-1 text-xs text-red-100/80">Clicking Dial opens your device&apos;s native phone dialler. Sentinel Bharat does NOT dispatch rescue personnel directly.</p>
            </div>
            <a href="tel:112" className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white hover:bg-red-500"><PhoneCall className="h-4 w-4" /> Open Dialler: 112</a>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by state, agency, or number (e.g., Odisha, 1070, Coast Guard)…" className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500" />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((c) => (
            <div key={c.id} className="card-surface flex items-center justify-between gap-3 rounded-xl p-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-lg font-bold text-cyan-300">{c.number}</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase text-slate-400">{c.state ?? c.scope}</span>
                </div>
                <h3 className="mt-1 text-sm font-semibold text-white">{c.name}</h3>
                <p className="mt-0.5 text-xs text-slate-400">{c.description}</p>
                <p className="mt-1 text-[10px] text-slate-500">Source: {c.verifiedSource}</p>
              </div>
              <a href={`tel:${c.number}`} className="shrink-0 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25">Dial</a>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}