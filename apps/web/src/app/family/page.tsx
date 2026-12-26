"use client";
import React, { useState } from "react";
import { CheckCircle2, ShieldAlert, Share2, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

export default function FamilySafetyPage() {
  const [status, setStatus] = useState<"safe" | "need_help">("safe");
  const [message, setMessage] = useState("I am safe and monitoring official alerts.");
  const [sharedText, setSharedText] = useState("");

  const createCheckin = () => {
    const label = status === "safe" ? "SAFE" : "NEED ASSISTANCE";
    const text = `Sentinel Bharat Check-in [${label}]: ${message} (Time: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST)`;
    setSharedText(text);
    if (navigator.share) {
      void navigator.share({ title: "Safety Check-in", text }).catch(() => undefined);
    } else if (navigator.clipboard) {
      void navigator.clipboard.writeText(text).catch(() => undefined);
    }
  };

  return (
    <AppShell title="Family Safety Check-ins" subtitle="Consent-based status message composer (cloud family sync activates when Supabase Auth is connected)">
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="card-surface rounded-xl p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white"><Users className="h-4 w-4 text-cyan-400" /> Quick Local Check-in</div>
          <p className="mt-1 text-xs text-slate-400">Your precise location is NEVER published publicly. This tool composes a message you explicitly share via your device&apos;s share sheet or clipboard.</p>
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={() => setStatus("safe")} className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${status === "safe" ? "border-emerald-500 bg-emerald-500/20 text-emerald-200" : "border-slate-700 bg-slate-900 text-slate-400"}`}><CheckCircle2 className="h-4 w-4" /> I Am Safe</button>
            <button type="button" onClick={() => setStatus("need_help")} className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${status === "need_help" ? "border-red-500 bg-red-500/20 text-red-200" : "border-slate-700 bg-slate-900 text-slate-400"}`}><ShieldAlert className="h-4 w-4" /> Need Help</button>
          </div>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white" />
          <button type="button" onClick={createCheckin} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400"><Share2 className="h-4 w-4" /> Copy / Share Check-in Message</button>
          {sharedText && <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">Ready & copied: {sharedText}</div>}
        </div>
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-4 text-xs text-amber-200">
          Persistent private family groups (`family_groups`, `family_group_members`, `safety_checkins` with strict RLS) are implemented in <code>supabase/migrations/0003 &amp; 0005</code> and activate automatically once a dedicated Supabase project URL &amp; anon key are attached.
        </div>
      </div>
    </AppShell>
  );
}