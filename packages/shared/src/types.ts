export type DisasterCategory =
  | "earthquake"
  | "flood"
  | "flash_flood"
  | "urban_flooding"
  | "cyclone"
  | "tsunami"
  | "forest_fire"
  | "landslide"
  | "cloudburst"
  | "extreme_rainfall"
  | "lightning"
  | "heatwave"
  | "cold_wave"
  | "avalanche"
  | "dam_emergency"
  | "industrial_accident"
  | "air_pollution"
  | "severe_thunderstorm"
  | "coastal_inundation"
  | "other_emergency";

export type AlertLevel = "informational" | "advisory" | "watch" | "warning" | "critical";

export type VerificationStatus =
  | "official_warning"
  | "confirmed_observation"
  | "corroborated_report"
  | "unverified_report"
  | "expired"
  | "cancelled";

export type SourceReliabilityTier = "tier_1_official" | "tier_2_scientific" | "tier_3_multilateral" | "tier_4_news" | "tier_5_community";

export type SourceOperationalStatus = "online" | "degraded" | "offline" | "pending_configuration" | "stale";

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface GeoPolygon {
  type: "Polygon" | "MultiPolygon";
  coordinates: number[][][] | number[][][][];
}

export interface CapMetadata {
  identifier?: string;
  sender?: string;
  msgType?: "Alert" | "Update" | "Cancel" | "Ack" | "Error";
  scope?: "Public" | "Restricted" | "Private";
  urgency?: "Immediate" | "Expected" | "Future" | "Past" | "Unknown";
  severity?: "Extreme" | "Severe" | "Moderate" | "Minor" | "Unknown";
  certainty?: "Observed" | "Likely" | "Possible" | "Unlikely" | "Unknown";
  effectiveUtc?: string;
  onsetUtc?: string;
  expiresUtc?: string;
  originalSeverityLabel?: string;
  instruction?: string;
  headline?: string;
  areaDesc?: string;
  references?: string;
}

export interface EventSourceProvenance {
  sourceId: string;
  sourceName: string;
  sourceUrl?: string;
  sourceEventId: string;
  reliabilityTier: SourceReliabilityTier;
  publishedAtUtc: string;
  observedAtUtc?: string;
  ingestedAtUtc: string;
  latencyNote?: string;
}

export interface DisasterEvent {
  id: string;
  fingerprint: string;
  category: DisasterCategory;
  title: string;
  titleHi?: string;
  summary: string;
  summaryHi?: string;
  alertLevel: AlertLevel;
  verificationStatus: VerificationStatus;
  location: GeoPoint;
  affectedArea?: GeoPolygon;
  radiusKm?: number;
  state?: string;
  district?: string;
  locality?: string;
  country: string;
  magnitude?: number;
  depthKm?: number;
  windSpeedKmh?: number;
  rainfallMm?: number;
  brightnessK?: number;
  aqi?: number;
  publishedAtUtc: string;
  observedAtUtc?: string;
  ingestedAtUtc: string;
  expiresAtUtc?: string;
  isActive: boolean;
  isSynthetic: boolean;
  version: number;
  confidenceScore: number; // 0..1 metadata only; never solely confirms a disaster
  corroborationCount: number;
  primarySource: EventSourceProvenance;
  sources: EventSourceProvenance[];
  cap?: CapMetadata;
  safetyActions: string[];
  originalLanguage?: string;
  machineTranslated?: boolean;
  tags: string[];
}

export interface SourceHealth {
  sourceId: string;
  sourceName: string;
  category: "official_india" | "international_scientific" | "satellite" | "weather" | "news_rss";
  status: SourceOperationalStatus;
  reliabilityTier: SourceReliabilityTier;
  endpointUrl: string;
  requiresAuth: boolean;
  configured: boolean;
  lastCheckedUtc: string;
  lastSuccessUtc?: string;
  latencyMs?: number;
  eventCount: number;
  errorMessage?: string;
  pollIntervalMinutes: number;
  dataLatencyNote: string;
  coverageNote: string;
  licenseNote: string;
}

export interface RiskAssessment {
  eventId: string;
  score: number; // 0..100
  level: AlertLevel;
  distanceKm: number;
  effectiveRadiusKm: number;
  insideOfficialPolygon: boolean;
  canTriggerCriticalAlarm: boolean;
  reasons: string[];
  hazardRuleUsed: string;
}

export interface WeatherSnapshot {
  city: string;
  state: string;
  lat: number;
  lng: number;
  temperatureC: number;
  humidityPct: number;
  precipitationMm: number;
  windSpeedKmh: number;
  weatherCode: number;
  weatherLabel: string;
  pm25?: number;
  pm10?: number;
  usAqi?: number;
  observedAtUtc: string;
  source: string;
}

export interface SavedLocation {
  id: string;
  label: string;
  kind: "home" | "college" | "work" | "family" | "travel" | "custom";
  lat: number;
  lng: number;
  state?: string;
  district?: string;
  radiusKm: number;
  notifyMinLevel: AlertLevel;
  createdAtUtc: string;
}

export type SupportedLocale =
  | "en"
  | "hi"
  | "bn"
  | "ta"
  | "te"
  | "mr"
  | "gu"
  | "kn"
  | "ml"
  | "pa"
  | "or"
  | "as"
  | "ur";

export interface EmergencyContact {
  id: string;
  name: string;
  number: string;
  scope: "national" | "state" | "agency";
  state?: string;
  category: "emergency" | "disaster" | "ambulance" | "police" | "fire" | "women" | "child" | "cyber" | "railway" | "coast_guard";
  description: string;
  verifiedSource: string;
}

export interface CoverageEntry {
  category: DisasterCategory;
  status: "live_integrated" | "partial_feed" | "satellite_delayed" | "weather_proxy" | "pending_key" | "no_open_feed";
  primarySources: string[];
  geographicCoverage: string;
  updateFrequency: string;
  limitations: string;
}