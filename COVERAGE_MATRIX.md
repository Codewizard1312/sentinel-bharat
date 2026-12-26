# 20-Hazard Coverage Matrix

The live interactive coverage matrix is rendered directly on `/sources` from `packages/shared/src/disasters.ts` (`COVERAGE_MATRIX`). Highlights:
- **Live Integrated:** Earthquakes (USGS/GDACS/SACHET), Cyclones (GDACS/SACHET/EONET), Extreme Rainfall, Heatwave, Cold Wave, Severe Thunderstorm, Severe Air Pollution (Open-Meteo/CAMS supplementary)
- **Satellite Delayed (30–180 min pass latency):** Forest Fire thermal anomalies (NASA FIRMS VIIRS South Asia 24h CSV + NASA EONET)
- **Partial / Alert-Driven (CAP-dependent):** Floods, Flash Floods, Tsunamis, Landslides, Cloudbursts, Lightning, Avalanches, Dam Emergencies, Industrial Accidents, Coastal Inundation, Other Official Emergencies
- **Weather Proxy:** Urban Flooding (drainage sensors not publicly open)