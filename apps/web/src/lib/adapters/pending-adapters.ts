import { nowUtcIso, type SourceHealth } from "@sentinel/shared";

export function getPendingSourceStatuses(): SourceHealth[] {
  const checkedAt = nowUtcIso();
  const hasImd = Boolean(process.env.IMD_API_KEY);
  const hasCopernicus = Boolean(process.env.COPERNICUS_CLIENT_ID && process.env.COPERNICUS_CLIENT_SECRET);

  return [
    {
      sourceId: "imd_official_api",
      sourceName: "IMD Official API (api.imd.gov.in)",
      category: "official_india",
      status: hasImd ? "online" : "pending_configuration",
      reliabilityTier: "tier_1_official",
      endpointUrl: "https://api.imd.gov.in/public/index.php",
      requiresAuth: true,
      configured: hasImd,
      lastCheckedUtc: checkedAt,
      eventCount: 0,
      errorMessage: hasImd ? undefined : "Requires IMD API registration, JWT token, and static IP binding (IMD_API_KEY).",
      pollIntervalMinutes: 15,
      dataLatencyNote: "Official district warnings & cyclone tracks",
      coverageNote: "Pan-India (when configured)",
      licenseNote: "Official IMD Terms"
    },
    {
      sourceId: "copernicus_sentinel",
      sourceName: "Copernicus Sentinel-1/2 (Data Space)",
      category: "satellite",
      status: hasCopernicus ? "online" : "pending_configuration",
      reliabilityTier: "tier_2_scientific",
      endpointUrl: "https://catalogue.dataspace.copernicus.eu/odata/v1/Products",
      requiresAuth: true,
      configured: hasCopernicus,
      lastCheckedUtc: checkedAt,
      eventCount: 0,
      errorMessage: hasCopernicus ? undefined : "Requires Copernicus OAuth credentials (COPERNICUS_CLIENT_ID / SECRET).",
      pollIntervalMinutes: 360,
      dataLatencyNote: "Satellite revisit latency (12h–6d)",
      coverageNote: "Flood extent & burn-scar verification (when configured)",
      licenseNote: "Copernicus Open Access"
    }
  ];
}