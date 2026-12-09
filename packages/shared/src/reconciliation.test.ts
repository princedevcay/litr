import test from "node:test";
import assert from "node:assert/strict";
import { computeShiftReconciliation, formatCurrency } from "./reconciliation.ts";
import {
  pumpReadingInputSchema,
  validateEvidenceFileMeta,
  MAX_EVIDENCE_FILE_BYTES,
} from "./schemas.ts";

test("computeShiftReconciliation flags ok, warning, and critical variances accurately", () => {
  const ok = computeShiftReconciliation({
    pumpDispensedLitres: 10_000,
    openingTankDipLitres: 20_000,
    deliveriesLitres: 0,
    closingTankDipLitres: 10_005, // 9,995 drawdown -> +5L (+0.05%)
    expectedRevenue: 148_000,
    collectedRevenue: 148_000,
  });
  assert.equal(ok.severity, "ok");
  assert.equal(ok.volumeVarianceLitres, 5);
  assert.equal(ok.volumeVariancePct, 0.05);

  const warning = computeShiftReconciliation({
    pumpDispensedLitres: 10_000,
    openingTankDipLitres: 20_000,
    deliveriesLitres: 0,
    closingTankDipLitres: 9_930, // 10,070 drawdown -> -70L (-0.70%)
    expectedRevenue: 148_000,
    collectedRevenue: 148_000,
  });
  assert.equal(warning.severity, "warning");

  const criticalCash = computeShiftReconciliation({
    pumpDispensedLitres: 10_000,
    openingTankDipLitres: 20_000,
    deliveriesLitres: 0,
    closingTankDipLitres: 10_000,
    expectedRevenue: 148_000,
    collectedRevenue: 147_800, // -200 GHS cash shortage (> 2x 50 GHS)
  });
  assert.equal(criticalCash.severity, "critical");
  assert.equal(criticalCash.cashVarianceAmount, -200);
});

test("CTL-INP-001 abuse case: rejects inverted or negative pump meter readings", () => {
  const inverted = pumpReadingInputSchema.safeParse({
    shiftId: "11111111-1111-4111-8111-111111111111",
    pumpId: "22222222-2222-4222-8222-222222222222",
    openingMeter: 5000,
    closingMeter: 4990, // tampered backwards
    unitPrice: 14.8,
    idempotencyKey: "33333333-3333-4333-8333-333333333333",
  });
  assert.equal(inverted.success, false);

  const negative = pumpReadingInputSchema.safeParse({
    shiftId: "11111111-1111-4111-8111-111111111111",
    pumpId: "22222222-2222-4222-8222-222222222222",
    openingMeter: -10,
    closingMeter: 100,
    unitPrice: 14.8,
    idempotencyKey: "33333333-3333-4333-8333-333333333333",
  });
  assert.equal(negative.success, false);
});

test("CTL-FILE-001 abuse case: rejects disallowed MIME types and >5MB files", () => {
  assert.equal(validateEvidenceFileMeta("image/jpeg", 1024 * 500).valid, true);
  assert.equal(validateEvidenceFileMeta("application/pdf", MAX_EVIDENCE_FILE_BYTES).valid, true);
  assert.equal(validateEvidenceFileMeta("text/html", 512).valid, false);
  assert.equal(validateEvidenceFileMeta("application/x-msdownload", 512).valid, false);
  assert.equal(
    validateEvidenceFileMeta("image/png", MAX_EVIDENCE_FILE_BYTES + 1).valid,
    false
  );
});

test("formatCurrency renders GHS and USD cleanly", () => {
  assert.equal(formatCurrency(214250.8, "GHS"), "GH₵214,250.80");
  assert.equal(formatCurrency(-50, "GHS"), "-GH₵50.00");
  assert.equal(formatCurrency(14250.8, "USD"), "$14,250.80");
});
