"use client";
import React from "react";
import { HazardMonitorView } from "@/components/events/HazardMonitorView";
export default function FloodsPage() {
  return <HazardMonitorView categories={["flood", "flash_flood", "urban_flooding", "extreme_rainfall", "cloudburst", "landslide", "dam_emergency"]} title="Flood, Rainfall & Landslide Monitor" subtitle="NDMA SACHET CAP, GDACS & Open-Meteo supplementary rainfall intelligence" />;
}