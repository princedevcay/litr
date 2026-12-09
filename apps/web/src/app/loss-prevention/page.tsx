"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { DEMO_DAILY_TREND } from "@litr/shared";
import { useLitrStore } from "@/components/LitrStoreProvider";

export default function LossPreventionPage() {
  const { activeStation, alerts, runInventoryAudit } = useLitrStore();

  const activeAlerts = alerts.filter((a) => !a.resolved);
  const criticalCount = activeAlerts.filter((a) => a.severity === "critical").length;

  // Build SVG polyline coordinates for 7-day dual-line chart
  const maxL = Math.max(
    ...DEMO_DAILY_TREND.flatMap((d) => [d.pumpSalesLitres, d.tankDrawdownLitres])
  );
  const minL =
    Math.min(
      ...DEMO_DAILY_TREND.flatMap((d) => [d.pumpSalesLitres, d.tankDrawdownLitres])
    ) - 1500;
  const span = Math.max(maxL - minL, 1);

  const toPoints = (vals: number[]) =>
    vals
      .map((v, i) => {
        const x = 24 + (i / (vals.length - 1)) * 452;
        const y = 140 - ((v - minL) / span) * 110;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  const salesPoints = toPoints(DEMO_DAILY_TREND.map((d) => d.pumpSalesLitres));
  const dipPoints = toPoints(DEMO_DAILY_TREND.map((d) => d.tankDrawdownLitres));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">
            Loss Prevention & Discrepancy Audits
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
            Alerts, Audits & Variance Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-400">{activeStation.name}</p>
        </div>

        <button
          type="button"
          onClick={runInventoryAudit}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400"
        >
          <RefreshCw className="h-4 w-4" />
          Run Audit & Generate Report
        </button>
      </div>

      {/* Top 3 Protection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Variance Alert</p>
            <p className="mt-1 text-base font-semibold text-emerald-400 tabular-nums">
              {activeStation.variancePct.toFixed(2)}% Variance • Normal
            </p>
          </div>
          <CheckCircle2 className="h-6 w-6 text-emerald-400" />
        </div>

        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Fuel Loss Prevention</p>
            <p className="mt-1 text-base font-semibold text-slate-100">
              No Unexplained Losses
            </p>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            Protected
          </span>
        </div>

        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Discrepancy Checks</p>
            <p className="mt-1 text-base font-semibold text-sky-300">
              Meter vs Tank: 100% Match
            </p>
          </div>
          <ShieldCheck className="h-6 w-6 text-sky-400" />
        </div>
      </div>

      {/* 7-Day Dual-Line Chart + Critical Threshold Watch */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-2xl border border-[#1E3350] bg-[#101E33] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-50">
                Daily Sales vs. Dip Inventory Tracking
              </h2>
              <p className="text-xs text-slate-400">
                7-day trend comparing pump dispensed litres vs tank drawdown
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-sky-300">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Pump Sales
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Tank Drawdown
              </span>
            </div>
          </div>

          <svg viewBox="0 0 500 175" className="w-full h-48" role="img" aria-label="7-day pump sales vs tank drawdown chart">
            {[35, 75, 115, 145].map((y) => (
              <line
                key={y}
                x1="20"
                y1={y}
                x2="480"
                y2={y}
                stroke="#1E3350"
                strokeDasharray="4 4"
              />
            ))}
            <polyline
              fill="none"
              stroke="#22D3EE"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={salesPoints}
            />
            <polyline
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.5"
              strokeDasharray="5 4"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={dipPoints}
            />
            {DEMO_DAILY_TREND.map((d, i) => {
              const x = 24 + (i / (DEMO_DAILY_TREND.length - 1)) * 452;
              return (
                <text
                  key={d.day}
                  x={x}
                  y="168"
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="11"
                >
                  {d.day}
                </text>
              );
            })}
          </svg>
        </section>

        {/* Critical Threshold Watch & Loss Audit Summary */}
        <section className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-50">
              Critical Threshold Watch
            </h2>
            <div className="space-y-2.5 text-sm tabular-nums">
              <div className="flex justify-between rounded-xl bg-[#0B1728] border border-[#1E3350] px-3.5 py-2.5">
                <span className="text-slate-400">Water Level</span>
                <span className="font-semibold text-emerald-400">0.2 mm (Safe &lt; 5 mm)</span>
              </div>
              <div className="flex justify-between rounded-xl bg-[#0B1728] border border-[#1E3350] px-3.5 py-2.5">
                <span className="text-slate-400">Temperature Shift</span>
                <span className="font-semibold text-slate-100">+0.4°C (Normal)</span>
              </div>
              <div className="flex justify-between rounded-xl bg-[#0B1728] border border-[#1E3350] px-3.5 py-2.5">
                <span className="text-slate-400">Unauthorized Nozzles</span>
                <span className="font-semibold text-emerald-400">0 detected</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <Shield className="h-4 w-4" /> Loss Audit Summary
            </div>
            <p className="mt-1.5 text-lg font-bold text-slate-50 tabular-nums">
              Unexplained loss: 0.00%
            </p>
            <p className="text-xs text-emerald-200/80">All fuel drops accounted for.</p>
          </div>
        </section>
      </div>

      {/* Alerts & Audit Center */}
      <section className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-50">Alerts & Audit Center</h2>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-amber-300">
              {activeAlerts.length} Active Alerts
            </span>
            <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-300">
              {criticalCount} Critical
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {alerts.map((al) => {
            const isWarn = al.severity === "warning" || al.severity === "critical";
            return (
              <div
                key={al.id}
                className={`rounded-xl border p-4 flex items-start gap-3 ${
                  isWarn
                    ? "border-amber-500/40 bg-amber-500/10"
                    : "border-emerald-500/35 bg-emerald-500/10"
                }`}
              >
                {isWarn ? (
                  <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100">{al.title}</p>
                  <p className="mt-0.5 text-xs text-slate-300">{al.detail}</p>
                  {al.subDetail && (
                    <p className="mt-1 text-[11px] text-slate-400">{al.subDetail}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
