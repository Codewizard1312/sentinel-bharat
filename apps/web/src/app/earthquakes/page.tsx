"use client";
import React from "react";
import { HazardMonitorView } from "@/components/events/HazardMonitorView";
export default function EarthquakesPage() {
  return <HazardMonitorView categories={["earthquake", "tsunami"]} title="Earthquake & Tsunami Monitoring" subtitle="Live seismic feed from USGS FDSNWS & GDACS covering India and surrounding tectonic belts" />;
}