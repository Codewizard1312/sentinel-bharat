Built **Sentinel Bharat** — an open-source, India-focused disaster intelligence & emergency warning platform.

Tagline: Detect Early. Alert Instantly. Protect Lives.

What I engineered:
• Multi-source ingestion pipeline: NDMA SACHET CAP 1.2 RSS, USGS Earthquakes, GDACS, NASA EONET v3, NASA FIRMS VIIRS thermal hotspots, Open-Meteo Weather/AQI & sanitized India News RSS
• Geospatial command centre with MapLibre GL JS (keyless OpenFreeMap/OSM), 20-hazard coverage matrix & hazard-specific risk scoring
• Safe 5-tier Emergency Alarm Engine (unverified news never triggers critical alarms alone; isolated device-local Test Alarm mode)
• 36-table Supabase PostgreSQL + PostGIS + RLS schema & 3 Edge Functions + Dual-mode serverless fallback
• Installable PWA (bilingual EN/HI + offline go-bag checklist) & companion Expo React Native mobile app sharing `@sentinel/shared`
• Security-first engineering: SSRF allowlist fetcher, XXE-safe XML parser, CSP/HSTS headers, rate limiting
• Reproducible Python ML evaluation (TF-IDF + LinearSVC: 0.8438 temporal accuracy / 0.8354 macro F1; 0.7857 East-India geo-holdout on validation benchmark)

Disclaimer: Independent open-source project, not an official government warning service. In emergencies in India, always dial 112.

#SoftwareEngineering #FullStack #NextJS #Geospatial #PostGIS #MachineLearning #OpenSource #DisasterTech #India