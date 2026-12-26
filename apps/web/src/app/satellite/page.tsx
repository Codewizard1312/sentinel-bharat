"use client";
import React from "react";
import { HazardMonitorView } from "@/components/events/HazardMonitorView";
export default function SatellitePage() {
  return <HazardMonitorView categories={["forest_fire", "cyclone", "flood"]} title="Satellite Intelligence" subtitle="NASA FIRMS VIIRS 375m thermal anomalies & NASA EONET v3 (Delayed pass observations — NOT instantaneous)" />;
}