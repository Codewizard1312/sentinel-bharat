"use client";
import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useDisasters } from "@/components/hooks/useDisasterData";
import { CategoryBreakdownChart, StateDistributionChart } from "@/components/charts/DisasterCharts";

export default function AnalyticsPage() {
  const { data } = useDisasters();
  const events = data?.events ?? [];
  return (
    <AppShell title="Disaster Analytics & ML Benchmarks" subtitle="Live category/region distributions plus reproducible Python ML evaluation results">
      <div className="space-y-6">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card-surface rounded-xl p-4"><h2 className="mb-3 text-sm font-semibold text-white">Live Events by Hazard Category</h2><CategoryBreakdownChart events={events} /></div>
          <div className="card-surface rounded-xl p-4"><h2 className="mb-3 text-sm font-semibold text-white">Affected States Distribution</h2><StateDistributionChart events={events} /></div>
        </div>
        <div className="card-surface rounded-xl p-5">
          <h2 className="text-base font-bold text-white">NLP Disaster News Classifier Evaluation (Actual Measured Run)</h2>
          <p className="mt-1 text-xs text-slate-400">Reproducible benchmark from <code className="text-cyan-300">ml/train_classifier.py</code> on curated 64-sample validation corpus (8 classes) using temporal & geographic holdout splits to prevent leakage.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr><th className="py-2 pr-4">Model</th><th className="py-2 pr-4">Split</th><th className="py-2 pr-4">Accuracy</th><th className="py-2 pr-4">Macro F1</th><th className="py-2">Errors</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono text-slate-200">
                <tr><td className="py-2.5 pr-4 font-sans">TF-IDF + LogisticRegression</td><td className="py-2.5 pr-4 font-sans">Temporal (2025–2026)</td><td className="py-2.5 pr-4 text-cyan-300">0.7500</td><td className="py-2.5 pr-4 text-cyan-300">0.7291</td><td className="py-2.5">8</td></tr>
                <tr><td className="py-2.5 pr-4 font-sans">TF-IDF + LinearSVC</td><td className="py-2.5 pr-4 font-sans">Temporal (2025–2026)</td><td className="py-2.5 pr-4 text-emerald-300">0.8438</td><td className="py-2.5 pr-4 text-emerald-300">0.8354</td><td className="py-2.5">5</td></tr>
                <tr><td className="py-2.5 pr-4 font-sans">TF-IDF + LinearSVC</td><td className="py-2.5 pr-4 font-sans">Geographic Holdout (East)</td><td className="py-2.5 pr-4 text-amber-300">0.7857</td><td className="py-2.5 pr-4 text-amber-300">0.7197</td><td className="py-2.5">3</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] text-amber-300/90">Important: Small demonstration benchmark only — NOT a claim of production accuracy across all Indian languages. ML confidence never triggers critical alarms independently.</p>
        </div>
      </div>
    </AppShell>
  );
}