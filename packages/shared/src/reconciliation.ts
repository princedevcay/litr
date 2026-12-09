import type { VarianceSeverity } from "./types";

export interface ShiftReconciliationInput {
  pumpDispensedLitres: number;
  openingTankDipLitres: number;
  deliveriesLitres: number;
  closingTankDipLitres: number;
  expectedRevenue: number;
  collectedRevenue: number;
  volumeThresholdPct?: number;
  cashThresholdAmount?: number;
}

export interface ShiftReconciliationResult {
  tankDrawdownLitres: number;
  volumeVarianceLitres: number;
  volumeVariancePct: number;
  cashVarianceAmount: number;
  severity: VarianceSeverity;
}

export function computeShiftReconciliation(
  input: ShiftReconciliationInput
): ShiftReconciliationResult {
  const volumeThresholdPct = input.volumeThresholdPct ?? 0.5;
  const cashThresholdAmount = input.cashThresholdAmount ?? 50;

  const tankDrawdownLitres =
    input.openingTankDipLitres +
    input.deliveriesLitres -
    input.closingTankDipLitres;

  const volumeVarianceLitres = Number(
    (input.pumpDispensedLitres - tankDrawdownLitres).toFixed(2)
  );

  const volumeVariancePct =
    input.pumpDispensedLitres > 0
      ? Number(
          ((volumeVarianceLitres / input.pumpDispensedLitres) * 100).toFixed(2)
        )
      : 0;

  const cashVarianceAmount = Number(
    (input.collectedRevenue - input.expectedRevenue).toFixed(2)
  );

  const absVolPct = Math.abs(volumeVariancePct);
  const absCash = Math.abs(cashVarianceAmount);

  let severity: VarianceSeverity = "ok";
  if (absVolPct > volumeThresholdPct * 2 || absCash > cashThresholdAmount * 2) {
    severity = "critical";
  } else if (absVolPct > volumeThresholdPct || absCash > cashThresholdAmount) {
    severity = "warning";
  }

  return {
    tankDrawdownLitres: Number(tankDrawdownLitres.toFixed(2)),
    volumeVarianceLitres,
    volumeVariancePct,
    cashVarianceAmount,
    severity,
  };
}

export function formatCurrency(amount: number, currency = "GHS"): string {
  const symbolMap: Record<string, string> = {
    GHS: "GH₵",
    USD: "$",
    NGN: "₦",
    KES: "KSh ",
  };
  const symbol = symbolMap[currency] ?? `${currency} `;
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

export function formatLitres(litres: number, decimals = 0): string {
  return `${litres.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} L`;
}

export function getTankCapacityPct(current: number, capacity: number): number {
  if (capacity <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((current / capacity) * 100)));
}
