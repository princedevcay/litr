import React, { createContext, useContext, useState } from "react";
import {
  DEMO_ALERTS,
  DEMO_DELIVERIES,
  DEMO_FUEL_PRODUCTS,
  DEMO_ORGANIZATION,
  DEMO_PUMPS,
  DEMO_SHIFTS,
  DEMO_STATIONS,
  DEMO_TANKS,
  DEMO_TRANSACTIONS,
  type FuelDelivery,
  type FuelProduct,
  type OperationalAlert,
  type Organization,
  type Pump,
  type SaleTransaction,
  type ShiftSummary,
  type Station,
  type Tank,
} from "@litr/shared";

interface MobileStoreValue {
  organization: Organization;
  station: Station;
  pumps: Pump[];
  tanks: Tank[];
  shifts: ShiftSummary[];
  deliveries: FuelDelivery[];
  transactions: SaleTransaction[];
  alerts: OperationalAlert[];
  fuelProducts: FuelProduct[];
  toast: string | null;
  clearToast: () => void;
  logManualDip: (tankId: string, manualDipLitres: number, waterLevelMm: number) => void;
  logFuelDelivery: (payload: {
    tankId: string;
    supplierName: string;
    truckNumber: string;
    waybillNumber: string;
    orderedLitres: number;
    postDeliveryAtg: number;
    temperatureC: number;
    densityGcm3: number;
  }) => void;
  updateFuelPrice: (productId: string, newPrice: number, scheduledAt?: string) => void;
  approveShiftHandover: (shiftId: string) => void;
  runInventoryAudit: () => void;
}

const MobileStoreContext = createContext<MobileStoreValue | null>(null);

export function MobileStoreProvider({ children }: { children: React.ReactNode }) {
  const [tanks, setTanks] = useState<Tank[]>(DEMO_TANKS);
  const [deliveries, setDeliveries] = useState<FuelDelivery[]>(DEMO_DELIVERIES);
  const [fuelProducts, setFuelProducts] = useState<FuelProduct[]>(DEMO_FUEL_PRODUCTS);
  const [shifts, setShifts] = useState<ShiftSummary[]>(DEMO_SHIFTS);
  const [alerts, setAlerts] = useState<OperationalAlert[]>(DEMO_ALERTS);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3500);
  };

  const logManualDip = (tankId: string, manualDipLitres: number, waterLevelMm: number) => {
    setTanks((prev) =>
      prev.map((t) =>
        t.id === tankId
          ? { ...t, manualDipLitres, currentLitres: manualDipLitres, waterLevelMm }
          : t
      )
    );
    showToast("Manual dip logged & reconciled against ATG.");
  };

  const logFuelDelivery = (payload: {
    tankId: string;
    supplierName: string;
    truckNumber: string;
    waybillNumber: string;
    orderedLitres: number;
    postDeliveryAtg: number;
    temperatureC: number;
    densityGcm3: number;
  }) => {
    const tank = tanks.find((t) => t.id === payload.tankId) ?? tanks[0];
    const preDeliveryAtg = tank.digitalAtgLitres;
    const netGained = Math.max(0, payload.postDeliveryAtg - preDeliveryAtg);
    const varianceLitres = Number((netGained - payload.orderedLitres).toFixed(1));
    const variancePct =
      payload.orderedLitres > 0
        ? Number(((varianceLitres / payload.orderedLitres) * 100).toFixed(2))
        : 0;

    const entry: FuelDelivery = {
      id: `del-${Date.now()}`,
      stationId: DEMO_STATIONS[0].id,
      status: Math.abs(variancePct) > 0.5 ? "flagged" : "received_verified",
      deliveredAtLabel: "Just now",
      fuelCode: tank.fuelCode,
      fuelName: tank.fuelName,
      orderedLitres: payload.orderedLitres,
      deliveredLitres: payload.orderedLitres,
      truckNumber: payload.truckNumber,
      supplierName: payload.supplierName,
      tankLabel: tank.label,
      preDeliveryAtg,
      postDeliveryAtg: payload.postDeliveryAtg,
      netGainedLitres: netGained,
      varianceLitres,
      variancePct,
      waybillNumber: payload.waybillNumber,
      temperatureC: payload.temperatureC,
      densityGcm3: payload.densityGcm3,
    };

    setDeliveries((prev) => [entry, ...prev]);
    setTanks((prev) =>
      prev.map((t) =>
        t.id === tank.id
          ? {
              ...t,
              currentLitres: payload.postDeliveryAtg,
              digitalAtgLitres: payload.postDeliveryAtg,
              manualDipLitres: payload.postDeliveryAtg,
            }
          : t
      )
    );
    showToast(`Delivery ${payload.waybillNumber} verified (${variancePct}% variance).`);
  };

  const updateFuelPrice = (productId: string, newPrice: number, scheduledAt?: string) => {
    setFuelProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? scheduledAt
            ? { ...p, scheduledPrice: newPrice, scheduledAt }
            : { ...p, unitPrice: newPrice, lastUpdatedLabel: "Just now", scheduledPrice: undefined }
          : p
      )
    );
    showToast(scheduledAt ? `Price change scheduled (${scheduledAt}).` : "Fuel price updated.");
  };

  const approveShiftHandover = (shiftId: string) => {
    setShifts((prev) =>
      prev.map((s) =>
        s.id === shiftId
          ? {
              ...s,
              status: "reconciled",
              attendants: s.attendants.map((a) => ({ ...a, status: "reconciled" })),
            }
          : s
      )
    );
    showToast("Shift handover approved & locked.");
  };

  const runInventoryAudit = () => {
    setAlerts((prev) => [
      {
        id: `al-audit-${Date.now()}`,
        stationId: DEMO_STATIONS[0].id,
        severity: "ok",
        title: "Automated Inventory Audit Passed",
        detail: "All pump totalizers, tank dips, and shift ledgers verified — 0.00% loss.",
        timestampLabel: "Just now",
        resolved: true,
      },
      ...prev,
    ]);
    showToast("Inventory audit passed — 0.00% unexplained loss.");
  };

  return (
    <MobileStoreContext.Provider
      value={{
        organization: DEMO_ORGANIZATION,
        station: DEMO_STATIONS[0],
        pumps: DEMO_PUMPS,
        tanks,
        shifts,
        deliveries,
        transactions: DEMO_TRANSACTIONS,
        alerts,
        fuelProducts,
        toast,
        clearToast: () => setToast(null),
        logManualDip,
        logFuelDelivery,
        updateFuelPrice,
        approveShiftHandover,
        runInventoryAudit,
      }}
    >
      {children}
    </MobileStoreContext.Provider>
  );
}

export function useMobileStore() {
  const ctx = useContext(MobileStoreContext);
  if (!ctx) throw new Error("useMobileStore must be used inside MobileStoreProvider");
  return ctx;
}
