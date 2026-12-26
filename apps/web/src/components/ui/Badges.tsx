"use client";

import React from "react";
import { ALERT_LEVEL_META, DISASTER_META, VERIFICATION_META, type AlertLevel, type DisasterCategory, type SourceOperationalStatus, type VerificationStatus } from "@sentinel/shared";
import { cn } from "@/lib/utils";

export function AlertLevelBadge({ level, locale = "en" }: { level: AlertLevel; locale?: string }) {
  const meta = ALERT_LEVEL_META[level];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide", meta.badgeClass)}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
      {locale === "hi" ? meta.labelHi : meta.labelEn}
    </span>
  );
}

export function VerificationBadge({ status, locale = "en" }: { status: VerificationStatus; locale?: string }) {
  const meta = VERIFICATION_META[status];
  return <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium", meta.badgeClass)}>{locale === "hi" ? meta.labelHi : meta.labelEn}</span>;
}

export function CategoryBadge({ category, locale = "en" }: { category: DisasterCategory; locale?: string }) {
  const meta = DISASTER_META[category];
  return <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium", meta.bgClass)}>{locale === "hi" ? meta.labelHi : meta.labelEn}</span>;
}

export function SourceStatusBadge({ status }: { status: SourceOperationalStatus }) {
  const styles: Record<SourceOperationalStatus, string> = {
    online: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    degraded: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    offline: "bg-red-500/15 text-red-300 border-red-500/30",
    stale: "bg-orange-500/15 text-orange-300 border-orange-500/30",
    pending_configuration: "bg-slate-500/20 text-slate-300 border-slate-500/30"
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase", styles[status])}>
      <span className={cn("h-1.5 w-1.5 rounded-full", status === "online" ? "bg-emerald-400" : status === "degraded" ? "bg-amber-400" : status === "offline" ? "bg-red-400" : "bg-slate-400")} />
      {status === "pending_configuration" ? "Pending Key" : status}
    </span>
  );
}