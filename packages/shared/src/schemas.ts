import { z } from "zod";

export const fuelCodeSchema = z.enum(["PMS", "AGO", "DPK", "LPG"]);
export const paymentMethodSchema = z.enum([
  "cash",
  "card",
  "mobile_money",
  "fuel_card",
  "credit",
]);

export const pumpReadingInputSchema = z
  .object({
    shiftId: z.string().uuid(),
    pumpId: z.string().uuid(),
    openingMeter: z.number().nonnegative(),
    closingMeter: z.number().nonnegative(),
    unitPrice: z.number().positive(),
    idempotencyKey: z.string().uuid(),
  })
  .refine((data) => data.closingMeter >= data.openingMeter, {
    message: "Closing meter reading cannot be less than opening meter reading",
    path: ["closingMeter"],
  });

export const manualDipInputSchema = z.object({
  stationId: z.string().min(1),
  tankId: z.string().min(1),
  manualDipLitres: z.number().nonnegative().max(500_000),
  waterLevelMm: z.number().nonnegative().max(100).default(0),
  notes: z.string().max(500).optional(),
});

export const fuelDeliveryInputSchema = z.object({
  stationId: z.string().min(1),
  tankId: z.string().min(1),
  supplierName: z.string().min(2).max(120),
  truckNumber: z.string().min(2).max(40),
  waybillNumber: z.string().min(2).max(60),
  orderedLitres: z.number().positive().max(100_000),
  preDeliveryAtg: z.number().nonnegative().max(500_000),
  postDeliveryAtg: z.number().nonnegative().max(500_000),
  temperatureC: z.number().min(-10).max(60),
  densityGcm3: z.number().min(0.4).max(1.2),
  idempotencyKey: z.string().uuid().optional(),
});

export const fuelPriceUpdateSchema = z.object({
  productId: z.string().min(1),
  newUnitPrice: z.number().positive().max(1000),
  effectiveAt: z.string().datetime().optional(),
});

export const shiftCloseInputSchema = z.object({
  shiftId: z.string().min(1),
  cashCollected: z.number().nonnegative(),
  cardCollected: z.number().nonnegative(),
  mobileMoneyCollected: z.number().nonnegative(),
  creditSales: z.number().nonnegative().default(0),
  meterReadingsRecorded: z.literal(true),
  cashCountVerified: z.literal(true),
  posReceiptsMatched: z.literal(true),
  idempotencyKey: z.string().uuid(),
});

export const ALLOWED_EVIDENCE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const MAX_EVIDENCE_FILE_BYTES = 5 * 1024 * 1024; // 5MB (CTL-FILE-001)

export function validateEvidenceFileMeta(mimeType: string, sizeBytes: number): {
  valid: boolean;
  reason?: string;
} {
  if (!(ALLOWED_EVIDENCE_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return {
      valid: false,
      reason: "Only JPEG, PNG, WebP, or PDF files are permitted.",
    };
  }
  if (sizeBytes <= 0 || sizeBytes > MAX_EVIDENCE_FILE_BYTES) {
    return {
      valid: false,
      reason: "File size must be between 1 byte and 5 MB.",
    };
  }
  return { valid: true };
}
