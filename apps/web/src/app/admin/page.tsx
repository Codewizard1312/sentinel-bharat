"use client";
import React from "react";
import { Lock } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

export default function AdminPage() {
  return (
    <AppShell title="Administrative Command Centre" subtitle="RBAC-protected operations console (admin role required)">
      <div className="mx-auto max-w-xl rounded-2xl border border-amber-500/30 bg-[#0b1426] p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400"><Lock className="h-6 w-6" /></div>
        <h2 className="mt-4 text-lg font-bold text-white">Restricted Administrative Area</h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          Access to ingestion job controls, dead-letter queues, user-report moderation, audit logs, and ML registry management requires an authenticated Supabase account with the <code>admin</code> role (enforced by Row Level Security and server-side Bearer verification on <code>/api/admin/overview</code>).
        </p>
        <p className="mt-3 text-[11px] text-slate-500">Original official warning records are immutable — administrative corrections always retain an append-only audit trail.</p>
      </div>
    </AppShell>
  );
}