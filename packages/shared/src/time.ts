export const IST_TIMEZONE = "Asia/Kolkata";

export function nowUtcIso(): string {
  return new Date().toISOString();
}

export function formatIst(isoUtc: string | undefined | null, includeSeconds = false): string {
  if (!isoUtc) return "Unknown";
  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: IST_TIMEZONE,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: includeSeconds ? "2-digit" : undefined,
      hour12: true
    }).format(date) + " IST"
  );
}

export function formatRelativeTime(isoUtc: string | undefined | null, nowMs = Date.now()): string {
  if (!isoUtc) return "unknown";
  const ts = new Date(isoUtc).getTime();
  if (Number.isNaN(ts)) return "invalid";
  const diffSec = Math.round((nowMs - ts) / 1000);
  if (diffSec < 0) {
    const absMin = Math.round(Math.abs(diffSec) / 60);
    if (absMin < 60) return `in ${absMin}m`;
    return `in ${Math.round(absMin / 60)}h`;
  }
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 48) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
}

export function isExpired(expiresAtUtc: string | undefined | null, nowMs = Date.now()): boolean {
  if (!expiresAtUtc) return false;
  const ts = new Date(expiresAtUtc).getTime();
  if (Number.isNaN(ts)) return false;
  return ts <= nowMs;
}

export function isStale(lastSuccessUtc: string | undefined | null, maxAgeMinutes: number, nowMs = Date.now()): boolean {
  if (!lastSuccessUtc) return true;
  const ts = new Date(lastSuccessUtc).getTime();
  if (Number.isNaN(ts)) return true;
  return nowMs - ts > maxAgeMinutes * 60_000;
}