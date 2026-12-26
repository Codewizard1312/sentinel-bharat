"use client";
import React from "react";
import { HazardMonitorView } from "@/components/events/HazardMonitorView";
export default function CyclonesPage() {
  return <HazardMonitorView categories={["cyclone", "coastal_inundation", "severe_thunderstorm"]} title="Cyclone & Coastal Monitoring" subtitle="Bay of Bengal & Arabian Sea alerts from GDACS, NDMA SACHET & NASA EONET" />;
}