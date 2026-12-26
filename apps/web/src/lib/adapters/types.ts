import type { DisasterEvent, SourceHealth, WeatherSnapshot } from "@sentinel/shared";

export interface AdapterResult {
  events: DisasterEvent[];
  health: SourceHealth;
  weather?: WeatherSnapshot[];
}