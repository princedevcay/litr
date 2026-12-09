"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  Truck,
} from "lucide-react";
import { formatLitres, getTankCapacityPct } from "@litr/shared";
import { useLitrStore } from "@/components/LitrStoreProvider";
import { NativeModal } from "@/components/NativeModal";

function CapacityRing({ pct, color }: { pct: number; color: string }) {
  const radius = 28;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="relative flex h-20 w-20 items-center justify-center shrink-0">
      <svg className="h-20 w-20 -rotate-90" viewBox="0 0 72 72" aria-hidden="true">
        <circle cx="36" cy="36" r={radius} stroke="#1E3350" strokeWidth="6" fill="none" />
        <circle
          cx="36"
          cy="36"
          r={radius}
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          fill="none"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
        <span className="text-sm font-bold text-slate-50 tabular-nums">{pct}%</span>
        <span className="text-[9px] text-slate-400">Capacity</span>
      </div>
    </div>
  );
}

export default function TanksPage() {
  const { activeStation, tanks, deliveries, logManualDip, logFuelDelivery } =
    useLitrStore();

  const [dipModalOpen, setDipModalOpen] = useState(false);
  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);

  const [dipTankId, setDipTankId] = useState(tanks[0]?.id ?? "tank-1");
  const [dipLitres, setDipLitres] = useState("18445");
  const [dipWater, setDipWater] = useState("0.0");

  const [delTankId, setDelTankId] = useState(tanks[0]?.id ?? "tank-1");
  const [supplier, setSupplier] = useState("National Petroleum BDC");
  const [truck, setTruck] = useState("GH-8842-23");
  const [waybill, setWaybill] = useState("WB-2026-0945");
  const [ordered, setOrdered] = useState("15000");
  const [postAtg, setPostAtg] = useState("24200");
  const [temp, setTemp] = useState("24.6");
  const [density, setDensity] = useState("0.742");

  const primaryTank = tanks[0];
  const dipVariance = primaryTank.digitalAtgLitres - primaryTank.manualDipLitres;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">
            Real-Time Tank Volume & Logistics
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
            Fuel Stock, Tanks & Deliveries
          </h1>
          <p className="mt-1 text-sm text-slate-400">{activeStation.name}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDipModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#1E3350] bg-[#101E33] px-4 py-2.5 text-xs font-semibold text-slate-100 hover:border-sky-500/40"
          >
            <ClipboardCheck className="h-4 w-4 text-sky-400" />
            Log Manual Dip
          </button>
          <button
            type="button"
            onClick={() => setDeliveryModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400"
          >
            <Truck className="h-4 w-4" />
            Fuel Delivery Received
          </button>
        </div>
      </div>

      {/* Underground Tanks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {tanks.map((tank) => {
          const pct = getTankCapacityPct(tank.currentLitres, tank.capacityLitres);
          const needsReorder = tank.currentLitres <= tank.reorderLevelLitres;
          const color =
            tank.fuelCode === "PMS"
              ? "#10B981"
              : tank.fuelCode === "AGO"
              ? "#F59E0B"
              : "#60A5FA";
          return (
            <div
              key={tank.id}
              className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 flex items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 shrink-0" style={{ color }} />
                  <h2 className="text-sm font-semibold text-slate-100 truncate">
                    {tank.label} — {tank.fuelName}
                  </h2>
                </div>
                <p className="text-xl font-bold text-slate-50 tabular-nums">
                  {formatLitres(tank.currentLitres)}
                  <span className="text-xs font-normal text-slate-400">
                    {" "}
                    / {formatLitres(tank.capacityLitres)}
                  </span>
                </p>
                <p
                  className={`text-xs font-medium ${
                    needsReorder ? "text-amber-400" : "text-emerald-400"
                  }`}
                >
                  {needsReorder
                    ? "Status: Medium • Reorder recommended soon"
                    : "Status: Optimal"}
                </p>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  Water: {tank.waterLevelMm.toFixed(1)} mm • Temp: {tank.temperatureC}°C
                </p>
              </div>
              <CapacityRing pct={pct} color={color} />
            </div>
          );
        })}
      </div>

      {/* Dip Readings & Reconciliation */}
      <section className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5">
        <h2 className="text-base font-semibold text-slate-50">
          Dip Readings & ATG Reconciliation ({primaryTank.label} — {primaryTank.fuelCode})
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
          <div className="rounded-xl border border-[#1E3350] bg-[#0B1728] p-4">
            <p className="text-xs text-slate-400">Manual Dip</p>
            <p className="mt-1 text-xl font-bold text-slate-100">
              {formatLitres(primaryTank.manualDipLitres)}
            </p>
          </div>
          <div className="rounded-xl border border-[#1E3350] bg-[#0B1728] p-4">
            <p className="text-xs text-slate-400">Digital ATG</p>
            <p className="mt-1 text-xl font-bold text-sky-300">
              {formatLitres(primaryTank.digitalAtgLitres)}
            </p>
          </div>
          <div className="rounded-xl border border-[#1E3350] bg-[#0B1728] p-4">
            <p className="text-xs text-slate-400">Variance</p>
            <p className="mt-1 text-xl font-bold text-emerald-400">
              {dipVariance >= 0 ? `+${dipVariance} L` : `${dipVariance} L`}{" "}
              <span className="text-xs font-medium text-emerald-300">(Normal)</span>
            </p>
          </div>
        </div>
      </section>

      {/* Fuel Deliveries & Logistics */}
      <section className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-50">
            Fuel Deliveries & ATG Verification
          </h2>
          <span className="text-xs text-slate-400">{deliveries.length} recent manifests</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {deliveries.map((del) => (
            <div
              key={del.id}
              className="rounded-xl border border-[#1E3350] bg-[#0B1728] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    {del.deliveredAtLabel} • {del.fuelName}
                  </p>
                  <p className="text-xs text-slate-400">
                    Supplier: {del.supplierName} • Truck #{del.truckNumber} • {del.tankLabel}
                  </p>
                </div>
                {del.status === "en_route" ? (
                  <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                    En Route • {del.etaLabel}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> Received & Verified
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular-nums border-t border-[#1E3350] pt-3">
                <div>
                  <span className="text-slate-400 block">Ordered</span>
                  <span className="font-semibold text-slate-100">
                    {formatLitres(del.orderedLitres)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Net Gained</span>
                  <span className="font-semibold text-emerald-400">
                    +{formatLitres(del.netGainedLitres)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">ATG Variance</span>
                  <span className="font-semibold text-slate-200">
                    {del.varianceLitres} L ({del.variancePct}%)
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Waybill</span>
                  <span className="font-semibold text-sky-300">{del.waybillNumber}</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 tabular-nums">
                Pre-ATG: {formatLitres(del.preDeliveryAtg)} → Post-ATG:{" "}
                {formatLitres(del.postDeliveryAtg)} • Temp: {del.temperatureC}°C • Density:{" "}
                {del.densityGcm3} g/cm³
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Native Modal: Log Manual Dip */}
      <NativeModal
        open={dipModalOpen}
        onClose={() => setDipModalOpen(false)}
        title="Log Manual Tank Dip"
        subtitle="Recorded dips are compared against Digital ATG and logged to the immutable ledger."
      >
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            logManualDip(dipTankId, Number(dipLitres) || 0, Number(dipWater) || 0);
            setDipModalOpen(false);
          }}
        >
          <div>
            <label htmlFor="dip-tank" className="block text-xs font-medium text-slate-300 mb-1">
              Tank
            </label>
            <select
              id="dip-tank"
              value={dipTankId}
              onChange={(e) => setDipTankId(e.target.value)}
              className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100"
            >
              {tanks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label} — {t.fuelName}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dip-litres" className="block text-xs font-medium text-slate-300 mb-1">
                Manual Dip (Litres)
              </label>
              <input
                id="dip-litres"
                type="number"
                min="0"
                step="0.1"
                required
                value={dipLitres}
                onChange={(e) => setDipLitres(e.target.value)}
                className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="dip-water" className="block text-xs font-medium text-slate-300 mb-1">
                Water Level (mm)
              </label>
              <input
                id="dip-water"
                type="number"
                min="0"
                step="0.1"
                required
                value={dipWater}
                onChange={(e) => setDipWater(e.target.value)}
                className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100 tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDipModalOpen(false)}
              className="rounded-xl border border-[#1E3350] px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
            >
              Save Dip Reading
            </button>
          </div>
        </form>
      </NativeModal>

      {/* Native Modal: Log Fuel Delivery */}
      <NativeModal
        open={deliveryModalOpen}
        onClose={() => setDeliveryModalOpen(false)}
        title="Log New Fuel Delivery"
        subtitle="Capture tanker manifest, waybill, density, and post-offload ATG volume."
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            logFuelDelivery({
              tankId: delTankId,
              supplierName: supplier,
              truckNumber: truck,
              waybillNumber: waybill,
              orderedLitres: Number(ordered) || 0,
              postDeliveryAtg: Number(postAtg) || 0,
              temperatureC: Number(temp) || 25,
              densityGcm3: Number(density) || 0.74,
            });
            setDeliveryModalOpen(false);
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="del-tank" className="block text-xs text-slate-300 mb-1">
                Receiving Tank
              </label>
              <select
                id="del-tank"
                value={delTankId}
                onChange={(e) => setDelTankId(e.target.value)}
                className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100"
              >
                {tanks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label} ({t.fuelCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="del-waybill" className="block text-xs text-slate-300 mb-1">
                Waybill #
              </label>
              <input
                id="del-waybill"
                required
                value={waybill}
                onChange={(e) => setWaybill(e.target.value)}
                className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="del-supplier" className="block text-xs text-slate-300 mb-1">
                Supplier / BDC
              </label>
              <input
                id="del-supplier"
                required
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="del-truck" className="block text-xs text-slate-300 mb-1">
                Tanker Truck #
              </label>
              <input
                id="del-truck"
                required
                value={truck}
                onChange={(e) => setTruck(e.target.value)}
                className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="del-ordered" className="block text-xs text-slate-300 mb-1">
                Ordered Litres
              </label>
              <input
                id="del-ordered"
                type="number"
                required
                value={ordered}
                onChange={(e) => setOrdered(e.target.value)}
                className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="del-post" className="block text-xs text-slate-300 mb-1">
                Post-Delivery ATG (L)
              </label>
              <input
                id="del-post"
                type="number"
                required
                value={postAtg}
                onChange={(e) => setPostAtg(e.target.value)}
                className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100 tabular-nums"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="del-temp" className="block text-xs text-slate-300 mb-1">
                Temp (°C)
              </label>
              <input
                id="del-temp"
                type="number"
                step="0.1"
                value={temp}
                onChange={(e) => setTemp(e.target.value)}
                className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="del-density" className="block text-xs text-slate-300 mb-1">
                Density (g/cm³)
              </label>
              <input
                id="del-density"
                type="number"
                step="0.001"
                value={density}
                onChange={(e) => setDensity(e.target.value)}
                className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100 tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeliveryModalOpen(false)}
              className="rounded-xl border border-[#1E3350] px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
            >
              Verify & Record Delivery
            </button>
          </div>
        </form>
      </NativeModal>
    </div>
  );
}
