import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SalesVsDipChartSvg } from "../components/SvgVisuals";
import { useMobileStore } from "../context/MobileStoreContext";
import { COLORS } from "../theme";

export function ReportsScreen() {
  const { station, alerts, runInventoryAudit } = useMobileStore();
  const [subTab, setSubTab] = useState<"analytics" | "audits">("analytics");

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      {/* Sub-Menu Switcher */}
      <View style={styles.segmentWrap}>
        <Pressable
          onPress={() => setSubTab("analytics")}
          style={[styles.segmentBtn, subTab === "analytics" && styles.segmentBtnActive]}
        >
          <Text style={[styles.segmentText, subTab === "analytics" && styles.segmentTextActive]}>
            Loss Prevention
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setSubTab("audits")}
          style={[styles.segmentBtn, subTab === "audits" && styles.segmentBtnActive]}
        >
          <Text style={[styles.segmentText, subTab === "audits" && styles.segmentTextActive]}>
            Alerts & Audits
          </Text>
        </Pressable>
      </View>

      {subTab === "analytics" ? (
        <>
          <Text style={styles.title}>Loss Prevention & Analytics</Text>

          {/* 3 Status Cards matching Mockup 1 Screen 4 */}
          <View style={styles.statusCard}>
            <View style={[styles.iconCircle, { backgroundColor: "rgba(239,68,68,0.16)" }]}>
              <Ionicons name="warning" size={16} color={COLORS.crimson} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Variance Alert</Text>
              <Text style={styles.rowSub}>
                {station.variancePct.toFixed(2)}% Variance •{" "}
                <Text style={{ color: COLORS.emerald, fontWeight: "700" }}>Normal</Text>
              </Text>
            </View>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.emerald} />
          </View>

          <View style={styles.statusCard}>
            <View style={[styles.iconCircle, { backgroundColor: "rgba(245,158,11,0.16)" }]}>
              <Ionicons name="shield-checkmark" size={16} color={COLORS.amber} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Fuel Loss Prevention</Text>
              <Text style={styles.rowSub}>No Unexplained Losses</Text>
            </View>
            <View style={styles.protectedPill}>
              <Text style={styles.protectedText}>Protected</Text>
            </View>
          </View>

          <View style={styles.statusCard}>
            <View style={[styles.iconCircle, { backgroundColor: "rgba(14,165,233,0.16)" }]}>
              <Ionicons name="speedometer" size={16} color={COLORS.cyanBright} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Discrepancy Checks</Text>
              <Text style={styles.rowSub}>Meter vs Tank reconciliations: 100% Match</Text>
            </View>
          </View>

          {/* 7-Day Dual-Line Chart matching Mockup 1 Screen 4 */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Daily Sales vs. Dip Inventory Tracking</Text>
            <Text style={styles.rowSub}>
              7-day trend comparing pump sales vs tank drawdown
            </Text>
            <SalesVsDipChartSvg />
          </View>

          {/* Leak & Fraud Detection */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Leak & Fraud Detection</Text>
            <View style={styles.detectLine}>
              <Ionicons name="checkmark-circle" size={14} color={COLORS.emerald} />
              <Text style={styles.detectText}>Sensors Normal</Text>
            </View>
            <View style={styles.detectLine}>
              <Ionicons name="warning" size={14} color={COLORS.crimson} />
              <Text style={styles.detectText}>Unauthorized Nozzle Activity: 0</Text>
            </View>
          </View>

          <Pressable style={styles.primaryCta} onPress={runInventoryAudit}>
            <Ionicons name="document-text-outline" size={16} color="#07111F" />
            <Text style={styles.primaryCtaText}>Generate Station Report</Text>
          </Pressable>
        </>
      ) : (
        <>
          <View>
            <Text style={styles.title}>Alerts & Audit Center</Text>
            <Text style={styles.subtitle}>Real-Time Operational Alerts</Text>
          </View>

          {/* Color-bordered Alert Banners matching Mockup 3 Screen 4 */}
          {alerts.map((al) => {
            const warn = al.severity === "warning" || al.severity === "critical";
            return (
              <View
                key={al.id}
                style={[
                  styles.alertBanner,
                  {
                    borderColor: warn ? "#D97706" : "#059669",
                    backgroundColor: warn
                      ? "rgba(245,158,11,0.12)"
                      : "rgba(16,185,129,0.12)",
                  },
                ]}
              >
                <Ionicons
                  name={warn ? "warning" : "checkmark-circle"}
                  size={18}
                  color={warn ? COLORS.amber : COLORS.emerald}
                  style={{ marginTop: 1 }}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.rowTitle}>{al.title}</Text>
                  <Text style={styles.rowSub}>{al.detail}</Text>
                  {al.subDetail && <Text style={styles.rowSub}>{al.subDetail}</Text>}
                </View>
              </View>
            );
          })}

          {/* Critical Threshold Watch */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Critical Threshold Watch</Text>
            <View style={styles.rowBetween}>
              <Text style={styles.rowSub}>Water Level</Text>
              <Text style={[styles.rowTitle, { color: COLORS.emerald }]}>
                0.2 mm (Safe &lt; 5 mm)
              </Text>
            </View>
            <View style={styles.rowBetween}>
              <Text style={styles.rowSub}>Temperature Shift</Text>
              <Text style={styles.rowTitle}>+0.4°C (Normal)</Text>
            </View>
          </View>

          {/* Loss Audit Summary */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Loss Audit Summary</Text>
            <Text style={[styles.rowTitle, { color: COLORS.emerald, fontSize: 14 }]}>
              Unexplained loss: 0.00%
            </Text>
            <Text style={styles.rowSub}>All fuel drops accounted for</Text>
          </View>

          <Pressable style={styles.outlineCta} onPress={runInventoryAudit}>
            <Ionicons name="refresh" size={16} color={COLORS.cyanBright} />
            <Text style={styles.outlineCtaText}>Run Audit & Generate Report</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.bgCanvas },
  container: { padding: 14, paddingBottom: 24, gap: 10 },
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
  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  protectedPill: {
    backgroundColor: "rgba(16,185,129,0.18)",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  protectedText: { fontSize: 10, fontWeight: "700", color: COLORS.emerald },
  card: {
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 7,
  },
  cardTitle: { fontSize: 13, fontWeight: "700", color: COLORS.textPrimary },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rowTitle: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary },
  rowSub: { fontSize: 10, color: COLORS.textSecondary },
  detectLine: { flexDirection: "row", alignItems: "center", gap: 7 },
  detectText: { fontSize: 11, color: COLORS.textPrimary },
  primaryCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: COLORS.cyan,
    borderRadius: 10,
    paddingVertical: 12,
  },
  primaryCtaText: { fontSize: 12, fontWeight: "700", color: "#07111F" },
  alertBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderWidth: 1.2,
    borderRadius: 12,
    padding: 11,
  },
  outlineCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "#0B1728",
    borderColor: COLORS.cyan,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingVertical: 12,
  },
  outlineCtaText: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary },
});
