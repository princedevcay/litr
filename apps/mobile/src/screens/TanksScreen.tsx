import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { formatLitres, getTankCapacityPct } from "@litr/shared";
import { CapacityRingSvg, TankCylinderSvg } from "../components/SvgVisuals";
import { MobileModal } from "../components/MobileModal";
import { useMobileStore } from "../context/MobileStoreContext";
import { COLORS } from "../theme";

export function TanksScreen() {
  const { tanks, deliveries, logManualDip, logFuelDelivery } = useMobileStore();
  const [subTab, setSubTab] = useState<"tanks" | "deliveries">("tanks");
  const [dipOpen, setDipOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);

  const [dipTankId, setDipTankId] = useState(tanks[0]?.id ?? "tank-1");
  const [dipLitres, setDipLitres] = useState("18445");
  const [dipWater, setDipWater] = useState("0.0");

  const [delWaybill, setDelWaybill] = useState("WB-2026-0950");
  const [delTruck, setDelTruck] = useState("GH-8842-23");
  const [delOrdered, setDelOrdered] = useState("15000");
  const [delPostAtg, setDelPostAtg] = useState("24200");

  const tank1 = tanks[0];
  const variance = tank1.digitalAtgLitres - tank1.manualDipLitres;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      {/* Sub-Menu Switcher */}
      <View style={styles.segmentWrap}>
        <Pressable
          onPress={() => setSubTab("tanks")}
          style={[styles.segmentBtn, subTab === "tanks" && styles.segmentBtnActive]}
        >
          <Text style={[styles.segmentText, subTab === "tanks" && styles.segmentTextActive]}>
            Fuel Stock & Tanks
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setSubTab("deliveries")}
          style={[styles.segmentBtn, subTab === "deliveries" && styles.segmentBtnActive]}
        >
          <Text style={[styles.segmentText, subTab === "deliveries" && styles.segmentTextActive]}>
            Deliveries & ATG
          </Text>
        </Pressable>
      </View>

      {subTab === "tanks" ? (
        <>
          <View>
            <Text style={styles.title}>Fuel Stock & Tanks</Text>
            <Text style={styles.subtitle}>Real-time Tank Volume</Text>
          </View>

          {tanks.map((tank) => {
            const pct = getTankCapacityPct(tank.currentLitres, tank.capacityLitres);
            const low = tank.currentLitres <= tank.reorderLevelLitres;
            const tankColor =
              tank.fuelCode === "PMS"
                ? "#06B6D4"
                : tank.fuelCode === "AGO"
                ? "#F59E0B"
                : "#60A5FA";
            const ringColor =
              tank.fuelCode === "PMS"
                ? "#10B981"
                : tank.fuelCode === "AGO"
                ? "#F59E0B"
                : "#38BDF8";

            return (
              <View key={tank.id} style={styles.tankCard}>
                <TankCylinderSvg pct={pct} color={tankColor} />
                <View style={styles.tankInfo}>
                  <Text style={styles.tankName}>
                    {tank.label} - {tank.fuelName}
                  </Text>
                  <Text style={styles.tankVolume}>
                    {formatLitres(tank.currentLitres)}
                    <Text style={styles.tankCap}> / {formatLitres(tank.capacityLitres)}</Text>
                  </Text>
                  <Text style={[styles.tankStatus, { color: low ? COLORS.amber : COLORS.emerald }]}>
                    {low
                      ? "Status: Medium •\nReorder recommended soon"
                      : "Status: Optimal"}
                  </Text>
                </View>
                <CapacityRingSvg pct={pct} color={ringColor} />
              </View>
            );
          })}

          {/* Dip Readings & Reconciliation */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Dip Readings & Reconciliation</Text>
            <View style={styles.dipRow}>
              <View style={styles.dipCol}>
                <Text style={styles.dipLabel}>Manual Dip</Text>
                <Text style={styles.dipVal}>{formatLitres(tank1.manualDipLitres)}</Text>
              </View>
              <View style={styles.dipCol}>
                <Text style={styles.dipLabel}>Digital ATG</Text>
                <Text style={styles.dipVal}>{formatLitres(tank1.digitalAtgLitres)}</Text>
              </View>
              <View style={styles.dipCol}>
                <Text style={styles.dipLabel}>Variance</Text>
                <Text style={[styles.dipVal, { color: COLORS.emerald }]}>
                  {variance >= 0 ? `+${variance} L` : `${variance} L`}
                </Text>
                <Text style={styles.dipSub}>(Normal)</Text>
              </View>
            </View>
          </View>

          {/* Bottom Dual Actions matching Mockup 1 Screen 2 */}
          <View style={styles.actionRow}>
            <Pressable style={styles.secondaryBtn} onPress={() => setDipOpen(true)}>
              <Ionicons name="create-outline" size={16} color={COLORS.textPrimary} />
              <Text style={styles.secondaryBtnText}>Log Manual Dip</Text>
            </Pressable>
            <Pressable style={styles.primaryBtn} onPress={() => setDelOpen(true)}>
              <MaterialCommunityIcons name="tanker-truck" size={17} color="#07111F" />
              <Text style={styles.primaryBtnText}>Fuel Delivery Received</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <View>
            <Text style={styles.title}>Fuel Deliveries & Logistics</Text>
            <Text style={styles.subtitle}>Tanker Delivery Log & ATG Verification</Text>
          </View>

          {/* En-Route Banner */}
          <View style={styles.enRouteCard}>
            <MaterialCommunityIcons name="tanker-truck" size={22} color={COLORS.cyanBright} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Incoming Delivery • Tanker #GH-4021</Text>
              <Text style={styles.rowSub}>En Route • ETA 15 mins • AGO (Diesel)</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#64748B" />
          </View>

          {/* Verified Delivery Manifest & ATG Card */}
          {deliveries.filter((d) => d.status !== "en_route").map((del) => (
            <View key={del.id} style={styles.card}>
              <Text style={styles.cardTitle}>Delivery History & Verification</Text>

              <View style={styles.innerBox}>
                <Text style={styles.rowTitle}>
                  {del.deliveredAtLabel} • {del.fuelName}
                </Text>
                <Text style={styles.rowSub}>
                  Delivered {formatLitres(del.deliveredLitres)} • Truck #{del.truckNumber}
                </Text>
                <Text style={styles.rowSub}>
                  Vendor: {del.supplierName} • {del.tankLabel}
                </Text>
              </View>

              <View style={styles.innerBox}>
                <Text style={styles.rowTitle}>ATG Volume Verification</Text>
                <Text style={styles.rowSub}>
                  Pre-Delivery: {formatLitres(del.preDeliveryAtg)} → Post-Delivery:{" "}
                  {formatLitres(del.postDeliveryAtg)}
                </Text>
                <Text style={[styles.rowSub, { color: COLORS.emerald }]}>
                  Net Gain: +{formatLitres(del.netGainedLitres)} • Variance: {del.varianceLitres} L (
                  {del.variancePct}% within margin)
                </Text>
              </View>

              <View style={styles.innerBox}>
                <Text style={styles.rowTitle}>Delivery Manifest Detail</Text>
                <Text style={styles.rowSub}>
                  Waybill #{del.waybillNumber} • Temp: {del.temperatureC}°C • Density:{" "}
                  {del.densityGcm3} g/cm³
                </Text>
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={13} color={COLORS.emerald} />
                  <Text style={styles.verifiedText}>Verified & Discharged</Text>
                </View>
              </View>
            </View>
          ))}

          <Pressable style={styles.outlineFullBtn} onPress={() => setDelOpen(true)}>
            <MaterialCommunityIcons name="tanker-truck" size={16} color={COLORS.cyanBright} />
            <Text style={styles.outlineFullBtnText}>Log New Fuel Delivery</Text>
          </Pressable>
        </>
      )}

      {/* Modal: Log Manual Dip */}
      <MobileModal
        visible={dipOpen}
        title="Log Manual Tank Dip"
        subtitle="Reconciles immediately against Digital ATG."
        onClose={() => setDipOpen(false)}
      >
        <View style={styles.chipRow}>
          {tanks.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => setDipTankId(t.id)}
              style={[styles.chip, dipTankId === t.id && styles.chipActive]}
            >
              <Text style={[styles.chipText, dipTankId === t.id && styles.chipTextActive]}>
                {t.label} ({t.fuelCode})
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.fieldLbl}>Manual Dip Volume (Litres)</Text>
        <TextInput
          keyboardType="decimal-pad"
          value={dipLitres}
          onChangeText={setDipLitres}
          style={styles.input}
        />
        <Text style={styles.fieldLbl}>Water Level (mm)</Text>
        <TextInput
          keyboardType="decimal-pad"
          value={dipWater}
          onChangeText={setDipWater}
          style={styles.input}
        />
        <Pressable
          style={styles.primaryBtn}
          onPress={() => {
            logManualDip(dipTankId, Number(dipLitres) || 0, Number(dipWater) || 0);
            setDipOpen(false);
          }}
        >
          <Text style={styles.primaryBtnText}>Save Dip Reading</Text>
        </Pressable>
      </MobileModal>

      {/* Modal: Fuel Delivery Received */}
      <MobileModal
        visible={delOpen}
        title="Log Fuel Delivery"
        subtitle="Verify waybill and post-offload ATG volume."
        onClose={() => setDelOpen(false)}
      >
        <Text style={styles.fieldLbl}>Waybill #</Text>
        <TextInput value={delWaybill} onChangeText={setDelWaybill} style={styles.input} />
        <Text style={styles.fieldLbl}>Tanker Truck #</Text>
        <TextInput value={delTruck} onChangeText={setDelTruck} style={styles.input} />
        <Text style={styles.fieldLbl}>Ordered Litres</Text>
        <TextInput
          keyboardType="decimal-pad"
          value={delOrdered}
          onChangeText={setDelOrdered}
          style={styles.input}
        />
        <Text style={styles.fieldLbl}>Post-Delivery ATG (Litres)</Text>
        <TextInput
          keyboardType="decimal-pad"
          value={delPostAtg}
          onChangeText={setDelPostAtg}
          style={styles.input}
        />
        <Pressable
          style={styles.primaryBtn}
          onPress={() => {
            logFuelDelivery({
              tankId: tanks[0].id,
              supplierName: "National Petroleum BDC",
              truckNumber: delTruck,
              waybillNumber: delWaybill,
              orderedLitres: Number(delOrdered) || 0,
              postDeliveryAtg: Number(delPostAtg) || 0,
              temperatureC: 24.6,
              densityGcm3: 0.742,
            });
            setDelOpen(false);
          }}
        >
          <Text style={styles.primaryBtnText}>Verify & Record Delivery</Text>
        </Pressable>
      </MobileModal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.bgCanvas },
  container: { padding: 14, paddingBottom: 24, gap: 11 },
  segmentWrap: {
    flexDirection: "row",
    backgroundColor: "#0B1728",
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 10,
    padding: 3,
  },
  segmentBtn: { flex: 1, paddingVertical: 7, borderRadius: 8, alignItems: "center" },
  segmentBtnActive: { backgroundColor: COLORS.bgElevated },
  segmentText: { fontSize: 11, fontWeight: "600", color: COLORS.textSecondary },
  segmentTextActive: { color: COLORS.cyanBright },
  title: { fontSize: 17, fontWeight: "700", color: COLORS.textPrimary },
  subtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  tankCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  tankInfo: { flex: 1, gap: 3 },
  tankName: { fontSize: 13, fontWeight: "700", color: COLORS.textPrimary },
  tankVolume: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.textPrimary,
    fontVariant: ["tabular-nums"],
  },
  tankCap: { fontSize: 11, fontWeight: "400", color: COLORS.textSecondary },
  tankStatus: { fontSize: 10, fontWeight: "600", lineHeight: 14 },
  card: {
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 9,
  },
  cardTitle: { fontSize: 13, fontWeight: "700", color: COLORS.textPrimary },
  dipRow: { flexDirection: "row", gap: 8 },
  dipCol: {
    flex: 1,
    backgroundColor: "#0B1728",
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 10,
    padding: 9,
  },
  dipLabel: { fontSize: 10, color: COLORS.textSecondary },
  dipVal: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginTop: 3,
    fontVariant: ["tabular-nums"],
  },
  dipSub: { fontSize: 9, color: COLORS.emerald, marginTop: 1 },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 2 },
  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.bgSurface,
    borderColor: "#284366",
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
  },
  secondaryBtnText: { fontSize: 11, fontWeight: "700", color: COLORS.textPrimary },
  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.cyan,
    borderRadius: 10,
    paddingVertical: 12,
  },
  primaryBtnText: { fontSize: 11, fontWeight: "700", color: "#07111F" },
  enRouteCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.bgSurface,
    borderColor: "rgba(34,211,238,0.35)",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  innerBox: {
    backgroundColor: "#0B1728",
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    gap: 3,
  },
  rowTitle: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary },
  rowSub: { fontSize: 11, color: COLORS.textSecondary, fontVariant: ["tabular-nums"] },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  verifiedText: { fontSize: 11, fontWeight: "700", color: COLORS.emerald },
  outlineFullBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#0B1728",
    borderColor: COLORS.cyan,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingVertical: 12,
  },
  outlineFullBtnText: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#0B1728",
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
  },
  chipActive: { borderColor: COLORS.cyan, backgroundColor: "rgba(14,165,233,0.18)" },
  chipText: { fontSize: 11, color: COLORS.textSecondary, fontWeight: "600" },
  chipTextActive: { color: COLORS.cyanBright },
  fieldLbl: { fontSize: 11, fontWeight: "600", color: COLORS.textSecondary, marginTop: 2 },
  input: {
    backgroundColor: "#0B1728",
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    color: COLORS.textPrimary,
    fontSize: 13,
  },
});
