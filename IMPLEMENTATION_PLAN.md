# Sentinel Bharat — Autonomous Implementation Plan

**Tagline:** Detect Early. Alert Instantly. Protect Lives.  
**Release Target:** v1.0.0  
**Status:** In Progress (Autonomous Execution)

> Disclaimer: Sentinel Bharat is an independent open-source disaster intelligence platform. It is NOT an official government warning service. For official emergencies in India, always follow NDMA/IMD/SDMA instructions and call **112**.

## Environment Discovery Summary (Phase 0)

| Service / Tool | Status | Notes |
|---|---|---|
| OS | Windows | PowerShell 5.1 (use `pnpm.cmd`/`npm.cmd`/`npx.cmd` due to PS script policy) |
| Node.js | v25.9.0 | Installed |
| pnpm | v12.31.0 | Installed |
| Python | 3.14.6 | Installed (+ `uv` 0.13.13) |
| Git | 2.55.0 | Initialized `main` branch |
| GitHub CLI (`gh`) | Authenticated | Account: `Codewizard1312` (`sentinel-bharat` repo to be created) |
| Vercel MCP | Authenticated | User: `codewizard1312`, Team: `codewizard1312s-projects` (Hobby free tier) |
| Supabase MCP | Authenticated | Org: `Codewizard1312's Org` (`wwekahlncconnvcqgzpd`). **Blocker:** At free-tier limit of 2 active projects (`attendvision-ai`, `careerpilot-ai`). Will NOT modify/pause unrelated projects. Complete migrations, RLS, Edge Functions & dual-mode app delivered. |

## Execution Phases

- [x] **Phase 0** — Environment discovery, auth verification, monorepo scaffold
- [ ] **Phase 1–2** — Product definition, 20-hazard extensible taxonomy, coverage matrix
- [ ] **Phase 3–5** — Shared package (`@sentinel/shared`): types, Zod schemas, CAP 1.2 model, India geo-reference, severity engine, deduplication, timestamp/IST utils, i18n (EN/HI complete + 11 extensible languages), emergency directory
- [ ] **Phase 4–5** — Real external data adapters (`USGS`, `NDMA SACHET CAP`, `GDACS`, `NASA EONET v3`, `NASA FIRMS South Asia CSV`, `Open-Meteo Weather & Air Quality`, `ReliefWeb India`, `IMD` pending-key adapter, `Google News/RSS` India disaster feed parser) with SSRF guard, XML safety, retries, timeouts, circuit breaker, ETag/TTL cache, staleness detection
- [ ] **Phase 6** — Lightweight Python ML/NLP pipeline (`ml/`): TF-IDF + LogisticRegression vs LinearSVC disaster classifier, location extractor, deduplication correlator, geospatial risk scorer, reproducible training & real evaluation metrics
- [ ] **Phase 7** — Supabase PostgreSQL + PostGIS migrations (all 36 tables), RLS, spatial indexes, functions, triggers, Realtime, Storage policies, reference seed data, and 3 Edge Functions (`ingest-disasters`, `evaluate-alerts`, `health-check`)
- [ ] **Phase 8–10** — Next.js App Router web platform (`apps/web`): dark navy/charcoal command-center design, public landing page, main dashboard, all 20 specialized pages (Live Map, Nearby Hazards, Official Warnings, Event Details, Satellite, Weather, Earthquakes, Floods, Cyclones, Forest Fires, Historical Analytics, Emergency Resources, Family Safety, Preparedness Guides, Notification Settings, Saved Locations, Profile, Source Transparency, System Status, Admin Command Centre), MapLibre GL JS (OpenFreeMap dark vector style + OSM attribution), Recharts analytics, Emergency Alarm Engine (5 severity levels, Web Audio + vibration + acknowledge + test alarm mode)
- [ ] **Phase 11** — PWA (`manifest.json`, service worker, offline shell, icons) + Expo React Native mobile app (`apps/mobile`) sharing `@sentinel/shared`
- [ ] **Phase 12–15** — Emergency assistance (112, state helplines, consent-based sharing), EN/HI multilingual switching, RBAC Admin Command Centre, security headers, CSP, rate limiting, SSRF guard, privacy/terms/attribution pages
- [ ] **Phase 16–18** — Automated tests (Vitest unit & disaster scenarios, Python ML tests, security tests), TypeScript strict typecheck, ESLint, production build, autonomous bug-fixing loop
- [ ] **Phase 19** — GitHub repository creation (`Codewizard1312/sentinel-bharat`), CI/CD workflows, Dependabot, issue templates, commit & push
- [ ] **Phase 20** — Supabase deployment status (migrations & Edge Functions verified; cloud activation blocked by free-tier 2-active-project limit unless user pauses an unrelated project or upgrades)
- [ ] **Phase 21–23** — Vercel project creation & production deployment, post-deployment verification & screenshots
- [ ] **Phase 24–26** — Portfolio assets (`assets/sentinel-bharat-linkedin.png` 1200×627, logo, banner, icons, architecture diagram), complete documentation suite, final release gates & delivery report