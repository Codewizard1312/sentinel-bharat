"use client";
import React, { useState } from "react";
import { BellRing, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useApp } from "@/components/providers";

export default function NotificationSettingsPage() {
  const { triggerTestAlarm } = useApp();
  const [perm, setPerm] = useState<string>(typeof window !== "undefined" && "Notification" in window ? Notification.permission : "default");

  const requestPerm = async () => {
    if (!("Notification" in window)) { setPerm("unsupported"); return; }
    const res = await Notification.requestPermission();
    setPerm(res);
  };

  return (
    <AppShell title="Notification & Alarm Settings" subtitle="Browser Web Push permissions, quiet hours & isolated test alarm drill">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="card-surface rounded-xl p-5">
          <h2 className="text-sm font-bold text-white">Browser Notification Permission</h2>
          <p className="mt-1 text-xs text-slate-400">Current status: <span className="font-mono font-semibold text-cyan-300">{perm}</span></p>
          <button type="button" onClick={() => void requestPerm()} className="mt-3 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400">Request Browser Permission</button>
          <p className="mt-3 text-[11px] text-amber-300/90">Important: Web apps cannot bypass OS Silent Mode, Do Not Disturb, or browser autoplay restrictions. Push delivery acceptance does not guarantee the user heard an alert.</p>
        </div>
        <div className="card-surface rounded-xl p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white"><ShieldAlert className="h-4 w-4 text-amber-400" /> Isolated Test Alarm</h2>
          <p className="mt-1 text-xs text-slate-400">Triggers sound, vibration (if supported), and the emergency acknowledgement screen ONLY on this device.</p>
          <button type="button" onClick={() => void triggerTestAlarm("cyclone", "critical")} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"><BellRing className="h-4 w-4" /> Trigger Test Cyclone Drill</button>
        </div>
      </div>
    </AppShell>
  );
}