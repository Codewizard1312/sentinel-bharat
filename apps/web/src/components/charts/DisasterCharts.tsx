"use client";

import React from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DISASTER_META, type DisasterEvent } from "@sentinel/shared";

export function CategoryBreakdownChart({ events }: { events: DisasterEvent[] }) {
  const counts = new Map<string, number>();
  for (const ev of events) counts.set(ev.category, (counts.get(ev.category) ?? 0) + 1);
  const data = Array.from(counts.entries())
    .map(([cat, count]) => ({ category: DISASTER_META[cat as keyof typeof DISASTER_META]?.labelEn ?? cat, count, color: DISASTER_META[cat as keyof typeof DISASTER_META]?.color ?? "#38bdf8" }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
  if (!data.length) return <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-slate-700 text-xs text-slate-400">No active events to chart right now.</div>;
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
          <XAxis dataKey="category" tick={{ fill: "#94a3b8", fontSize: 10 }} angle={-18} textAnchor="end" interval={0} />
          <YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <Tooltip contentStyle={{ backgroundColor: "#0b1426", border: "1px solid rgba(56,189,248,0.3)", borderRadius: 8, fontSize: 12 }} />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>{data.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}</Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StateDistributionChart({ events }: { events: DisasterEvent[] }) {
  const counts = new Map<string, number>();
  for (const ev of events) if (ev.state) counts.set(ev.state, (counts.get(ev.state) ?? 0) + 1);
  const data = Array.from(counts.entries()).map(([state, count]) => ({ state, count })).sort((a, b) => b.count - a.count).slice(0, 8);
  if (!data.length) return <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-slate-700 text-xs text-slate-400">No state distribution available.</div>;
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 20, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
          <XAxis type="number" allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <YAxis type="category" dataKey="state" width={110} tick={{ fill: "#cbd5e1", fontSize: 11 }} />
          <Tooltip contentStyle={{ backgroundColor: "#0b1426", border: "1px solid rgba(56,189,248,0.3)", borderRadius: 8, fontSize: 12 }} />
          <Bar dataKey="count" fill="#38bdf8" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}