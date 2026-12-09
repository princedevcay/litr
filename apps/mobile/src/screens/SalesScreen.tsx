import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  DEMO_ORGANIZATION,
  DEMO_PAYMENT_SPLIT,
  DEMO_SHIFTS,
  DEMO_STATIONS,
  DEMO_TRANSACTIONS,
  formatCurrency,
  formatLitres,
  type FuelCode,
} from "@litr/shared";
import { PaymentDonutSvg } from "../components/SvgVisuals";
import { COLORS } from "../theme";

export function SalesScreen() {
  const [subTab, setSubTab] = useState<"summary" | "ledger">("summary");
  const [filter, setFilter] = useState<"ALL" | FuelCode>("ALL");
  const [query, setQuery] = useState("");
  const station = DEMO_STATIONS[0];

  const txs = DEMO_TRANSACTIONS.filter((t) => {
    const okFuel = filter === "ALL" || t.fuelCode === filter;
    const q = query.trim().toLowerCase();
    const okQ = !q || t.txCode.toLowerCase().includes(q) || t.pumpLabel.toLowerCase().includes(q);
    return okFuel && okQ;
  });

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      {/* Sub-Menu Switcher */}
      <View style={styles.segmentWrap}>
        <Pressable
          onPress={() => setSubTab("summary")}
          style={[styles.segmentBtn, subTab === "summary" && styles.segmentBtnActive]}
        >
          <Text style={[styles.segmentText, subTab === "summary" && styles.segmentTextActive]}>
            Daily Shift Summary
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setSubTab("ledger")}
          style={[styles.segmentBtn, subTab === "ledger" && styles.segmentBtnActive]}
        >
          <Text style={[styles.segmentText, subTab === "ledger" && styles.segmentTextActive]}>
            Transaction Ledger
          </Text>
        </Pressable>
      </View>

      {subTab === "summary" ? (
        <>
          <Text style={styles.title}>Sales & Daily Shift Summary</Text>

          <View style={styles.card}>
            <Text style={styles.label}>Today&apos;s Revenue</Text>
            <View style={styles.rowBetween}>
              <Text style={styles.bigRevenue}>
                {formatCurrency(station.todaySales, DEMO_ORGANIZATION.currency)}
              </Text>
              <Text style={styles.litresRight}>{formatLitres(station.todayLitres)}</Text>
            </View>
          </View>

          {/* Payment Methods with real SVG Donut Chart matching Mockup 1 Screen 3 */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Payment Methods</Text>
            <View style={styles.donutRow}>
              <PaymentDonutSvg />
              <View style={styles.legendCol}>
                {DEMO_PAYMENT_SPLIT.map((p) => (
                  <View key={p.key} style={styles.legendLine}>
                    <View style={styles.legendLeft}>
                      <View style={[styles.dot, { backgroundColor: p.color }]} />
                      <Text style={styles.legendLabel}>{p.method}</Text>
                    </View>
                    <Text style={styles.legendPct}>{p.pct}%</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Shift Reconciliation */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Shift Reconciliation</Text>
            {DEMO_SHIFTS.map((s) => (
              <View key={s.id} style={styles.shiftLine}>
                <View>
                  <Text style={styles.shiftMeta}>
                    {s.name} ({s.windowLabel})
                  </Text>
                  <Text style={styles.shiftAmt}>
                    {formatCurrency(s.totalSales, DEMO_ORGANIZATION.currency)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.shiftStatus,
                    { color: s.status === "reconciled" ? COLORS.emerald : COLORS.amber },
                  ]}
                >
                  {s.status === "reconciled" ? "Reconciled ✓" : "Active - In Progress"}
                </Text>
              </View>
            ))}
          </View>

          {/* Recent Transactions */}
          <View style={styles.card}>
            <Pressable onPress={() => setSubTab("ledger")} style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Recent Transactions</Text>
              <Ionicons name="chevron-forward" size={16} color="#64748B" />
            </Pressable>
            {DEMO_TRANSACTIONS.slice(0, 3).map((t) => (
              <View key={t.id} style={styles.recentRow}>
                <Text style={styles.recentLeft}>
                  {t.pumpLabel} - {t.fuelCode}
                </Text>
                <Text style={styles.recentMid}>{formatLitres(t.litres, 1)}</Text>
                <Text style={styles.recentAmt}>
                  {formatCurrency(t.totalAmount, DEMO_ORGANIZATION.currency)}
                </Text>
                <Text style={styles.recentPay}>{t.paymentMethod.replace("_", " ")}</Text>
              </View>
            ))}
          </View>
        </>
      ) : (
        <>
          <View>
            <Text style={styles.title}>Transaction Ledger</Text>
            <Text style={styles.subtitle}>Live Transaction History</Text>
          </View>

          <View style={styles.searchWrap}>
            <Ionicons name="search" size={15} color="#64748B" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search Tx # or pump..."
              placeholderTextColor="#64748B"
              style={styles.searchInput}
            />
          </View>

          <View style={styles.chipRow}>
            {(["ALL", "PMS", "AGO"] as const).map((c) => (
              <Pressable
                key={c}
                onPress={() => setFilter(c)}
                style={[styles.chip, filter === c && styles.chipActive]}
              >
                <Text style={[styles.chipText, filter === c && styles.chipTextActive]}>
                  {c === "ALL" ? "All Pumps" : c}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.summaryStrip}>
            <View style={styles.stripCol}>
              <Text style={styles.stripLbl}>Today:</Text>
              <Text style={styles.stripVal}>342 sales</Text>
            </View>
            <View style={styles.stripCol}>
              <Text style={styles.stripLbl}>Avg Sale:</Text>
              <Text style={styles.stripVal}>
                {formatCurrency(station.todaySales / 342, DEMO_ORGANIZATION.currency)}
              </Text>
            </View>
            <View style={styles.stripCol}>
              <Text style={styles.stripLbl}>Total:</Text>
              <Text style={styles.stripVal}>
                {formatCurrency(station.todaySales, DEMO_ORGANIZATION.currency)}
              </Text>
            </View>
          </View>

          <Text style={styles.cardTitle}>Live Transaction Stream</Text>
          {txs.map((t) => (
            <View key={t.id} style={styles.txCard}>
              <View style={styles.rowBetween}>
                <Text style={styles.txTitle}>
                  {t.timeLabel} • {t.pumpLabel} ({t.fuelCode})
                </Text>
                <Text style={styles.txAmt}>
                  {formatCurrency(t.totalAmount, DEMO_ORGANIZATION.currency)}
                </Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={styles.txSub}>
                  {formatLitres(t.litres, 1)} @{" "}
                  {formatCurrency(t.unitPrice, DEMO_ORGANIZATION.currency)}/L •{" "}
                  {t.paymentMethod.replace("_", " ")}
                </Text>
                <Text style={styles.txCode}>{t.txCode}</Text>
              </View>
            </View>
          ))}

          <Pressable
            style={styles.outlineBtn}
            onPress={() => Alert.alert("Export Ledger", "Transaction CSV / PDF ready.")}
          >
            <Ionicons name="download-outline" size={16} color={COLORS.cyanBright} />
            <Text style={styles.outlineBtnText}>Export Transaction CSV / PDF</Text>
          </Pressable>
        </>
      )}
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
  card: {
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  cardTitle: { fontSize: 13, fontWeight: "700", color: COLORS.textPrimary },
  label: { fontSize: 11, color: COLORS.textSecondary },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  bigRevenue: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.textPrimary,
    fontVariant: ["tabular-nums"],
  },
  litresRight: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
    fontVariant: ["tabular-nums"],
  },
  donutRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  legendCol: { flex: 1, gap: 8 },
  legendLine: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  legendLeft: { flexDirection: "row", alignItems: "center", gap: 7 },
  dot: { width: 9, height: 9, borderRadius: 2 },
  legendLabel: { fontSize: 12, color: COLORS.textPrimary },
  legendPct: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary, fontVariant: ["tabular-nums"] },
  shiftLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#172A44",
    paddingBottom: 8,
  },
  shiftMeta: { fontSize: 11, color: COLORS.textSecondary },
  shiftAmt: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary, marginTop: 2, fontVariant: ["tabular-nums"] },
  shiftStatus: { fontSize: 11, fontWeight: "700" },
  recentRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  recentLeft: { fontSize: 11, color: COLORS.textPrimary, fontWeight: "600", width: 88 },
  recentMid: { fontSize: 11, color: COLORS.textSecondary, fontVariant: ["tabular-nums"] },
  recentAmt: { fontSize: 11, color: COLORS.textPrimary, fontWeight: "700", fontVariant: ["tabular-nums"] },
  recentPay: { fontSize: 10, color: COLORS.textSecondary, textTransform: "capitalize" },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#0B1728",
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  searchInput: { flex: 1, color: COLORS.textPrimary, fontSize: 12 },
  chipRow: { flexDirection: "row", gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#0B1728",
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  chipActive: { borderColor: COLORS.cyan, backgroundColor: "rgba(14,165,233,0.18)" },
  chipText: { fontSize: 11, fontWeight: "600", color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.cyanBright },
  summaryStrip: {
    flexDirection: "row",
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 6,
  },
  stripCol: { flex: 1 },
  stripLbl: { fontSize: 10, color: COLORS.textSecondary },
  stripVal: { fontSize: 12, fontWeight: "800", color: COLORS.textPrimary, marginTop: 2, fontVariant: ["tabular-nums"] },
  txCard: {
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    gap: 3,
  },
  txTitle: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary },
  txAmt: { fontSize: 13, fontWeight: "800", color: COLORS.textPrimary, fontVariant: ["tabular-nums"] },
  txSub: { fontSize: 10, color: COLORS.textSecondary },
  txCode: { fontSize: 10, color: COLORS.cyanBright, fontWeight: "600" },
  outlineBtn: {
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
  outlineBtnText: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary },
});
