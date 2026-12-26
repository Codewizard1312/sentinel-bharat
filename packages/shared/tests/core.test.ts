import { describe, expect, it } from "vitest";
import {
  COVERAGE_MATRIX,
  DISASTER_LIST,
  INDIA_STATES,
  assessGeospatialRisk,
  canEventTriggerCriticalAlarm,
  deduplicateEvents,
  extractIndianStateFromText,
  formatIst,
  haversineDistanceKm,
  isExpired,
  isWithinIndiaBbox,
  mapCapSeverityToAlertLevel,
  mapEarthquakeMagnitudeToAlertLevel,
  savedLocationInputSchema,
  type DisasterEvent
} from "../src";

function makeSyntheticEvent(overrides: Partial<DisasterEvent> = {}): DisasterEvent {
  return {
    id: "syn-1",
    fingerprint: "earthquake:28.50:77.25:2026-12-26T12",
    category: "earthquake",
    title: "M 5.6 Earthquake near Delhi NCR",
    summary: "Synthetic test scenario",
    alertLevel: "warning",
    verificationStatus: "confirmed_observation",
    location: { lat: 28.6139, lng: 77.209 },
    state: "Delhi",
    country: "India",
    magnitude: 5.6,
    publishedAtUtc: new Date().toISOString(),
    observedAtUtc: new Date().toISOString(),
    ingestedAtUtc: new Date().toISOString(),
    isActive: true,
    isSynthetic: false,
    version: 1,
    confidenceScore: 0.9,
    corroborationCount: 1,
    primarySource: {
      sourceId: "usgs_earthquakes",
      sourceName: "USGS",
      sourceEventId: "us2026test",
      reliabilityTier: "tier_2_scientific",
      publishedAtUtc: new Date().toISOString(),
      ingestedAtUtc: new Date().toISOString()
    },
    sources: [],
    safetyActions: ["Drop, Cover, and Hold On"],
    tags: [],
    ...overrides
  };
}

