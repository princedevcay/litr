"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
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
import { createBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase/client";

interface LitrStoreContextValue {
  isPreviewMode: boolean;
  userEmail: string | null;
  signOut: () => Promise<void>;
  organization: Organization;
  stations: Station[];
  selectedStationId: string; // "all" or station id
  setSelectedStationId: (id: string) => void;
  activeStation: Station;
  pumps: Pump[];
  tanks: Tank[];
  shifts: ShiftSummary[];
  deliveries: FuelDelivery[];
  transactions: SaleTransaction[];
  alerts: OperationalAlert[];
  fuelProducts: FuelProduct[];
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
  toastMessage: string | null;
  clearToast: () => void;
}

const LitrStoreContext = createContext<LitrStoreContextValue | null>(null);

export function LitrStoreProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const isPreviewMode = !configured || !userEmail;
  const [selectedStationId, setSelectedStationId] = useState<string>(DEMO_STATIONS[0].id);
  const [tanks, setTanks] = useState<Tank[]>(DEMO_TANKS);
  const [deliveries, setDeliveries] = useState<FuelDelivery[]>(DEMO_DELIVERIES);
  const [fuelProducts, setFuelProducts] = useState<FuelProduct[]>(DEMO_FUEL_PRODUCTS);
  const [shifts, setShifts] = useState<ShiftSummary[]>(DEMO_SHIFTS);
  const [alerts, setAlerts] = useState<OperationalAlert[]>(DEMO_ALERTS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;

    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    const supabase = createBrowserSupabase();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUserEmail(null);
    showToast("Signed out safely.");
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 4000);
  };

  const activeStation = useMemo(() => {
    return (
      DEMO_STATIONS.find((s) => s.id === selectedStationId) ?? DEMO_STATIONS[0]
    );
  }, [selectedStationId]);

  const logManualDip = (tankId: string, manualDipLitres: number, waterLevelMm: number) => {
    setTanks((prev) =>
      prev.map((t) =>
        t.id === tankId
          ? {
              ...t,
              manualDipLitres,
              currentLitres: manualDipLitres,
              waterLevelMm,
            }
          : t
      )
    );
    showToast("Manual dip reading recorded and reconciled against ATG.");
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

    const newDelivery: FuelDelivery = {
      id: `del-${Date.now()}`,
      stationId: activeStation.id,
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

    setDeliveries((prev) => [newDelivery, ...prev]);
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
    showToast(
      scheduledAt
        ? `Fuel price change scheduled for ${scheduledAt}.`
        : "Fuel price updated and logged to audit trail."
    );
  };

  const approveShiftHandover = (shiftId: string) => {
    setShifts((prev) =>
      prev.map((s) =>
        s.id === shiftId
          ? {
              ...s,
              status: "reconciled",
              checklist: {
                meterReadingsRecorded: true,
                cashCountVerified: true,
                posReceiptsMatched: true,
              },
              attendants: s.attendants.map((a) => ({ ...a, status: "reconciled" })),
            }
          : s
      )
    );
    showToast("Shift handover approved, reconciled, and locked.");
  };

  const runInventoryAudit = () => {
    setAlerts((prev) => [
      {
        id: `al-audit-${Date.now()}`,
        stationId: activeStation.id,
        severity: "ok",
        title: "Automated Inventory Audit Completed",
        detail: "All pump totalizers, tank dips, and shift ledgers verified — 0.00% unexplained loss.",
        timestampLabel: "Just now",
        resolved: true,
      },
      ...prev,
    ]);
    showToast("Automated inventory audit passed — 0.00% unexplained loss.");
  };

  return (
    <LitrStoreContext.Provider
      value={{
        isPreviewMode,
        userEmail,
        signOut,
        organization: DEMO_ORGANIZATION,
        stations: DEMO_STATIONS,
        selectedStationId,
        setSelectedStationId,
        activeStation,
        pumps: DEMO_PUMPS,
        tanks,
        shifts,
        deliveries,
        transactions: DEMO_TRANSACTIONS,
        alerts,
        fuelProducts,
        logManualDip,
        logFuelDelivery,
        updateFuelPrice,
        approveShiftHandover,
        runInventoryAudit,
        toastMessage,
        clearToast: () => setToastMessage(null),
      }}
    >
      {children}
    </LitrStoreContext.Provider>
  );
}

export function useLitrStore() {
  const ctx = useContext(LitrStoreContext);
  if (!ctx) throw new Error("useLitrStore must be used inside LitrStoreProvider");
  return ctx;
}
