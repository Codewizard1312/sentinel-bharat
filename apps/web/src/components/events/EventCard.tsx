"use client";
import React from "react";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { formatIst, formatRelativeTime, type DisasterEvent } from "@sentinel/shared";
import { AlertLevelBadge, CategoryBadge, VerificationBadge } from "../ui/Badges";

export function EventCard({ event, locale = "en" }: { event: DisasterEvent; locale?: string }) {
  return (
    <Link href={`/events/${encodeURIComponent(event.id)}`} className="card-surface group block rounded-xl p-4 transition hover:border-cyan-500/40">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <AlertLevelBadge level={event.alertLevel} locale={locale} />
          <CategoryBadge category={event.category} locale={locale} />
          <VerificationBadge status={event.verificationStatus} locale={locale} />
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
          <Clock className="h-3 w-3" /> {formatRelativeTime(event.publishedAtUtc)}
        </span>
      </div>
      <h3 className="mt-2.5 flex items-start justify-between gap-2 text-sm font-semibold text-white group-hover:text-cyan-300">
        <span>{event.title}</span>
        <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-cyan-400" />
      </h3>
      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">{event.summary}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3 w-3 text-cyan-400" /> {event.state ?? "India Region"}
        </span>
        <span className="truncate text-slate-500">
          {event.primarySource.sourceName} • {formatIst(event.publishedAtUtc)}
        </span>
      </div>
    </Link>
  );
}