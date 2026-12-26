"use client";
import React, { useEffect, useState } from "react";
import { Bookmark, MapPin, Plus, Trash2 } from "lucide-react";
import { INDIA_STATES, savedLocationInputSchema, type SavedLocation } from "@sentinel/shared";
import { AppShell } from "@/components/layout/AppShell";

export default function SavedLocationsPage() {
  const [items, setItems] = useState<SavedLocation[]>([]);
  const [label, setLabel] = useState("");
  const [stateName, setStateName] = useState("Delhi");
  const [error, setError] = useState("");

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem("sb_saved_locations") ?? "[]")); } catch { /* ignore */ }
  }, []);

  const persist = (next: SavedLocation[]) => {
    setItems(next);
    localStorage.setItem("sb_saved_locations", JSON.stringify(next));
  };

  const addLocation = () => {
    const st = INDIA_STATES.find((s) => s.name === stateName) ?? INDIA_STATES[0]!;
    const check = savedLocationInputSchema.safeParse({ label: label.trim(), lat: st.lat, lng: st.lng, state: st.name, radiusKm: 100 });
    if (!check.success) { setError("Enter a valid label (1–80 chars)."); return; }
    setError("");
    const rec: SavedLocation = { id: `loc-${Date.now()}`, label: check.data.label, kind: "home", lat: st.lat, lng: st.lng, state: st.name, radiusKm: 100, notifyMinLevel: "watch", createdAtUtc: new Date().toISOString() };
    persist([rec, ...items]);
    setLabel("");
  };

  return (
    <AppShell title="Saved Locations" subtitle="Private device-local saved zones (syncs securely via Supabase RLS when Auth is enabled)">
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="card-surface rounded-xl p-4">
          <div className="flex flex-wrap gap-2">
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label (e.g., Home, College, Parents)" className="min-w-[180px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white" />
            <select value={stateName} onChange={(e) => setStateName(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white">
              {INDIA_STATES.map((s) => <option key={s.code} value={s.name}>{s.name}</option>)}
            </select>
            <button type="button" onClick={addLocation} className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"><Plus className="h-3.5 w-3.5" /> Save</button>
          </div>
          {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
        </div>
        {items.length === 0 ? (
          <div className="card-surface rounded-xl p-8 text-center text-xs text-slate-400"><Bookmark className="mx-auto mb-2 h-6 w-6 text-slate-600" /> No saved locations yet. Stored privately on this device.</div>
        ) : (
          <div className="space-y-2">
            {items.map((loc) => (
              <div key={loc.id} className="card-surface flex items-center justify-between rounded-xl p-4">
                <div>
                  <div className="font-semibold text-white">{loc.label}</div>
                  <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-400"><MapPin className="h-3 w-3 text-cyan-400" /> {loc.state} • Radius {loc.radiusKm} km</div>
                </div>
                <button type="button" onClick={() => persist(items.filter((i) => i.id !== loc.id))} aria-label="Remove location" className="rounded-lg p-2 text-slate-400 hover:bg-red-500/15 hover:text-red-300"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}