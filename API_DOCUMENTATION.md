# Sentinel Bharat — API Documentation

| Method | Path | Description | Auth |
|---|---|---|---|
| `GET` | `/api/disasters` | Query active normalized events (`category`, `state`, `level`, `source`, `limit`, `includeExpired`) | Public (Rate-limited) |
| `GET` | `/api/disasters/[id]` | Single event details with multi-source provenance | Public |
| `GET` | `/api/warnings` | Active verified official/scientific warnings (excludes unverified news) | Public |
| `GET` | `/api/sources/health` | Per-source operational health, latency, error details & coverage | Public |
| `GET` | `/api/weather` | Live Open-Meteo weather & CAMS AQI for 12 Indian cities | Public |
| `GET` | `/api/risk?lat=&lng=&accuracyKm=` | Hazard-specific geospatial risk assessment (India bbox validated) | Public |
| `GET`/`POST` | `/api/ingest` | Force-refresh ingestion sweep (used by Vercel Cron) | Bearer `INGEST_CRON_SECRET` when set |
| `POST` | `/api/alerts/test` | Generate isolated local test alarm payload (`isSynthetic: true`) | Public |
| `GET` | `/api/admin/overview` | Protected administrative endpoint | Bearer `INGEST_CRON_SECRET` (401 otherwise) |