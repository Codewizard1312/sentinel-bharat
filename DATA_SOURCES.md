# Data Sources & Attribution

| Source | Category | Tier | Auth | Latency / Notes | License |
|---|---|---|---|---|---|
| NDMA SACHET CAP 1.2 RSS | Official India | Tier 1 | None | Near real-time CAP alerts; ETag respected | Govt. of India Public Domain |
| USGS Earthquake FDSNWS | Scientific | Tier 2 | None | 2–15 min post-event; India bbox | Public Domain (USGS) |
| GDACS (UN / EC) | Multilateral | Tier 3 | None | 5–30 min depending on hazard | UN / EC Open Data |
| NASA EONET v3 | Satellite | Tier 2 | None | Hours to 1 day (NOT instantaneous) | NASA Open Data |
| NASA FIRMS VIIRS South Asia 24h CSV | Satellite | Tier 2 | None | 30–180 min pass latency; includes stubble/industrial fires | NASA EOSDIS Open Data |
| Open-Meteo Weather & CAMS AQI | Weather | Tier 2 | None | Hourly model analysis across 12 cities | CC BY 4.0 (non-commercial) |
| India Disaster News RSS | News | Tier 4 | None | Unverified headlines; NEVER triggers critical alarm alone | Attribution links only |
| IMD Official API (`api.imd.gov.in`) | Official India | Tier 1 | Required (`IMD_API_KEY`) | Pending registration & static IP whitelisting | Official IMD Terms |
| Copernicus Sentinel-1/2 | Satellite | Tier 2 | Required (`COPERNICUS_CLIENT_ID`) | Pending OAuth credentials | Copernicus Open Access |

Map Tiles: © OpenFreeMap / © OpenStreetMap contributors.