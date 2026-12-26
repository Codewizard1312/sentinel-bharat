import type { DisasterCategory } from "@sentinel/shared";

const CATEGORY_KEYWORDS: Array<{ category: DisasterCategory; terms: string[]; weight: number }> = [
  { category: "tsunami", terms: ["tsunami", "tidal wave", "incois tsunami"], weight: 1.2 },
  { category: "cyclone", terms: ["cyclone", "cyclonic", "storm surge", "depression intensifies", "landfall", "hurricane", "typhoon"], weight: 1.1 },
  { category: "earthquake", terms: ["earthquake", "tremor", "seismic", "magnitude", "quake", "epicentre", "epicenter", "aftershock"], weight: 1.1 },
  { category: "cloudburst", terms: ["cloudburst", "cloud burst"], weight: 1.15 },
  { category: "flash_flood", terms: ["flash flood", "sudden flood", "breaches embankment"], weight: 1.1 },
  { category: "urban_flooding", terms: ["urban flood", "waterlogging", "submerged underpass", "waterlogged"], weight: 1.05 },
  { category: "flood", terms: ["flood", "floodwater", "inundated", "danger mark", "river swelling", "deluge", "brahmaputra"], weight: 1.0 },
  { category: "landslide", terms: ["landslide", "mudslide", "rockfall", "slope failure", "debris slide"], weight: 1.05 },
  { category: "avalanche", terms: ["avalanche", "snow slide"], weight: 1.15 },
  { category: "forest_fire", terms: ["forest fire", "wildfire", "blaze in forest", "thermal anomaly", "bushfire"], weight: 1.05 },
  { category: "lightning", terms: ["lightning", "thunderbolt"], weight: 1.0 },
  { category: "severe_thunderstorm", terms: ["thunderstorm", "squall", "hailstorm", "dust storm", "kalbaishakhi"], weight: 0.95 },
  { category: "extreme_rainfall", terms: ["heavy rain", "extremely heavy", "very heavy rain", "downpour", "monsoon fury"], weight: 0.9 },
  { category: "heatwave", terms: ["heatwave", "heat wave", "heat stroke", "severe heat", "scorching"], weight: 1.0 },
  { category: "cold_wave", terms: ["cold wave", "coldwave", "frost warning", "dense fog"], weight: 1.0 },
  { category: "dam_emergency", terms: ["dam gate", "dam breach", "reservoir discharge", "spillway"], weight: 1.1 },
  { category: "industrial_accident", terms: ["gas leak", "chemical leak", "factory blast", "refinery fire", "industrial accident"], weight: 1.05 },
  { category: "air_pollution", terms: ["aqi", "air quality", "smog", "pm2.5", "air pollution", "hazardous air"], weight: 1.0 },
  { category: "coastal_inundation", terms: ["swell surge", "high wave", "coastal erosion", "sea ingress"], weight: 1.0 }
];

export function classifyDisasterText(text: string): { category: DisasterCategory; confidence: number; matchedTerms: string[] } {
  const lower = text.toLowerCase();
  let bestCategory: DisasterCategory = "other_emergency";
  let bestScore = 0;
  let bestTerms: string[] = [];

  for (const rule of CATEGORY_KEYWORDS) {
    const hits = rule.terms.filter((t) => lower.includes(t));
    if (hits.length === 0) continue;
    const score = hits.length * rule.weight;
    if (score > bestScore) {
      bestScore = score;
      bestCategory = rule.category;
      bestTerms = hits;
    }
  }

  const confidence = bestScore === 0 ? 0.25 : Math.min(0.95, 0.45 + bestScore * 0.22);
  return { category: bestCategory, confidence: Math.round(confidence * 100) / 100, matchedTerms: bestTerms };
}