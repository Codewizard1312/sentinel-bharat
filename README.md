<p align="center">
  <img src="assets/sentinel-bharat-banner.png" alt="Sentinel Bharat Banner" width="100%" />
</p>

# Sentinel Bharat

**Detect Early. Alert Instantly. Protect Lives.**

Sentinel Bharat is an independent, open-source, India-focused disaster monitoring, geospatial intelligence, and emergency warning platform.

> **Important Disclaimer:** Sentinel Bharat is **NOT** an official government warning service. It is not affiliated with NDMA, IMD, CWC, INCOIS, NCS, or any State Disaster Management Authority. During any emergency in India, always follow official government instructions and dial **112**.

## Key Capabilities

- **Multi-Source Real Data Pipeline**: NDMA SACHET CAP 1.2 RSS, USGS Earthquake FDSNWS GeoJSON, GDACS (UN/EC), NASA EONET v3, NASA FIRMS VIIRS South Asia 24h CSV (delayed satellite pass), Open-Meteo Weather & CAMS Air Quality, and sanitized India Disaster News RSS.
- **20-Hazard Extensible Taxonomy & Honest Coverage Matrix**: Explicitly documents actual source status, update intervals, satellite pass latency, and known limitations.
- **Geospatial Intelligence**: Interactive MapLibre GL JS India map powered by keyless OpenFreeMap dark vector tiles (`OpenStreetMap` attribution) with severity-coded markers, event detail links, and user location overlay.
- **Hazard-Specific Risk Engine**: Evaluates distance, official/scientific severity, recency decay, and source reliability using per-hazard radii (never a single universal threshold).
- **Safe Emergency Alarm Engine**: 5 internal severity levels (`informational`, `advisory`, `watch`, `warning`, `critical`). Unverified news reports NEVER independently trigger critical alarms. Includes an isolated device-local **Test Alarm** drill.
- **Full 36-Table Supabase PostgreSQL + PostGIS Schema**: Version-controlled SQL migrations, Row Level Security (RLS), spatial indexes, Realtime publications, retention cleanup, and 3 Deno Edge Functions.
- **Dual Runtime Architecture**: Runs live out-of-the-box in **Live Direct-Fetch Mode** on Vercel Hobby free tier, and upgrades automatically to **Supabase Persistent Mode** once a dedicated Supabase project URL & keys are attached.
- **Installable PWA + Companion Expo Mobile App**: Service worker with offline preparedness guides (English & Hindi complete; 11 more Indian languages architected with RTL support for Urdu) plus a shared-type React Native Expo app (`apps/mobile`).
- **Security Hardening**: SSRF allowlist fetcher, XXE-safe XML/RSS parser, sliding-window rate limiter, strict CSP & HSTS headers, RBAC-protected `/admin` & `/api/admin/overview`, zero secrets in frontend bundles.
- **Reproducible Lightweight ML Pipeline (`ml/`)**: TF-IDF + LogisticRegression vs LinearSVC evaluated with temporal (2025–2026) and geographic (East India) holdout splits.

## Monorepo Structure

```
sentinel-bharat/
├── packages/shared/       # TypeScript types, Zod schemas, 20-hazard rules, India geo, dedup, i18n, Vitest
├── apps/web/              # Next.js 15 App Router web platform & API routes (Vercel)
├── apps/mobile/           # React Native Expo mobile app sharing @sentinel/shared
├── supabase/              # 6 SQL migrations (36 tables + PostGIS + RLS) & 3 Edge Functions
├── ml/                    # Python scikit-learn classifier, location extractor & real eval artifacts
├── assets/                # LinkedIn thumbnail (1200x627), GitHub banner, app icons
└── .github/               # CI/CD workflows, scheduled source health check, Dependabot
```

## Quick Start

```bash
# Install shared + web dependencies
pnpm --config.manage-package-manager-versions=false install --filter @sentinel/shared --filter @sentinel/web

# Run unit & security tests
pnpm --filter @sentinel/shared test
pnpm --filter @sentinel/web test

# Run Python ML benchmark
python ml/train_classifier.py

# Start local dev server
pnpm --filter @sentinel/web dev
```

Copy `.env.example` to `apps/web/.env.local` if connecting Supabase or optional API keys (`IMD_API_KEY`, `COPERNICUS_CLIENT_ID`).

## License

Original source code is licensed under the **MIT License**. External disaster feeds and map tiles retain their respective public/open-data licenses and attributions (see `DATA_SOURCES.md`).