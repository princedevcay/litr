"use client";

import React, { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import {
  DEMO_PAYMENT_SPLIT,
  formatCurrency,
  formatLitres,
  type FuelCode,
} from "@litr/shared";
import { useLitrStore } from "@/components/LitrStoreProvider";

export default function SalesPage() {
  const { organization, activeStation, shifts, transactions } = useLitrStore();
  const [search, setSearch] = useState("");
  const [fuelFilter, setFuelFilter] = useState<"ALL" | FuelCode>("ALL");

  const filteredTx = useMemo(() => {
    return transactions.filter((tx) => {
      const matchFuel = fuelFilter === "ALL" || tx.fuelCode === fuelFilter;
      const q = search.trim().toLowerCase();
      const matchQuery =
        !q ||
        tx.txCode.toLowerCase().includes(q) ||
        tx.pumpLabel.toLowerCase().includes(q) ||
        tx.paymentMethod.toLowerCase().includes(q);
      return matchFuel && matchQuery;
    });
  }, [transactions, fuelFilter, search]);

  const exportCsv = () => {
    const header = "TxCode,Time,Pump,Fuel,Litres,UnitPrice,Total,PaymentMethod\n";
    const rows = filteredTx
      .map(
        (t) =>
          `${t.txCode},${t.timeLabel},${t.pumpLabel},${t.fuelCode},${t.litres},${t.unitPrice},${t.totalAmount},${t.paymentMethod}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `litr-sales-${activeStation.code.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">
            Daily Sales & Live Transaction Ledger
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
            Sales & Daily Shift Summary
          </h1>
          <p className="mt-1 text-sm text-slate-400">{activeStation.name}</p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400"
        >
          <Download className="h-4 w-4" />
          Export Transaction CSV
        </button>
      </div>

      {/* Revenue + Payment Split + Shift Reconciliation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs text-slate-400">Today&apos;s Revenue</p>
            <p className="mt-2 text-3xl font-bold text-slate-50 tabular-nums">
              {formatCurrency(activeStation.todaySales, organization.currency)}
            </p>
            <p className="mt-1 text-sm font-semibold text-sky-300 tabular-nums">
              {formatLitres(activeStation.todayLitres)}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#1E3350] grid grid-cols-2 gap-2 text-xs tabular-nums">
            <div>
              <span className="text-slate-400 block">Transactions</span>
              <span className="font-semibold text-slate-100">342 sales</span>
            </div>
            <div>
              <span className="text-slate-400 block">Avg Ticket</span>
              <span className="font-semibold text-slate-100">
                {formatCurrency(activeStation.todaySales / 342, organization.currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Methods Donut */}
        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5">
          <h2 className="text-sm font-semibold text-slate-100 mb-4">Payment Methods</h2>
          <div className="flex items-center gap-6">
            <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0 -rotate-90" aria-hidden="true">
              <circle cx="60" cy="60" r="42" fill="none" stroke="#0EA5E9" strokeWidth="18" strokeDasharray="118.7 264" strokeDashoffset="0" />
              <circle cx="60" cy="60" r="42" fill="none" stroke="#94A3B8" strokeWidth="18" strokeDasharray="92.4 264" strokeDashoffset="-118.7" />
              <circle cx="60" cy="60" r="42" fill="none" stroke="#F59E0B" strokeWidth="18" strokeDasharray="52.8 264" strokeDashoffset="-211.1" />
            </svg>
            <div className="flex-1 space-y-2.5 text-xs">
              {DEMO_PAYMENT_SPLIT.map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-slate-300">
                    <span
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.method}
                  </span>
                  <span className="font-semibold text-slate-100 tabular-nums">{item.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Shift Reconciliation */}
        <div className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-100">Shift Reconciliation</h2>
          {shifts.map((sh) => (
            <div
              key={sh.id}
              className="rounded-xl border border-[#1E3350] bg-[#0B1728] p-3 flex items-center justify-between gap-2"
            >
              <div>
                <p className="text-xs font-semibold text-slate-100">
                  {sh.name} ({sh.windowLabel})
                </p>
                <p className="text-sm font-bold text-slate-50 tabular-nums mt-0.5">
                  {formatCurrency(sh.totalSales, organization.currency)}
                </p>
              </div>
              <span
                className={`text-xs font-semibold ${
                  sh.status === "reconciled" ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {sh.status === "reconciled" ? "Reconciled ✓" : "Active"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Live Transaction Stream */}
      <section className="rounded-2xl border border-[#1E3350] bg-[#101E33] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Tx #, pump, or payment method..."
              aria-label="Search transactions"
              className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] pl-9 pr-3 py-2 text-sm text-slate-100 placeholder:text-slate-500"
            />
          </div>
          <div className="flex items-center gap-2">
            {(["ALL", "PMS", "AGO"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setFuelFilter(code)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  fuelFilter === code
                    ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                    : "border border-[#1E3350] bg-[#0B1728] text-slate-400 hover:text-slate-100"
                }`}
              >
                {code === "ALL" ? "All Pumps" : code}
              </button>
            ))}
          </div>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="tx-table-caption"
          className="litr-table-region"
        >
          <table className="w-full text-left border-collapse text-sm tabular-nums">
            <caption id="tx-table-caption" className="sr-only">
              Live station fuel sale transactions
            </caption>
            <thead>
              <tr className="border-b border-[#1E3350] text-xs uppercase tracking-wider text-slate-400">
                <th scope="col" className="py-3 pr-4">Tx #</th>
                <th scope="col" className="py-3 px-4">Time</th>
                <th scope="col" className="py-3 px-4">Pump / Fuel</th>
                <th scope="col" className="py-3 px-4">Volume</th>
                <th scope="col" className="py-3 px-4">Payment</th>
                <th scope="col" className="py-3 pl-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3350]/70">
              {filteredTx.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#152742]/50">
                  <th scope="row" className="py-3 pr-4 font-semibold text-sky-300">
                    {tx.txCode}
                  </th>
                  <td className="py-3 px-4 text-slate-400">{tx.timeLabel}</td>
                  <td className="py-3 px-4 text-slate-100">
                    {tx.pumpLabel} ({tx.fuelCode})
                  </td>
                  <td className="py-3 px-4 text-slate-200">
                    {formatLitres(tx.litres, 1)}
                  </td>
                  <td className="py-3 px-4 capitalize text-slate-300">
                    {tx.paymentMethod.replace("_", " ")}
                  </td>
                  <td className="py-3 pl-4 text-right font-semibold text-slate-50">
                    {formatCurrency(tx.totalAmount, organization.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
