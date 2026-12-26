# Sentinel Bharat — System Architecture

```mermaid
flowchart LR
  subgraph Sources["External Real Data Sources"]
    S1["NDMA SACHET CAP RSS"]
    S2["USGS FDSNWS Earthquakes"]
    S3["GDACS UN/EC"]
    S4["NASA EONET v3"]
    S5["NASA FIRMS VIIRS CSV"]
    S6["Open-Meteo Weather & AQI"]
    S7["India News RSS"]
  end

  subgraph Pipeline["Ingestion & Intelligence Pipeline"]
    G["SSRF Allowlist + XXE-Safe Parser + Circuit Breaker"]
    N["Normalizer + State Enrichment + ML Classifier"]
    D["Spatio-Temporal Deduplicator + Provenance Merger"]
    R["Hazard-Specific Risk Engine + Alarm Policy"]
  end

  subgraph Storage["Dual Runtime Backend"]
    C["In-Memory TTL + CDN Cache (Active on Vercel Free Tier)"]
    SB["Supabase PostgreSQL + PostGIS + RLS + Edge Functions (Ready)"]
  end

  subgraph Clients["Target Platforms"]
    W["Next.js 15 Web + PWA (MapLibre + Recharts)"]
    M["Expo React Native Mobile (iOS / Android)"]
  end

  Sources --> G --> N --> D --> R
  R --> C --> W
  R --> SB --> W
  C --> M
  SB --> M
```

## Architectural Decisions
1. **Cloud-First, Laptop-Friendly**: No Kubernetes, Kafka, Docker GPUs, or heavy local LLMs. Built cleanly for an Intel i5 laptop without a dedicated GPU and free-tier cloud deployment.
2. **Fail-Safe Dual Mode**: Because the authenticated Supabase org is at its 2-active-project free-tier limit, the web platform operates in Live Direct-Fetch mode immediately while all 36-table migrations & Edge Functions sit ready for plug-in activation.
3. **Safety Over Sensationalism**: Unverified media RSS headlines are strictly labelled `unverified_report` and blocked from independently triggering critical alarms. Synthetic test alarms are isolated to the requesting device.