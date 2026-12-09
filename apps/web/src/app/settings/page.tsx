"use client";

import React, { useState } from "react";
import { Gauge, RefreshCw, ShieldAlert } from "lucide-react";
import { formatCurrency, formatLitres, type FuelProduct } from "@litr/shared";
import { useLitrStore } from "@/components/LitrStoreProvider";
import { NativeModal } from "@/components/NativeModal";

export default function SettingsPage() {
  const { organization, activeStation, fuelProducts, pumps, updateFuelPrice } =
    useLitrStore();

  const [editingProduct, setEditingProduct] = useState<FuelProduct | null>(null);
  const [newPrice, setNewPrice] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");

  const openPriceModal = (product: FuelProduct) => {
    setEditingProduct(product);
    setNewPrice(String(product.unitPrice));
    setScheduledTime("");
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">
          Owner Price & Nozzle Configuration
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
          Price & Pump Settings
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {activeStation.name} • Every price change is written to the immutable audit ledger.
        </p>
      </div>

      {/* Fuel Price Management */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {fuelProducts.map((prod) => (
          <div
            key={prod.id}
            className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-100">{prod.name}</p>
                <p className="mt-2 text-2xl font-bold text-slate-50 tabular-nums">
                  {formatCurrency(prod.unitPrice, organization.currency)}
                  <span className="text-xs font-normal text-slate-400"> / Litre</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => openPriceModal(prod)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/25"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Quick Update
              </button>
            </div>

            <div className="space-y-1 text-xs text-slate-400 border-t border-[#1E3350] pt-3">
              <p>Last updated: {prod.lastUpdatedLabel}</p>
              <p className="text-emerald-400">{prod.activePumpsLabel}</p>
              {prod.scheduledPrice && (
                <p className="text-amber-300 tabular-nums">
                  Scheduled change: {formatCurrency(prod.scheduledPrice, organization.currency)} (
                  {prod.scheduledAt})
                </p>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* Pump Meter Totalizers */}
      <section className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gauge className="h-4 w-4 text-sky-400" />
            <h2 className="text-base font-semibold text-slate-50">
              Pump Meter Totalizers (Electronic vs Mechanical)
            </h2>
          </div>
          <span className="text-xs text-slate-400">Tamper-check calibration</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          {pumps.map((p) => {
            const diff = p.electronicTotalizer - p.mechanicalTotalizer;
            return (
              <div
                key={p.id}
                className="rounded-xl border border-[#1E3350] bg-[#0B1728] p-4 space-y-2"
              >
                <p className="text-sm font-semibold text-slate-100">
                  {p.label} {p.nozzleLabel} ({p.fuelCode})
                </p>
                <div className="text-xs space-y-1 text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Electronic</span>
                    <span>{formatLitres(p.electronicTotalizer)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Mechanical</span>
                    <span>{formatLitres(p.mechanicalTotalizer)}</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#1E3350] flex items-center justify-between text-xs">
                  <span className="text-slate-400">Variance</span>
                  <span
                    className={`font-semibold ${
                      diff === 0 ? "text-emerald-400" : "text-amber-300"
                    }`}
                  >
                    {diff >= 0 ? `+${diff} L` : `${diff} L`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="rounded-xl border border-[#1E3350] bg-[#0B1728] p-4 flex items-start gap-3 text-xs text-slate-400">
        <ShieldAlert className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
        <p>
          <strong>Role Boundary (CTL-AUTHZ-001):</strong> In production Supabase RLS, only{" "}
          <strong className="text-slate-200">Organization Owners</strong> can update fuel unit
          prices or recalibrate nozzle totalizers. Station Managers and Pump Attendants have
          read-only access to pricing.
        </p>
      </div>

      {/* Native Modal: Quick Update Fuel Price */}
      <NativeModal
        open={Boolean(editingProduct)}
        onClose={() => setEditingProduct(null)}
        title={`Update ${editingProduct?.name ?? "Fuel"} Price`}
        subtitle="Apply immediately or schedule an effective time (e.g. 00:00)."
      >
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!editingProduct) return;
            const parsed = Number(newPrice);
            if (parsed > 0) {
              updateFuelPrice(
                editingProduct.id,
                parsed,
                scheduledTime.trim() || undefined
              );
            }
            setEditingProduct(null);
          }}
        >
          <div>
            <label htmlFor="unit-price" className="block text-xs font-medium text-slate-300 mb-1">
              New Unit Price ({organization.currency} / Litre)
            </label>
            <input
              id="unit-price"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100 tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="sched-time" className="block text-xs font-medium text-slate-300 mb-1">
              Scheduled Time (Optional — leave blank to apply now)
            </label>
            <input
              id="sched-time"
              type="text"
              placeholder="e.g. 00:00"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3 py-2 text-sm text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingProduct(null)}
              className="rounded-xl border border-[#1E3350] px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
            >
              Save Price Change
            </button>
          </div>
        </form>
      </NativeModal>
    </div>
  );
}
