"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Droplets,
  Fuel,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import {
  DEMO_HOURLY_FLOW,
  formatCurrency,
  formatLitres,
} from "@litr/shared";
import { useLitrStore } from "@/components/LitrStoreProvider";

export default function OverviewPage() {
  const { organization, stations, activeStation, pumps, setSelectedStationId } =
    useLitrStore();

  const fleetSales = stations.reduce((acc, s) => acc + s.todaySales, 0);
  const fleetLitres = stations.reduce((acc, s) => acc + s.todayLitres, 0);
  const maxFlow = Math.max(...DEMO_HOURLY_FLOW.map((h) => h.litres), 1);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">
            Live Forecourt Command
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
            {activeStation.name}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Every drop counts. Every sale matters. Every loss must be accounted for.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/tanks"
            className="rounded-xl border border-[#1E3350] bg-[#101E33] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-sky-500/40"
          >
            Log Manual Dip
          </Link>
          <Link
            href="/shifts"
            className="rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
          >
            Review Active Shift
          </Link>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5">
          <p className="text-xs font-medium text-slate-400">Today&apos;s Station Sales</p>
          <p className="mt-2 text-2xl font-bold text-slate-50 tabular-nums">
            {formatCurrency(activeStation.todaySales, organization.currency)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400 tabular-nums">
            Fleet total: {formatCurrency(fleetSales, organization.currency)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5">
          <p className="text-xs font-medium text-slate-400">Litres Sold Today</p>
          <p className="mt-2 text-2xl font-bold text-sky-300 tabular-nums">
            {formatLitres(activeStation.todayLitres)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400 tabular-nums">
            Fleet total: {formatLitres(fleetLitres)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5">
          <p className="text-xs font-medium text-slate-400">Active Nozzles</p>
          <p className="mt-2 text-2xl font-bold text-emerald-400 tabular-nums">
            {activeStation.activePumps} / {activeStation.totalPumps}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">Live pump telemetry connected</p>
        </div>

        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5">
          <p className="text-xs font-medium text-slate-400">Shift Stock Variance</p>
          <div className="mt-2 flex items-center gap-2">
            <p
              className={`text-2xl font-bold tabular-nums ${
                Math.abs(activeStation.variancePct) > organization.volumeVarianceThresholdPct
                  ? "text-amber-400"
                  : "text-emerald-400"
              }`}
            >
              {activeStation.variancePct > 0 ? "+" : ""}
              {activeStation.variancePct.toFixed(2)}%
            </p>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
              {Math.abs(activeStation.variancePct) > organization.volumeVarianceThresholdPct
                ? "Review"
                : "Normal"}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            Alert threshold: ±{organization.volumeVarianceThresholdPct}%
          </p>
        </div>
      </div>

      {/* Live Pump Status 2x2 Grid + Hourly Fuel Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-2xl border border-[#1E3350] bg-[#101E33] p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Fuel className="h-4 w-4 text-sky-400" />
              <h2 className="text-base font-semibold text-slate-50">Live Pump Status</h2>
            </div>
            <span className="text-xs font-semibold text-sky-400">
              {pumps.filter((p) => p.status !== "maintenance").length} active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pumps.map((pump) => {
              const isDispensing = pump.status === "dispensing";
              const isMaint = pump.status === "maintenance";
              return (
                <div
                  key={pump.id}
                  className="rounded-xl border border-[#1E3350] bg-[#0B1728] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-100">
                        {pump.label} — {pump.fuelName}
                      </p>
                      <p className="text-xs text-slate-400">{pump.nozzleLabel}</p>
                    </div>
                    {isDispensing && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <Activity className="h-3 w-3" /> Dispensing
                      </span>
                    )}
                    {pump.status === "idle" && (
                      <span className="inline-flex items-center rounded-full bg-slate-700/60 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                        Idle
                      </span>
                    )}
                    {isMaint && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                        <Wrench className="h-3 w-3" /> Maintenance
                      </span>
                    )}
                  </div>

                  {isDispensing ? (
                    <div className="space-y-1 text-xs tabular-nums">
                      <div className="flex items-center justify-between text-slate-200">
                        <span className="inline-flex items-center gap-1 text-sky-300">
                          <Droplets className="h-3.5 w-3.5" /> {formatLitres(pump.currentLitres, 1)}
                        </span>
                        <span className="font-semibold text-slate-50">
                          {formatCurrency(pump.currentAmount, organization.currency)}
                        </span>
                      </div>
                      <p className="text-slate-400">Flow: {pump.flowRateLpm} L/min</p>
                    </div>
                  ) : pump.status === "idle" ? (
                    <div className="space-y-1 text-xs text-slate-400 tabular-nums">
                      <p>Nozzle docked</p>
                      <p className="text-slate-300">
                        Last: {formatLitres(pump.lastSaleLitres ?? 0, 1)} •{" "}
                        {formatCurrency(pump.lastSaleAmount ?? 0, organization.currency)}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-amber-300/90">
                      Offline — nozzle calibration scheduled
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Hourly Fuel Flow Bar Chart */}
        <section className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-50">Hourly Fuel Flow</h2>
            <p className="mt-0.5 text-xs text-slate-400">Litres dispensed per hour today</p>
          </div>

          <div className="mt-6 flex items-end justify-between gap-2 h-44">
            {DEMO_HOURLY_FLOW.map((pt) => {
              const heightPct = Math.max(12, Math.round((pt.litres / maxFlow) * 100));
              return (
                <div key={pt.hour} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-sky-600 to-cyan-300 transition-all"
                    style={{ height: `${heightPct}%` }}
                    title={`${pt.hour}: ${formatLitres(pt.litres)}`}
                  />
                  <span className="text-[10px] text-slate-400 tabular-nums">{pt.hour}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-[#1E3350] flex items-center justify-between text-xs">
            <span className="text-slate-400">Peak hour: 08:00</span>
            <span className="font-semibold text-sky-300 tabular-nums">4,200 L/hr</span>
          </div>
        </section>
      </div>

      {/* Multi-Station Fleet Table (Modern Web Guidance accessible table region) */}
      <section className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-50">
              Multi-Station Fleet Performance
            </h2>
            <p className="text-xs text-slate-400">
              Click any station to switch live forecourt context
            </p>
          </div>
          <Link
            href="/loss-prevention"
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300"
          >
            Loss Prevention Center <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="fleet-table-caption"
          className="litr-table-region"
        >
          <table className="w-full text-left border-collapse text-sm">
            <caption id="fleet-table-caption" className="sr-only">
              Multi-station daily sales, volume, variance, and alert status
            </caption>
            <thead>
              <tr className="border-b border-[#1E3350] text-xs uppercase tracking-wider text-slate-400">
                <th scope="col" className="py-3 pr-4 font-medium">Station</th>
                <th scope="col" className="py-3 px-4 font-medium">Today&apos;s Sales</th>
                <th scope="col" className="py-3 px-4 font-medium">Litres Sold</th>
                <th scope="col" className="py-3 px-4 font-medium">Variance</th>
                <th scope="col" className="py-3 px-4 font-medium">Alerts</th>
                <th scope="col" className="py-3 pl-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3350]/70 tabular-nums">
              {stations.map((st) => {
                const isSelected = st.id === activeStation.id;
                const highVar =
                  Math.abs(st.variancePct) > organization.volumeVarianceThresholdPct;
                return (
                  <tr
                    key={st.id}
                    className={
                      isSelected ? "bg-sky-500/8" : "hover:bg-[#152742]/50"
                    }
                  >
                    <th scope="row" className="py-3.5 pr-4 font-semibold text-slate-100">
                      <div>{st.name}</div>
                      <div className="text-xs font-normal text-slate-400">
                        {st.code} • {st.city}
                      </div>
                    </th>
                    <td className="py-3.5 px-4 font-semibold text-slate-100">
                      {formatCurrency(st.todaySales, organization.currency)}
                    </td>
                    <td className="py-3.5 px-4 text-sky-300">
                      {formatLitres(st.todayLitres)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          highVar
                            ? "bg-red-500/15 text-red-300"
                            : "bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {highVar ? (
                          <AlertTriangle className="h-3 w-3" />
                        ) : (
                          <ShieldCheck className="h-3 w-3" />
                        )}
                        {st.variancePct > 0 ? "+" : ""}
                        {st.variancePct.toFixed(2)}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      {st.activeAlerts > 0 ? `${st.activeAlerts} active` : "All clear"}
                    </td>
                    <td className="py-3.5 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedStationId(st.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          isSelected
                            ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                            : "border border-[#1E3350] bg-[#0B1728] text-slate-200 hover:border-sky-500/40"
                        }`}
                      >
                        {isSelected ? "Viewing" : "Inspect"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
