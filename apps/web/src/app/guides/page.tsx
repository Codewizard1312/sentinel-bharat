"use client";
import React, { useEffect, useState } from "react";
import { CheckSquare, Square } from "lucide-react";
import { DISASTER_LIST, EMERGENCY_CHECKLIST } from "@sentinel/shared";
import { AppShell } from "@/components/layout/AppShell";
import { useApp } from "@/components/providers";

export default function GuidesPage() {
  const { locale } = useApp();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try { setChecked(JSON.parse(localStorage.getItem("sb_gobag") ?? "{}")); } catch { /* ignore */ }
  }, []);
  const toggle = (id: string) => {
    const next = { ...checked, [id]: !checked[id] };
    setChecked(next);
    localStorage.setItem("sb_gobag", JSON.stringify(next));
  };

  return (
    <AppShell title="Preparedness Guides & Go-Bag Checklist" subtitle="Cached offline via PWA Service Worker — bilingual English & Hindi">
      <div className="space-y-6">
        <div className="card-surface rounded-xl p-5">
          <h2 className="text-base font-bold text-white">{locale === "hi" ? "आपातकालीन गो-बैग सूची" : "Emergency Go-Bag Checklist"}</h2>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {EMERGENCY_CHECKLIST.map((item) => (
              <button key={item.id} type="button" onClick={() => toggle(item.id)} className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-left text-xs text-slate-200 hover:border-cyan-500/30">
                {checked[item.id] ? <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> : <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />}
                <span className={checked[item.id] ? "line-through text-slate-500" : ""}>{locale === "hi" ? item.labelHi : item.labelEn}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {DISASTER_LIST.slice(0, 12).map((d) => (
            <div key={d.id} className="card-surface rounded-xl p-4">
              <h3 className="text-sm font-bold text-white" style={{ color: d.color }}>{locale === "hi" ? d.labelHi : d.labelEn}</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                {(locale === "hi" ? d.safetyActionsHi : d.safetyActionsEn).map((a, i) => (
                  <li key={i} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" /><span>{a}</span></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}