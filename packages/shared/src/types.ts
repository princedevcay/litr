export type UserRole = "owner" | "manager" | "attendant";

export type FuelCode = "PMS" | "AGO" | "DPK" | "LPG";

export type PaymentMethod = "cash" | "card" | "mobile_money" | "fuel_card" | "credit";

export type PumpStatus = "dispensing" | "idle" | "maintenance" | "offline";

export type ShiftStatus = "open" | "closed" | "reconciled";

export type VarianceSeverity = "ok" | "warning" | "critical";

export interface Organization {
  id: string;
  name: string;
  currency: string;
  volumeVarianceThresholdPct: number;
  cashVarianceThresholdAmount: number;
}

export interface Station {
  id: string;
  organizationId: string;
  name: string;
  code: string;
  city: string;
  activePumps: number;
  totalPumps: number;
  todaySales: number;
  todayLitres: number;
  variancePct: number;
  activeAlerts: number;
  status: "online" | "attention" | "offline";
}

export interface FuelProduct {
  id: string;
  stationId: string;
  code: FuelCode;
  name: string;
  unitPrice: number;
  scheduledPrice?: number;
  scheduledAt?: string;
  lastUpdatedLabel: string;
  activePumpsLabel: string;
}

export interface Pump {
  id: string;
  stationId: string;
  label: string;
  nozzleLabel: string;
  fuelCode: FuelCode;
  fuelName: string;
  status: PumpStatus;
  currentLitres: number;
  currentAmount: number;
  flowRateLpm?: number;
  lastSaleLitres?: number;
  lastSaleAmount?: number;
  electronicTotalizer: number;
  mechanicalTotalizer: number;
}

export interface Tank {
  id: string;
  stationId: string;
  label: string;
  fuelCode: FuelCode;
  fuelName: string;
  currentLitres: number;
  capacityLitres: number;
  reorderLevelLitres: number;
  manualDipLitres: number;
  digitalAtgLitres: number;
  waterLevelMm: number;
  temperatureC: number;
}

export interface AttendantShiftRecord {
  id: string;
  attendantName: string;
  assignedPumpsLabel: string;
  fuelCode: FuelCode;
  salesAmount: number;
  litresSold: number;
  cashAmount: number;
  cardAmount: number;
  mobileMoneyAmount: number;
  varianceAmount: number;
  status: "active" | "reconciled";
}

export interface ShiftSummary {
  id: string;
  stationId: string;
  name: string;
  windowLabel: string;
  status: ShiftStatus;
  attendantsOnDuty: number;
  totalSales: number;
  totalLitres: number;
  totalCashHandover: number;
  varianceAmount: number;
  nextShiftLabel: string;
  checklist: {
    meterReadingsRecorded: boolean;
    cashCountVerified: boolean;
    posReceiptsMatched: boolean;
  };
  attendants: AttendantShiftRecord[];
}

export interface FuelDelivery {
  id: string;
  stationId: string;
  status: "en_route" | "received_verified" | "flagged";
  etaLabel?: string;
  deliveredAtLabel: string;
  fuelCode: FuelCode;
  fuelName: string;
  orderedLitres: number;
  deliveredLitres: number;
  truckNumber: string;
  supplierName: string;
  tankLabel: string;
  preDeliveryAtg: number;
  postDeliveryAtg: number;
  netGainedLitres: number;
  varianceLitres: number;
  variancePct: number;
  waybillNumber: string;
  temperatureC: number;
  densityGcm3: number;
}

export interface SaleTransaction {
  id: string;
  txCode: string;
  stationId: string;
  timeLabel: string;
  pumpLabel: string;
  fuelCode: FuelCode;
  litres: number;
  unitPrice: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
}

export interface OperationalAlert {
  id: string;
  stationId: string;
  severity: "warning" | "critical" | "ok";
  title: string;
  detail: string;
  subDetail?: string;
  timestampLabel: string;
  resolved: boolean;
}

export interface DailyTrendPoint {
  day: string;
  pumpSalesLitres: number;
  tankDrawdownLitres: number;
  revenue: number;
}

export interface HourlyFlowPoint {
  hour: string;
  litres: number;
}
