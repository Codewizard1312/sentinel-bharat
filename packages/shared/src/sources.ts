import type { SourceReliabilityTier } from "./types";

export interface SourceRegistryEntry {
  id: string;
  name: string;
  shortName: string;
  category: "official_india" | "international_scientific" | "satellite" | "weather" | "news_rss";
  reliabilityTier: SourceReliabilityTier;
  endpointUrl: string;
  documentationUrl: string;
  requiresAuth: boolean;
  envKeyHint?: string;
  pollIntervalMinutes: number;
  dataLatencyNote: string;
  coverageNote: string;
  licenseNote: string;
}

export const SOURCE_REGISTRY: SourceRegistryEntry[] = [
  {
    id: "ndma_sachet",
    name: "NDMA SACHET (CAP 1.2 RSS)",
    shortName: "NDMA SACHET",
    category: "official_india",
    reliabilityTier: "tier_1_official",
    endpointUrl: "https://sachet.ndma.gov.in/cap_public_website/rss/rss_india.xml",
    documentationUrl: "https://sachet.ndma.gov.in/",
    requiresAuth: false,
    pollIntervalMinutes: 5,
    dataLatencyNote: "Near real-time official CAP alerts (ETag caching respected)",
    coverageNote: "Pan-India alerts aggregated from IMD, CWC, INCOIS, DGRE, FSI & SDMAs",
    licenseNote: "Indian Government Public Domain CAP Feed"
  },
  {
    id: "usgs_earthquakes",
    name: "USGS Earthquake Hazards Program (FDSNWS)",
    shortName: "USGS",
    category: "international_scientific",
    reliabilityTier: "tier_2_scientific",
    endpointUrl: "https://earthquake.usgs.gov/fdsnws/event/1/query",
    documentationUrl: "https://earthquake.usgs.gov/fdsnws/event/1/",
    requiresAuth: false,
    pollIntervalMinutes: 5,
    dataLatencyNote: "Typically 2–15 minutes post-event",
    coverageNote: "India & surrounding seismic belt (6°N–38°N, 68°E–98°E)",
    licenseNote: "Public Domain (U.S. Geological Survey)"
  },
  {
    id: "gdacs",
    name: "Global Disaster Alert and Coordination System (GDACS)",
    shortName: "GDACS",
    category: "international_scientific",
    reliabilityTier: "tier_3_multilateral",
    endpointUrl: "https://www.gdacs.org/gdacsapi/api/events/geteventlist/MAP",
    documentationUrl: "https://www.gdacs.org/gdacsapi/swagger/index.html",
    requiresAuth: false,
    pollIntervalMinutes: 10,
    dataLatencyNote: "5–30 minutes depending on hazard agency",
    coverageNote: "Global filtered to India / Indian Ocean region",
    licenseNote: "UN / European Commission Open Humanitarian Data"
  },
  {
    id: "nasa_eonet",
    name: "NASA Earth Observatory Natural Event Tracker (EONET v3)",
    shortName: "NASA EONET",
    category: "satellite",
    reliabilityTier: "tier_2_scientific",
    endpointUrl: "https://eonet.gsfc.nasa.gov/api/v3/events",
    documentationUrl: "https://eonet.gsfc.nasa.gov/docs/v3",
    requiresAuth: false,
    pollIntervalMinutes: 30,
    dataLatencyNote: "Hours to 1 day (curated satellite/agency event tracker)",
    coverageNote: "Global filtered to South Asia / India bounding box",
    licenseNote: "NASA Open Data Policy"
  },
  {
    id: "nasa_firms_csv",
    name: "NASA FIRMS VIIRS South Asia Active Fire (24h CSV)",
    shortName: "NASA FIRMS",
    category: "satellite",
    reliabilityTier: "tier_2_scientific",
    endpointUrl: "https://firms.modaps.eosdis.nasa.gov/data/active_fire/suomi-npp-viirs-c2/csv/SUOMI_VIIRS_C2_South_Asia_24h.csv",
    documentationUrl: "https://firms.modaps.eosdis.nasa.gov/",
    requiresAuth: false,
    pollIntervalMinutes: 60,
    dataLatencyNote: "Delayed satellite pass (typically 30–180 min, NOT instantaneous)",
    coverageNote: "South Asia active thermal anomalies (375m VIIRS)",
    licenseNote: "NASA EOSDIS Open Data — Attribution Required"
  },
  {
    id: "open_meteo",
    name: "Open-Meteo Weather & CAMS Air Quality API",
    shortName: "Open-Meteo",
    category: "weather",
    reliabilityTier: "tier_2_scientific",
    endpointUrl: "https://api.open-meteo.com/v1/forecast",
    documentationUrl: "https://open-meteo.com/en/docs",
    requiresAuth: false,
    pollIntervalMinutes: 30,
    dataLatencyNote: "Hourly model analysis & forecasts",
    coverageNote: "12 major Indian monitoring cities across all regions",
    licenseNote: "CC BY 4.0 (Non-commercial free tier)"
  },
  {
    id: "reliefweb_india",
    name: "UN OCHA ReliefWeb Disasters API (India)",
    shortName: "ReliefWeb",
    category: "international_scientific",
    reliabilityTier: "tier_3_multilateral",
    endpointUrl: "https://api.reliefweb.int/v1/disasters",
    documentationUrl: "https://apidoc.reliefweb.int/",
    requiresAuth: false,
    pollIntervalMinutes: 60,
    dataLatencyNote: "Curated humanitarian reports (hours to days)",
    coverageNote: "India (ISO3: IND)",
    licenseNote: "UN OCHA Open Humanitarian Data"
  },
  {
    id: "india_news_rss",
    name: "India Disaster News RSS Monitor",
    shortName: "News RSS",
    category: "news_rss",
    reliabilityTier: "tier_4_news",
    endpointUrl: "https://news.google.com/rss/search?q=India+earthquake+OR+flood+OR+cyclone+OR+landslide&hl=en-IN&gl=IN&ceid=IN:en",
    documentationUrl: "https://news.google.com/",
    requiresAuth: false,
    pollIntervalMinutes: 20,
    dataLatencyNote: "Unverified media headlines (15–60 min); NEVER triggers critical alarms alone",
    coverageNote: "Pan-India disaster news monitoring",
    licenseNote: "Headlines & links only with attribution; untrusted input sanitized"
  },
  {
    id: "imd_official_api",
    name: "India Meteorological Department (IMD) Official API",
    shortName: "IMD API",
    category: "official_india",
    reliabilityTier: "tier_1_official",
    endpointUrl: "https://api.imd.gov.in/public/index.php",
    documentationUrl: "https://api.imd.gov.in/public/api_reference.html",
    requiresAuth: true,
    envKeyHint: "IMD_API_KEY",
    pollIntervalMinutes: 15,
    dataLatencyNote: "Pending registration & static IP whitelisting on api.imd.gov.in",
    coverageNote: "District warnings, cyclone tracks & coastal alerts (when configured)",
    licenseNote: "Official IMD API Terms (Registration Required)"
  },
  {
    id: "copernicus_sentinel",
    name: "Copernicus Data Space Ecosystem (Sentinel-1/2)",
    shortName: "Copernicus",
    category: "satellite",
    reliabilityTier: "tier_2_scientific",
    endpointUrl: "https://catalogue.dataspace.copernicus.eu/odata/v1/Products",
    documentationUrl: "https://documentation.dataspace.copernicus.eu/",
    requiresAuth: true,
    envKeyHint: "COPERNICUS_CLIENT_ID",
    pollIntervalMinutes: 360,
    dataLatencyNote: "Satellite revisit latency (12h–6d); requires OAuth credentials",
    coverageNote: "Flood extent & burn-scar verification (when configured)",
    licenseNote: "Copernicus Open Access License"
  }
];