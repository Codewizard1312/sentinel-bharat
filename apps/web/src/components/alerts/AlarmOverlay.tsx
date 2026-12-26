"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, BellRing, CheckCircle2, PhoneCall, ShieldAlert, Volume2, VolumeX } from "lucide-react";
import { formatIst, type AlertLevel, type DisasterCategory } from "@sentinel/shared";

export interface ActiveAlarm {
  id: string;
  isSynthetic: boolean;
  category: DisasterCategory;
  level: AlertLevel;
  title: string;
  message: string;
  safetyActions: string[];
  issuedAtUtc: string;
  expiresAtUtc?: string;
  source: string;
}

export function AlarmOverlay({ alarm, onAcknowledge }: { alarm: ActiveAlarm; onAcknowledge: () => void }) {
  const [muted, setMuted] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if ("vibrate" in navigator) navigator.vibrate([300, 150, 300, 150, 500]);
    const playTone = () => {
      if (muted) return;
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") void ctx.resume();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.setValueAtTime(660, ctx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.46);
      } catch { /* respect browser autoplay */ }
    };
    playTone();
    intervalRef.current = setInterval(playTone, 2400);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (audioCtxRef.current) void audioCtxRef.current.close().catch(() => undefined);
    };
  }, [muted]);

  return (
    <div role="alertdialog" aria-modal="true" aria-labelledby="alarm-title" className="fixed inset-0 z-[100] flex items-center justify-center bg-red-950/90 p-4 backdrop-blur-md">
      <div className="w-full max-w-xl rounded-2xl border-2 border-red-500 bg-[#0b1222] p-6 shadow-2xl shadow-red-900/50">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/20 text-red-400">
              {alarm.isSynthetic ? <BellRing className="h-6 w-6" /> : <ShieldAlert className="h-6 w-6" />}
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-red-500/40 bg-red-500/15 px-2.5 py-0.5 text-xs font-semibold uppercase text-red-300">
                <AlertTriangle className="h-3 w-3" /> {alarm.isSynthetic ? "TEST DRILL ONLY — DEVICE LOCAL" : `${alarm.level} ALERT`}
              </span>
              <h2 id="alarm-title" className="mt-1 text-xl font-bold text-white">{alarm.title}</h2>
            </div>
          </div>
          <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Unmute" : "Mute"} className="rounded-lg border border-slate-700 bg-slate-800/80 p-2 text-slate-300 hover:text-white">
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
        <p className="text-sm leading-relaxed text-slate-200">{alarm.message}</p>
        <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-300 sm:grid-cols-2">
          <div><span className="text-slate-500">Source:</span> <span className="font-medium text-cyan-300">{alarm.source}</span></div>
          <div><span className="text-slate-500">Issued:</span> {formatIst(alarm.issuedAtUtc, true)}</div>
        </div>
        <div className="mt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400">Recommended Safety Actions</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-200">
            {alarm.safetyActions.map((act, i) => (
              <li key={i} className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" /><span>{act}</span></li>
            ))}
          </ul>
        </div>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={onAcknowledge} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500">
            <CheckCircle2 className="h-4 w-4" /> Acknowledge & Silence
          </button>
          <a href="tel:112" className="flex items-center justify-center gap-2 rounded-xl border border-red-500/50 bg-red-600/20 px-4 py-3 text-sm font-semibold text-red-200 hover:bg-red-600/30">
            <PhoneCall className="h-4 w-4" /> Open Dialler: 112
          </a>
        </div>
      </div>
    </div>
  );
}