describe("Sentinel Bharat Shared Core", () => {
  it("covers all 20 hazard categories and all 36 Indian states/UTs", () => {
    expect(DISASTER_LIST).toHaveLength(20);
    expect(COVERAGE_MATRIX).toHaveLength(20);
    expect(INDIA_STATES).toHaveLength(36);
  });

  it("converts UTC timestamps to IST accurately", () => {
    const ist = formatIst("2026-12-26T12:00:00.000Z");
    expect(ist).toContain("IST");
    expect(ist).toContain("5:30");
  });

  it("detects expired alerts accurately", () => {
    expect(isExpired("2020-01-01T00:00:00Z")).toBe(true);
    expect(isExpired("2099-01-01T00:00:00Z")).toBe(false);
  });

  it("calculates Delhi to Mumbai haversine distance (~1148 km)", () => {
    const d = haversineDistanceKm({ lat: 28.6139, lng: 77.209 }, { lat: 19.076, lng: 72.8777 });
    expect(d).toBeGreaterThan(1120);
    expect(d).toBeLessThan(1180);
  });

  it("maps CAP severities and earthquake magnitudes to 5 internal levels", () => {
    expect(mapCapSeverityToAlertLevel("Extreme", "Immediate")).toBe("critical");
    expect(mapCapSeverityToAlertLevel("Severe", "Immediate")).toBe("critical");
    expect(mapCapSeverityToAlertLevel("Severe", "Expected")).toBe("warning");
    expect(mapCapSeverityToAlertLevel("Moderate")).toBe("watch");
    expect(mapCapSeverityToAlertLevel("Minor")).toBe("advisory");
    expect(mapEarthquakeMagnitudeToAlertLevel(7.1)).toBe("critical");
    expect(mapEarthquakeMagnitudeToAlertLevel(5.7)).toBe("warning");
    expect(mapEarthquakeMagnitudeToAlertLevel(4.8)).toBe("watch");
    expect(mapEarthquakeMagnitudeToAlertLevel(3.6)).toBe("advisory");
    expect(mapEarthquakeMagnitudeToAlertLevel(2.8)).toBe("informational");
  });

  it("blocks critical alarms for synthetic, expired, cancelled, or unverified news reports", () => {
    expect(canEventTriggerCriticalAlarm(makeSyntheticEvent({ isSynthetic: true }))).toBe(false);
    expect(canEventTriggerCriticalAlarm(makeSyntheticEvent({ verificationStatus: "cancelled" }))).toBe(false);
    expect(canEventTriggerCriticalAlarm(makeSyntheticEvent({ verificationStatus: "expired" }))).toBe(false);
    expect(canEventTriggerCriticalAlarm(makeSyntheticEvent({ expiresAtUtc: "2020-01-01T00:00:00Z" }))).toBe(false);
    expect(
      canEventTriggerCriticalAlarm(
        makeSyntheticEvent({
          verificationStatus: "unverified_report",
          primarySource: {
            sourceId: "india_news_rss",
            sourceName: "News RSS",
            sourceEventId: "n1",
            reliabilityTier: "tier_4_news",
            publishedAtUtc: new Date().toISOString(),
            ingestedAtUtc: new Date().toISOString()
          }
        })
      )
    ).toBe(false);
    expect(canEventTriggerCriticalAlarm(makeSyntheticEvent({ alertLevel: "critical" }))).toBe(true);
  });

  it("deduplicates duplicate earthquakes and retains multi-source provenance", () => {
    const now = new Date().toISOString();
    const e1 = makeSyntheticEvent({
      id: "e1",
      primarySource: { sourceId: "ndma_sachet", sourceName: "NDMA SACHET", sourceEventId: "s1", reliabilityTier: "tier_1_official", publishedAtUtc: now, ingestedAtUtc: now },
      sources: [{ sourceId: "ndma_sachet", sourceName: "NDMA SACHET", sourceEventId: "s1", reliabilityTier: "tier_1_official", publishedAtUtc: now, ingestedAtUtc: now }]
    });
    const e2 = makeSyntheticEvent({
      id: "e2",
      location: { lat: 28.65, lng: 77.24 },
      primarySource: { sourceId: "usgs_earthquakes", sourceName: "USGS", sourceEventId: "u1", reliabilityTier: "tier_2_scientific", publishedAtUtc: now, ingestedAtUtc: now },
      sources: [{ sourceId: "usgs_earthquakes", sourceName: "USGS", sourceEventId: "u1", reliabilityTier: "tier_2_scientific", publishedAtUtc: now, ingestedAtUtc: now }]
    });
    const merged = deduplicateEvents([e2, e1]);
    expect(merged).toHaveLength(1);
    expect(merged[0]!.primarySource.sourceId).toBe("ndma_sachet");
    expect(merged[0]!.corroborationCount).toBe(2);
    expect(merged[0]!.sources).toHaveLength(2);
  });

  it("extracts Indian states reliably and flags ambiguous multi-state headlines", () => {
    expect(extractIndianStateFromText("Heavy rainfall warning in Wayanad Kerala").state?.code).toBe("KL");
    expect(extractIndianStateFromText("Floods impact Assam and Bihar districts").ambiguous).toBe(true);
    expect(extractIndianStateFromText("Generic global market update").state).toBeUndefined();
  });

  it("scores geospatial risk using hazard-specific radii", () => {
    const eq = makeSyntheticEvent({ category: "earthquake", alertLevel: "critical", magnitude: 6.6 });
    const fire = makeSyntheticEvent({ id: "f1", category: "forest_fire", alertLevel: "warning", radiusKm: 25, location: { lat: 28.6139, lng: 77.209 } });
    const farUser = { lat: 29.8, lng: 77.209 }; // ~132 km away
    const eqRisk = assessGeospatialRisk(eq, farUser);
    const fireRisk = assessGeospatialRisk(fire, farUser);
    expect(eqRisk.score).toBeGreaterThan(fireRisk.score);
    expect(eqRisk.canTriggerCriticalAlarm).toBe(true);
    expect(fireRisk.canTriggerCriticalAlarm).toBe(false);
  });

  it("validates saved locations inside India bounding box", () => {
    expect(isWithinIndiaBbox(28.6, 77.2)).toBe(true);
    expect(isWithinIndiaBbox(51.5, -0.1)).toBe(false);
    expect(savedLocationInputSchema.safeParse({ label: "Home", lat: 19.07, lng: 72.87 }).success).toBe(true);
    expect(savedLocationInputSchema.safeParse({ label: "Invalid", lat: 55, lng: 0 }).success).toBe(false);
  });
});