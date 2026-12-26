import { z } from "zod";

export const disasterCategorySchema = z.enum([
  "earthquake", "flood", "flash_flood", "urban_flooding", "cyclone", "tsunami",
  "forest_fire", "landslide", "cloudburst", "extreme_rainfall", "lightning",
  "heatwave", "cold_wave", "avalanche", "dam_emergency", "industrial_accident",
  "air_pollution", "severe_thunderstorm", "coastal_inundation", "other_emergency"
]);

export const alertLevelSchema = z.enum(["informational", "advisory", "watch", "warning", "critical"]);

export const geoPointSchema = z.object({
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180)
});

export const savedLocationInputSchema = z.object({
  label: z.string().trim().min(1).max(80),
  kind: z.enum(["home", "college", "work", "family", "travel", "custom"]).default("home"),
  lat: z.number().finite().min(6).max(38),
  lng: z.number().finite().min(67).max(98),
  state: z.string().trim().max(80).optional(),
  district: z.string().trim().max(80).optional(),
  radiusKm: z.number().finite().min(5).max(500).default(75),
  notifyMinLevel: alertLevelSchema.default("watch")
});

export const disasterQuerySchema = z.object({
  category: disasterCategorySchema.optional(),
  state: z.string().trim().max(80).optional(),
  level: alertLevelSchema.optional(),
  source: z.string().trim().max(60).optional(),
  includeExpired: z.coerce.boolean().default(false),
  limit: z.coerce.number().int().min(1).max(500).default(200)
});

export const riskQuerySchema = z.object({
  lat: z.coerce.number().finite().min(6).max(38),
  lng: z.coerce.number().finite().min(67).max(98),
  accuracyKm: z.coerce.number().finite().min(0).max(50).default(2)
});

export const testAlarmSchema = z.object({
  level: alertLevelSchema.default("critical"),
  category: disasterCategorySchema.default("earthquake"),
  locale: z.enum(["en", "hi"]).default("en")
});

export const userReportSchema = z.object({
  category: disasterCategorySchema,
  title: z.string().trim().min(5).max(140),
  description: z.string().trim().min(10).max(1000),
  lat: z.number().finite().min(6).max(38),
  lng: z.number().finite().min(67).max(98),
  state: z.string().trim().max(80).optional(),
  consentGiven: z.literal(true)
});