// SSRF-safe outbound HTTP fetcher with domain allowlist, timeout, retry, circuit breaker, and ETag cache.

const ALLOWED_HOSTS = new Set([
  "sachet.ndma.gov.in",
  "earthquake.usgs.gov",
  "www.gdacs.org",
  "gdacs.org",
  "eonet.gsfc.nasa.gov",
  "firms.modaps.eosdis.nasa.gov",
  "api.open-meteo.com",
  "air-quality-api.open-meteo.com",
  "api.reliefweb.int",
  "news.google.com",
  "api.imd.gov.in",
  "catalogue.dataspace.copernicus.eu"
]);

interface CircuitState {
  failures: number;
  openUntil: number;
}

const circuits = new Map<string, CircuitState>();
const etagCache = new Map<string, { etag: string; body: string }>();

export function isAllowedExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    // Block localhost, IPs, internal domains
    if (host === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(":")) return false;
    return ALLOWED_HOSTS.has(host);
  } catch {
    return false;
  }
}

export interface SafeFetchOptions {
  sourceId: string;
  timeoutMs?: number;
  retries?: number;
  maxBytes?: number;
  headers?: Record<string, string>;
  useEtag?: boolean;
}

export interface SafeFetchResult {
  ok: boolean;
  status: number;
  body: string;
  notModified: boolean;
  latencyMs: number;
  error?: string;
}

export async function safeFetchText(url: string, opts: SafeFetchOptions): Promise<SafeFetchResult> {
  const start = Date.now();
  if (!isAllowedExternalUrl(url)) {
    return { ok: false, status: 403, body: "", notModified: false, latencyMs: 0, error: "Blocked by SSRF allowlist" };
  }

  const circuit = circuits.get(opts.sourceId);
  if (circuit && circuit.openUntil > Date.now()) {
    return {
      ok: false,
      status: 503,
      body: "",
      notModified: false,
      latencyMs: 0,
      error: `Circuit breaker open until ${new Date(circuit.openUntil).toISOString()}`
    };
  }

  const retries = opts.retries ?? 1;
  const timeoutMs = opts.timeoutMs ?? 8000;
  const maxBytes = opts.maxBytes ?? 2_500_000;

  let lastError = "Fetch failed";
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const headers: Record<string, string> = {
        "User-Agent": "SentinelBharat/1.0 (open-source disaster monitor; contact: sentinel-bharat)",
        Accept: "application/json, application/xml, text/xml, text/csv, */*;q=0.8",
        ...opts.headers
      };
      const cachedEtag = opts.useEtag ? etagCache.get(url) : undefined;
      if (cachedEtag?.etag) {
        headers["If-None-Match"] = cachedEtag.etag;
      }

      const resp = await fetch(url, {
        method: "GET",
        headers,
        signal: AbortSignal.timeout(timeoutMs),
        redirect: "follow",
        cache: "no-store"
      });

      if (resp.status === 304 && cachedEtag) {
        circuits.delete(opts.sourceId);
        return { ok: true, status: 304, body: cachedEtag.body, notModified: true, latencyMs: Date.now() - start };
      }

      if (!resp.ok) {
        lastError = `HTTP ${resp.status}`;
        if (resp.status >= 400 && resp.status < 500 && resp.status !== 429) {
          break;
        }
        await delay(250 * Math.pow(2, attempt));
        continue;
      }

      const raw = await resp.text();
      if (raw.length > maxBytes) {
        return { ok: false, status: 413, body: "", notModified: false, latencyMs: Date.now() - start, error: "Response exceeded size limit" };
      }

      const etag = resp.headers.get("etag");
      if (opts.useEtag && etag) {
        etagCache.set(url, { etag, body: raw });
      }
      circuits.delete(opts.sourceId);
      return { ok: true, status: resp.status, body: raw, notModified: false, latencyMs: Date.now() - start };
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Network error";
      if (attempt < retries) await delay(250 * Math.pow(2, attempt));
    }
  }

  const prevFailures = (circuits.get(opts.sourceId)?.failures ?? 0) + 1;
  circuits.set(opts.sourceId, {
    failures: prevFailures,
    openUntil: prevFailures >= 3 ? Date.now() + 2 * 60_000 : 0
  });

  return { ok: false, status: 0, body: "", notModified: false, latencyMs: Date.now() - start, error: lastError };
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}