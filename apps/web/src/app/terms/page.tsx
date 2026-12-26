import React from "react";
import { AppShell } from "@/components/layout/AppShell";

export default function TermsPage() {
  return (
    <AppShell title="Terms of Use & Disclaimers" subtitle="Independent open-source platform notice">
      <div className="card-surface mx-auto max-w-3xl space-y-4 rounded-xl p-6 text-sm leading-relaxed text-slate-300">
        <p><strong>Not an Official Government Service:</strong> Sentinel Bharat is an independent open-source disaster intelligence platform. It is NOT affiliated with NDMA, IMD, CWC, INCOIS, NCS, or any State Disaster Management Authority.</p>
        <p><strong>No Warranty of Real-Time Completeness:</strong> External public APIs, satellite passes (30–180 min latency), and free-tier cloud hosting may experience outages or delays. Absence of alerts does NOT guarantee safety.</p>
        <p><strong>Emergency Action:</strong> In any life-threatening emergency in India, immediately dial <strong>112</strong> and follow official instructions from local authorities.</p>
      </div>
    </AppShell>
  );
}