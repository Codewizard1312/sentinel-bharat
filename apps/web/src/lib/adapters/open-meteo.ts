import {
  DISASTER_META,
  WEATHER_MONITOR_CITIES,
  buildEventFingerprint,
  nowUtcIso,
  type DisasterEvent,
  type WeatherSnapshot
} from "@sentinel/shared";
import { safeFetchText } from "../security/safe-fetch";
import type { AdapterResult } from "./types";

function wmoLabel(code: number): string {
  if (code === 0) return "Clear Sky";
  if (code <= 3) return "Partly Cloudy";
  if (code <= 48) return "Fog / Haze";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow / Sleet";
  if (code <= 82) return "Rain Showers";
  if (code >= 95) return "Thunderstorm";
  return "Variable";
}

export async function fetchOpenMeteoWeather(): Promise<AdapterResult> {
  const checkedAt = nowUtcIso();
  const lats = WEATHER_MONITOR_CITIES.map((c) => c.lat).join(",");
  const lngs = WEATHER_MONITOR_CITIES.map((c) => c.lng).join(",");
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&timezone=UTC`;
  const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lngs}&current=pm2_5,pm10,us_aqi`;

  const [wRes, aRes] = await Promise.all([
    safeFetchText(weatherUrl, { sourceId: "open_meteo", timeoutMs: 8000, retries: 1 }),
    safeFetchText(aqiUrl, { sourceId: "open_meteo", timeoutMs: 8000, retries: 0 })
  ]);

  if (!wRes.ok) {
    return {
      events: [],
      weather: [],
      health: {
        sourceId: "open_meteo",
        sourceName: "Open-Meteo Weather & CAMS AQI",
        category: "weather",
        status: "offline",
        reliabilityTier: "tier_2_scientific",
        endpointUrl: "https://api.open-meteo.com/v1/forecast",
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        latencyMs: wRes.latencyMs,
        eventCount: 0,
        errorMessage: wRes.error,
        pollIntervalMinutes: 30,
        dataLatencyNote: "Hourly model analysis (supplementary to IMD)",
        coverageNote: "12 major Indian cities",
        licenseNote: "CC BY 4.0"
      }
    };
  }

  try {
    const wJson = JSON.parse(wRes.body) as Array<{ current?: Record<string, number | string> }> | { current?: Record<string, number | string> };
    const wArr = Array.isArray(wJson) ? wJson : [wJson];
    const aArr = aRes.ok ? (JSON.parse(aRes.body) as Array<{ current?: Record<string, number> }>) : [];

    const snapshots: WeatherSnapshot[] = [];
    const events: DisasterEvent[] = [];

    for (let i = 0; i < WEATHER_MONITOR_CITIES.length; i++) {
      const city = WEATHER_MONITOR_CITIES[i]!;
      const wc = wArr[i]?.current;
      const ac = Array.isArray(aArr) ? aArr[i]?.current : undefined;
      if (!wc) continue;

      const temp = Number(wc.temperature_2m ?? 0);
      const humidity = Number(wc.relative_humidity_2m ?? 0);
      const precip = Number(wc.precipitation ?? 0);
      const wind = Number(wc.wind_speed_10m ?? 0);
      const code = Number(wc.weather_code ?? 0);
      const usAqi = ac?.us_aqi !== undefined ? Math.round(Number(ac.us_aqi)) : undefined;
      const observedAtUtc = typeof wc.time === "string" ? `${wc.time}:00.000Z` : checkedAt;

      snapshots.push({
        city: city.city,
        state: city.state,
        lat: city.lat,
        lng: city.lng,
        temperatureC: Math.round(temp * 10) / 10,
        humidityPct: Math.round(humidity),
        precipitationMm: Math.round(precip * 10) / 10,
        windSpeedKmh: Math.round(wind * 10) / 10,
        weatherCode: code,
        weatherLabel: wmoLabel(code),
        pm25: ac?.pm2_5 !== undefined ? Math.round(Number(ac.pm2_5) * 10) / 10 : undefined,
        pm10: ac?.pm10 !== undefined ? Math.round(Number(ac.pm10) * 10) / 10 : undefined,
        usAqi,
        observedAtUtc,
        source: "Open-Meteo / CAMS"
      });

      const ingestedAtUtc = nowUtcIso();
      // Generate objective threshold-based weather advisories from REAL readings only
      if (usAqi !== undefined && usAqi >= 200) {
        const prov = {
          sourceId: "open_meteo",
          sourceName: "Open-Meteo / CAMS Air Quality",
          sourceUrl: "https://open-meteo.com/en/docs/air-quality-api",
          sourceEventId: `aqi-${city.city}-${observedAtUtc.slice(0, 13)}`,
          reliabilityTier: "tier_2_scientific" as const,
          publishedAtUtc: observedAtUtc,
          observedAtUtc,
          ingestedAtUtc,
          latencyNote: "Modelled CAMS AQI (supplementary to CPCB stations)"
        };
        events.push({
          id: `om-aqi-${city.city.toLowerCase().replace(/\s+/g, "-")}`,
          fingerprint: buildEventFingerprint("air_pollution", city.lat, city.lng, observedAtUtc),
          category: "air_pollution",
          title: `Elevated Air Pollution in ${city.city} (US AQI ${usAqi})`,
          summary: `Modelled CAMS air quality reading: US AQI ${usAqi}${ac?.pm2_5 ? `, PM2.5 ${ac.pm2_5} µg/m³` : ""}. Supplementary indicator; check official CPCB station values.`,
          alertLevel: usAqi >= 300 ? "warning" : "watch",
          verificationStatus: "confirmed_observation",
          location: { lat: city.lat, lng: city.lng },
          radiusKm: 40,
          state: city.state,
          country: "India",
          aqi: usAqi,
          publishedAtUtc: observedAtUtc,
          observedAtUtc,
          ingestedAtUtc,
          isActive: true,
          isSynthetic: false,
          version: 1,
          confidenceScore: 0.85,
          corroborationCount: 1,
          primarySource: prov,
          sources: [prov],
          safetyActions: DISASTER_META.air_pollution.safetyActionsEn,
          tags: ["aqi", "cams", "weather-model"]
        });
      }

      if (temp >= 42) {
        const prov = {
          sourceId: "open_meteo",
          sourceName: "Open-Meteo Weather",
          sourceUrl: "https://open-meteo.com/en/docs",
          sourceEventId: `heat-${city.city}-${observedAtUtc.slice(0, 13)}`,
          reliabilityTier: "tier_2_scientific" as const,
          publishedAtUtc: observedAtUtc,
          observedAtUtc,
          ingestedAtUtc
        };
        events.push({
          id: `om-heat-${city.city.toLowerCase().replace(/\s+/g, "-")}`,
          fingerprint: buildEventFingerprint("heatwave", city.lat, city.lng, observedAtUtc),
          category: "heatwave",
          title: `Extreme Heat Advisory — ${city.city} (${temp.toFixed(1)}°C)`,
          summary: `Current modelled temperature is ${temp.toFixed(1)}°C with ${Math.round(humidity)}% humidity.`,
          alertLevel: temp >= 45 ? "warning" : "advisory",
          verificationStatus: "confirmed_observation",
          location: { lat: city.lat, lng: city.lng },
          radiusKm: 75,
          state: city.state,
          country: "India",
          publishedAtUtc: observedAtUtc,
          observedAtUtc,
          ingestedAtUtc,
          isActive: true,
          isSynthetic: false,
          version: 1,
          confidenceScore: 0.85,
          corroborationCount: 1,
          primarySource: prov,
          sources: [prov],
          safetyActions: DISASTER_META.heatwave.safetyActionsEn,
          tags: ["heatwave", "weather-model"]
        });
      }
    }

    return {
      events,
      weather: snapshots,
      health: {
        sourceId: "open_meteo",
        sourceName: "Open-Meteo Weather & CAMS AQI",
        category: "weather",
        status: "online",
        reliabilityTier: "tier_2_scientific",
        endpointUrl: "https://api.open-meteo.com/v1/forecast",
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        lastSuccessUtc: checkedAt,
        latencyMs: wRes.latencyMs,
        eventCount: snapshots.length,
        pollIntervalMinutes: 30,
        dataLatencyNote: "Hourly model analysis (supplementary to IMD/CPCB)",
        coverageNote: "12 major Indian monitoring cities",
        licenseNote: "CC BY 4.0"
      }
    };
  } catch (err) {
    return {
      events: [],
      weather: [],
      health: {
        sourceId: "open_meteo",
        sourceName: "Open-Meteo Weather & CAMS AQI",
        category: "weather",
        status: "degraded",
        reliabilityTier: "tier_2_scientific",
        endpointUrl: "https://api.open-meteo.com/v1/forecast",
        requiresAuth: false,
        configured: true,
        lastCheckedUtc: checkedAt,
        latencyMs: wRes.latencyMs,
        eventCount: 0,
        errorMessage: err instanceof Error ? err.message : "Parse error",
        pollIntervalMinutes: 30,
        dataLatencyNote: "Hourly model analysis",
        coverageNote: "12 major Indian cities",
        licenseNote: "CC BY 4.0"
      }
    };
  }
}