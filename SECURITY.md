# Security Policy

- **SSRF Protection**: Outbound ingestion (`apps/web/src/lib/security/safe-fetch.ts`) permits HTTPS only to a strict allowlist of verified disaster data hosts, blocks localhost/IP literals, enforces timeouts, byte caps, and circuit breakers.
- **XXE & XSS Protection**: XML/RSS/CAP parser rejects `<!DOCTYPE` / `<!ENTITY` declarations and strips HTML/script tags safely. MapLibre popups use DOM text nodes (`textContent`), never unsafe HTML injection.
- **Database Isolation**: All 36 Supabase tables enable Row Level Security (RLS). Public reads never expose `is_synthetic = true` records or private user coordinates.
- **HTTP Headers**: Strict CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- **Rate Limiting**: Sliding-window per-IP limiter on public API routes.
- **Secrets**: Zero secrets committed or bundled client-side; `.env.example` contains placeholders only.