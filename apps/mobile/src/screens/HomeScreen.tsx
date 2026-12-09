import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import {
  DEMO_HOURLY_FLOW,
  DEMO_ORGANIZATION,
  DEMO_PUMPS,
  DEMO_STATIONS,
  formatCurrency,
  formatLitres,
} from "@litr/shared";
import { COLORS } from "../theme";

export function HomeScreen() {
  const station = DEMO_STATIONS[0];
  const maxFlow = Math.max(...DEMO_HOURLY_FLOW.map((h) => h.litres), 1);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <View>
        <Text style={styles.stationTitle}>{station.name}</Text>
        <Text style={styles.subtitle}>Live Monitoring</Text>
      </View>

      {/* Top 2 KPI Cards */}
      <View style={styles.kpiRow}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Today&apos;s Sales:</Text>
          <Text style={styles.kpiValue}>
            {formatCurrency(station.todaySales, DEMO_ORGANIZATION.currency)}
          </Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Litres Sold:</Text>
          <Text style={styles.kpiValue}>{formatLitres(station.todayLitres)}</Text>
        </View>
      </View>

      {/* Live Pump Status 2x2 Grid */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Live Pump Status</Text>
        <Text style={styles.sectionMeta}>
          {DEMO_PUMPS.filter((p) => p.status !== "maintenance").length} active
        </Text>
      </View>

      <View style={styles.pumpGrid}>
        {DEMO_PUMPS.map((pump) => {
          const isDispensing = pump.status === "dispensing";
          const isMaint = pump.status === "maintenance";
          return (
            <View key={pump.id} style={styles.pumpCard}>
              <Text style={styles.pumpName} numberOfLines={1}>
                {pump.label} - {pump.fuelName}
              </Text>

              <View
                style={[
                  styles.statusPill,
                  {
                    backgroundColor: isDispensing
                      ? "rgba(16,185,129,0.18)"
                      : isMaint
                      ? "rgba(245,158,11,0.18)"
                      : "rgba(100,116,139,0.22)",
                  },
                ]}
              >
                <Ionicons
                  name={
                    isDispensing
                      ? "flash"
                      : isMaint
                      ? "construct"
                      : "pause-circle-outline"
                  }
                  size={11}
                  color={
                    isDispensing
                      ? COLORS.emerald
                      : isMaint
                      ? COLORS.amber
                      : "#94A3B8"
                  }
                />
                <Text
                  style={[
                    styles.statusPillText,
                    {
                      color: isDispensing
                        ? COLORS.emerald
                        : isMaint
                        ? COLORS.amber
                        : "#94A3B8",
                    },
                  ]}
                >
                  {isDispensing ? "Dispensing" : isMaint ? "Maintenance" : "Idle"}
                </Text>
              </View>

              {isDispensing ? (
                <View style={styles.pumpMetrics}>
                  <View style={styles.metricLine}>
                    <Ionicons name="water" size={12} color={COLORS.cyanBright} />
                    <Text style={styles.metricVal}>{formatLitres(pump.currentLitres, 1)}</Text>
                  </View>
                  <View style={styles.metricLine}>
                    <MaterialCommunityIcons name="cash" size={13} color="#CBD5E1" />
                    <Text style={styles.metricVal}>
                      {formatCurrency(pump.currentAmount, DEMO_ORGANIZATION.currency)}
                    </Text>
                  </View>
                  <View style={styles.metricLine}>
                    <Ionicons name="speedometer-outline" size={12} color="#94A3B8" />
                    <Text style={styles.metricSub}>Flow: {pump.flowRateLpm} L/min</Text>
                  </View>
                </View>
              ) : pump.status === "idle" ? (
                <View style={styles.pumpMetrics}>
                  <View style={styles.metricLine}>
                    <Ionicons name="radio-button-on" size={11} color="#64748B" />
                    <Text style={styles.metricSub}>Nozzle docked</Text>
                  </View>
                  <View style={styles.metricLine}>
                    <Ionicons name="time-outline" size={12} color="#94A3B8" />
                    <Text style={styles.metricSub}>
                      Last: {formatLitres(pump.lastSaleLitres ?? 0, 1)}
                    </Text>
                  </View>
                  <View style={styles.metricLine}>
                    <MaterialCommunityIcons name="cash" size={13} color="#CBD5E1" />
                    <Text style={styles.metricVal}>
                      {formatCurrency(pump.lastSaleAmount ?? 0, DEMO_ORGANIZATION.currency)}
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.pumpMetrics}>
                  <View style={styles.metricLine}>
                    <Ionicons name="close-circle-outline" size={12} color="#94A3B8" />
                    <Text style={styles.metricSub}>Offline</Text>
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </View>

      {/* Hourly Fuel Flow Mini Bar Chart */}
      <View style={styles.card}>
        <Text style={styles.chartTitle}>Hourly fuel flow</Text>
        <Text style={styles.chartSub}>Live station throughput (L/hr)</Text>
        <View style={styles.barRow}>
          {DEMO_HOURLY_FLOW.map((h, i) => {
            const pct = Math.max(18, Math.round((h.litres / maxFlow) * 100));
            const highlight = i === 2 || i === 7;
            return (
              <View key={h.hour} style={styles.barCol}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${pct}%`,
                        backgroundColor: highlight ? COLORS.cyanBright : "#0284C7",
                      },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>{h.hour}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.bgCanvas },
  container: { padding: 14, paddingBottom: 24, gap: 12 },
  stationTitle: { fontSize: 17, fontWeight: "700", color: COLORS.textPrimary },
  subtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  kpiRow: { flexDirection: "row", gap: 10 },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  kpiLabel: { fontSize: 11, color: COLORS.textSecondary },
  kpiValue: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginTop: 4,
    fontVariant: ["tabular-nums"],
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
  },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary },
  sectionMeta: { fontSize: 12, fontWeight: "600", color: COLORS.cyanBright },
  pumpGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  pumpCard: {
    width: "48.3%",
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
    minHeight: 126,
  },
  pumpName: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 6,
  },
  statusPillText: { fontSize: 10, fontWeight: "700" },
  pumpMetrics: { marginTop: 8, gap: 4 },
  metricLine: { flexDirection: "row", alignItems: "center", gap: 5 },
  metricVal: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textPrimary,
    fontVariant: ["tabular-nums"],
  },
  metricSub: { fontSize: 11, color: COLORS.textSecondary, fontVariant: ["tabular-nums"] },
  card: {
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  chartTitle: { fontSize: 13, fontWeight: "700", color: COLORS.textPrimary },
  chartSub: { fontSize: 10, color: COLORS.textSecondary, marginTop: 1 },
  barRow: { flexDirection: "row", alignItems: "flex-end", gap: 6, height: 74, marginTop: 10 },
  barCol: { flex: 1, alignItems: "center", height: "100%", justifyContent: "flex-end" },
  barTrack: { width: "100%", flex: 1, justifyContent: "flex-end" },
  barFill: { width: "100%", borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  barLabel: { fontSize: 9, color: COLORS.textSecondary, marginTop: 4 },
});
