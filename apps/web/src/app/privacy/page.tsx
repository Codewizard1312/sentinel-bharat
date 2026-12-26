import React from "react";
import { AppShell } from "@/components/layout/AppShell";

export default function PrivacyPage() {
  return (
    <AppShell title="Privacy Policy" subtitle="Location data minimisation, consent & Indian privacy alignment principles">
      <div className="card-surface mx-auto max-w-3xl space-y-4 rounded-xl p-6 text-sm leading-relaxed text-slate-300">
        <p><strong>Sentinel Bharat</strong> follows strict data-minimisation principles. We do not sell user data, display ads, or publish any user&apos;s precise location publicly.</p>
        <p><strong>Location Access:</strong> GPS coordinates requested on the Nearby Hazards screen are used strictly to compute distance and risk scores for your request and are not logged persistently unless you explicitly save them.</p>
        <p><strong>Local Mode vs Supabase Mode:</strong> In direct-fetch mode, preferences and saved locations remain strictly in your browser&apos;s <code>localStorage</code>. When Supabase Auth is enabled, Row Level Security isolates all private records to your authenticated user ID.</p>
        <p className="text-xs text-slate-500">Note: This policy reflects good engineering practice aligned with the spirit of India&apos;s DPDP framework; no independent legal compliance certification is claimed.</p>
      </div>
    </AppShell>
  );
}