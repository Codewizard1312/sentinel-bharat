"use client";
import React from "react";
import { HazardMonitorView } from "@/components/events/HazardMonitorView";
export default function ForestFiresPage() {
  return <HazardMonitorView categories={["forest_fire"]} title="Forest Fire & Thermal Hotspots" subtitle="NASA FIRMS Suomi-NPP VIIRS South Asia 24h CSV (30–180 min pass latency; includes agricultural fires)" />;
}