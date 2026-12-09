"use client";

import React from "react";
import { CheckCircle2, Clock, Lock, Users } from "lucide-react";
import { formatCurrency, formatLitres } from "@litr/shared";
import { useLitrStore } from "@/components/LitrStoreProvider";

export default function ShiftsPage() {
  const { organization, activeStation, shifts, approveShiftHandover } =
    useLitrStore();

  const activeShift = shifts[0];
  const isLocked = activeShift.status === "reconciled";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">
          Shift & Attendant Management
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
          Attendants, Nozzle Allocation & Handover
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {activeStation.name} • {activeShift.name} ({activeShift.windowLabel})
        </p>
      </div>

      {/* 3-KPI Shift Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5">
          <p className="text-xs text-slate-400">Attendants On-Duty</p>
          <p className="mt-2 text-2xl font-bold text-slate-50 flex items-center gap-2">
            <Users className="h-5 w-5 text-sky-400" />
            {activeShift.attendantsOnDuty}
          </p>
        </div>
        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5">
          <p className="text-xs text-slate-400">Total Shift Sales</p>
          <p className="mt-2 text-2xl font-bold text-slate-50">
            {formatCurrency(activeShift.totalSales, organization.currency)}
          </p>
          <p className="mt-1 text-xs text-sky-300">
            {formatLitres(activeShift.totalLitres)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5">
          <p className="text-xs text-slate-400">Cash Variance</p>
          <p className="mt-2 text-2xl font-bold text-emerald-400">
            {formatCurrency(activeShift.varianceAmount, organization.currency)}
          </p>
          <p className="mt-1 text-xs text-emerald-300">No discrepancies</p>
        </div>
      </div>

      {/* Attendant Performance & Nozzle Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-50">
            Attendant Performance & Nozzle Allocation
          </h2>
          {activeShift.attendants.map((att) => (
            <div
              key={att.id}
              className="rounded-xl border border-[#1E3350] bg-[#0B1728] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-100">
                  {att.attendantName} • {att.assignedPumpsLabel}
                </p>
                <p className="text-xs text-slate-300 tabular-nums">
                  Sales: <strong>{formatCurrency(att.salesAmount, organization.currency)}</strong> (
                  {formatLitres(att.litresSold)})
                </p>
                <p className="text-xs text-slate-400 tabular-nums">
                  Cash: {formatCurrency(att.cashAmount, organization.currency)} • Card/POS:{" "}
                  {formatCurrency(att.cardAmount, organization.currency)} • MoMo:{" "}
                  {formatCurrency(att.mobileMoneyAmount, organization.currency)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {att.status === "reconciled" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Reconciled
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
                    <Clock className="h-3.5 w-3.5" /> Active
                  </span>
                )}
              </div>
            </div>
          ))}
        </section>

        {/* Shift Handover & Cash-Up */}
        <section className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-50">
              Shift Handover & Cash-Up
            </h2>

            <div className="space-y-2 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-400">Total Cash Handover</span>
                <span className="font-semibold text-slate-100">
                  {formatCurrency(activeShift.totalCashHandover, organization.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Variance Check</span>
                <span className="font-semibold text-emerald-400">
                  {formatCurrency(activeShift.varianceAmount, organization.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Next Shift</span>
                <span className="text-slate-200">{activeShift.nextShiftLabel}</span>
              </div>
            </div>

            <div className="border-t border-[#1E3350] pt-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Handover Checklist
              </p>
              {[
                { label: "Meter readings recorded", done: activeShift.checklist.meterReadingsRecorded },
                { label: "Cash count verified", done: activeShift.checklist.cashCountVerified },
                { label: "POS receipts matched", done: activeShift.checklist.posReceiptsMatched },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">{item.label}</span>
                  <CheckCircle2
                    className={`h-4 w-4 ${item.done ? "text-emerald-400" : "text-slate-600"}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => approveShiftHandover(activeShift.id)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
          >
            {isLocked ? (
              <>
                <Lock className="h-4 w-4" /> Reconciled & Locked (Re-verify)
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" /> Approve Handover & End Shift
              </>
            )}
          </button>
        </section>
      </div>
    </div>
  );
}
