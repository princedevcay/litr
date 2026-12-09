import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatCurrency, formatLitres, type FuelProduct } from "@litr/shared";
import { MobileModal } from "../components/MobileModal";
import { useMobileStore } from "../context/MobileStoreContext";
import { COLORS } from "../theme";

export function PumpsScreen() {
  const { organization, shifts, fuelProducts, pumps, approveShiftHandover, updateFuelPrice } =
    useMobileStore();
  const [subTab, setSubTab] = useState<"shifts" | "prices">("shifts");
  const [editingProd, setEditingProd] = useState<FuelProduct | null>(null);
  const [priceInput, setPriceInput] = useState("");
  const [schedInput, setSchedInput] = useState("");

  const shift = shifts[0];
  const approved = shift.status === "reconciled";

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      {/* Sub-Menu Switcher */}
      <View style={styles.segmentWrap}>
        <Pressable
          onPress={() => setSubTab("shifts")}
          style={[styles.segmentBtn, subTab === "shifts" && styles.segmentBtnActive]}
        >
          <Text style={[styles.segmentText, subTab === "shifts" && styles.segmentTextActive]}>
            Shift & Attendants
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setSubTab("prices")}
          style={[styles.segmentBtn, subTab === "prices" && styles.segmentBtnActive]}
        >
          <Text style={[styles.segmentText, subTab === "prices" && styles.segmentTextActive]}>
            Price & Pump Settings
          </Text>
        </Pressable>
      </View>

      {subTab === "shifts" ? (
        <>
          <View>
            <Text style={styles.title}>Shift & Attendants</Text>
            <Text style={styles.subtitle}>Active Shift: {shift.name} ({shift.windowLabel})</Text>
          </View>

          {/* 3-KPI Shift Row matching Mockup 3 Screen 1 */}
          <View style={styles.kpiRow}>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiBig}>{shift.attendantsOnDuty}</Text>
              <Text style={styles.kpiLbl}>Attendants{"\n"}On-Duty</Text>
            </View>
            <View style={[styles.kpiBox, { flex: 1.4 }]}>
              <Text style={styles.kpiLbl}>Total Shift Sales</Text>
              <Text style={styles.kpiBig}>
                {formatCurrency(shift.totalSales, organization.currency)}
              </Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiLbl}>Variance</Text>
              <Text style={[styles.kpiBig, { color: COLORS.emerald }]}>GH₵0.00</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Attendant Performance & Nozzle Allocation</Text>

          {shift.attendants.map((att) => {
            const isRec = att.status === "reconciled" || approved;
            return (
              <View key={att.id} style={styles.attCard}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.rowTitle}>
                    {att.attendantName} • {att.assignedPumpsLabel}
                  </Text>
                  <Text style={styles.rowSub}>
                    Sales: {formatCurrency(att.salesAmount, organization.currency)} (
                    {formatLitres(att.litresSold)})
                  </Text>
                  <Text style={styles.rowSub}>
                    Status:{" "}
                    <Text style={{ color: isRec ? COLORS.emerald : COLORS.amber, fontWeight: "700" }}>
                      {isRec ? "Reconciled ✓ • Handover ready" : "Active • Variance: GH₵0.00"}
                    </Text>
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#64748B" />
              </View>
            );
          })}

          {/* Shift Handover Checklist matching Mockup 3 Screen 1 */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Shift Handover Checklist</Text>
            {[
              "Meter readings recorded",
              `Cash count verified (${formatCurrency(shift.totalCashHandover, organization.currency)})`,
              "POS receipts matched",
            ].map((item) => (
              <View key={item} style={styles.checkRow}>
                <Text style={styles.checkText}>{item}</Text>
                <Ionicons name="checkmark" size={16} color={COLORS.emerald} />
              </View>
            ))}

            <Pressable
              style={styles.outlineCta}
              onPress={() => approveShiftHandover(shift.id)}
            >
              <Ionicons name="checkmark-circle-outline" size={16} color={COLORS.cyanBright} />
              <Text style={styles.outlineCtaText}>
                {approved ? "Handover Approved & Locked" : "Approve Handover & End Shift"}
              </Text>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <View>
            <Text style={styles.title}>Price & Pump Settings</Text>
            <Text style={styles.subtitle}>Fuel Price Management</Text>
          </View>

          {fuelProducts.map((prod) => (
            <View key={prod.id} style={styles.card}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.rowTitle}>{prod.name}</Text>
                  <Text style={styles.priceBig}>
                    {formatCurrency(prod.unitPrice, organization.currency)}{" "}
                    <Text style={styles.priceUnit}>/ Litre</Text>
                  </Text>
                </View>
                <Pressable
                  style={styles.quickBtn}
                  onPress={() => {
                    setEditingProd(prod);
                    setPriceInput(String(prod.unitPrice));
                    setSchedInput("");
                  }}
                >
                  <Ionicons name="refresh" size={12} color={COLORS.cyanBright} />
                  <Text style={styles.quickBtnText}>Quick Update</Text>
                </Pressable>
              </View>
              <Text style={styles.rowSub}>
                Last updated: {prod.lastUpdatedLabel} •{" "}
                <Text style={{ color: COLORS.emerald }}>{prod.activePumpsLabel}</Text>
              </Text>
              {prod.scheduledPrice && (
                <Text style={[styles.rowSub, { color: COLORS.amber }]}>
                  Scheduled change: {formatCurrency(prod.scheduledPrice, organization.currency)}{" "}
                  ({prod.scheduledAt})
                </Text>
              )}
            </View>
          ))}

          {/* Pump Meter Totalizers 2-column grid matching Mockup 3 Screen 3 */}
          <Text style={styles.sectionTitle}>Pump Meter Totalizers</Text>
          <View style={styles.totGrid}>
            {pumps.slice(0, 2).map((p) => {
              const diff = p.electronicTotalizer - p.mechanicalTotalizer;
              return (
                <View key={p.id} style={styles.totCard}>
                  <Text style={styles.rowTitle}>
                    {p.label} {p.nozzleLabel}
                  </Text>
                  <Text style={styles.rowSub}>
                    {formatLitres(p.electronicTotalizer)} (Electronic)
                  </Text>
                  <Text style={styles.rowSub}>
                    {formatLitres(p.mechanicalTotalizer)} (Mechanical)
                  </Text>
                  <Text style={[styles.rowSub, { color: diff === 0 ? COLORS.emerald : COLORS.amber }]}>
                    Variance: {diff} L
                  </Text>
                </View>
              );
            })}
          </View>

          <View style={styles.dualRow}>
            <Pressable
              style={styles.dualBtn}
              onPress={() => {
                setEditingProd(fuelProducts[0]);
                setPriceInput(String(fuelProducts[0].unitPrice));
                setSchedInput("");
              }}
            >
              <Text style={styles.dualBtnText}>Update Fuel Prices</Text>
            </Pressable>
            <Pressable
              style={styles.dualBtn}
              onPress={() => setSubTab("shifts")}
            >
              <Text style={styles.dualBtnText}>Review Shift Handover</Text>
            </Pressable>
          </View>
        </>
      )}

      {/* Modal: Quick Fuel Price Update */}
      <MobileModal
        visible={Boolean(editingProd)}
        title={`Update ${editingProd?.name ?? "Fuel"} Price`}
        subtitle="Owner-only action • logged to immutable audit trail."
        onClose={() => setEditingProd(null)}
      >
        <Text style={styles.fieldLbl}>New Price ({organization.currency} / Litre)</Text>
        <TextInput
          keyboardType="decimal-pad"
          value={priceInput}
          onChangeText={setPriceInput}
          style={styles.input}
        />
        <Text style={styles.fieldLbl}>Scheduled Time (optional, e.g. 00:00)</Text>
        <TextInput
          placeholder="Leave blank to apply immediately"
          placeholderTextColor="#64748B"
          value={schedInput}
          onChangeText={setSchedInput}
          style={styles.input}
        />
        <Pressable
          style={styles.saveBtn}
          onPress={() => {
            if (editingProd && Number(priceInput) > 0) {
              updateFuelPrice(editingProd.id, Number(priceInput), schedInput.trim() || undefined);
            }
            setEditingProd(null);
          }}
        >
          <Text style={styles.saveBtnText}>Save Fuel Price</Text>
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
  kpiRow: { flexDirection: "row", gap: 8 },
  kpiBox: {
    flex: 1,
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  kpiBig: { fontSize: 14, fontWeight: "800", color: COLORS.textPrimary, fontVariant: ["tabular-nums"] },
  kpiLbl: { fontSize: 9, color: COLORS.textSecondary, textAlign: "center", marginTop: 2 },
  sectionTitle: { fontSize: 13, fontWeight: "700", color: COLORS.textPrimary, marginTop: 2 },
  attCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  card: {
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 7,
  },
  cardTitle: { fontSize: 13, fontWeight: "700", color: COLORS.textPrimary },
  checkRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  checkText: { fontSize: 11, color: COLORS.textSecondary },
  outlineCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 6,
    backgroundColor: "#0B1728",
    borderColor: COLORS.cyan,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingVertical: 11,
  },
  outlineCtaText: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  rowTitle: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary },
  rowSub: { fontSize: 10, color: COLORS.textSecondary, fontVariant: ["tabular-nums"] },
  priceBig: { fontSize: 18, fontWeight: "800", color: COLORS.textPrimary, marginTop: 2, fontVariant: ["tabular-nums"] },
  priceUnit: { fontSize: 11, fontWeight: "400", color: COLORS.textSecondary },
  quickBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(14,165,233,0.14)",
    borderColor: "rgba(34,211,238,0.4)",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  quickBtnText: { fontSize: 10, fontWeight: "700", color: COLORS.cyanBright },
  totGrid: { flexDirection: "row", gap: 8 },
  totCard: {
    flex: 1,
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 3,
  },
  dualRow: { flexDirection: "row", gap: 8 },
  dualBtn: {
    flex: 1,
    backgroundColor: COLORS.bgSurface,
    borderColor: "#284366",
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
  },
  dualBtnText: { fontSize: 11, fontWeight: "700", color: COLORS.textPrimary },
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
  saveBtn: {
    backgroundColor: COLORS.cyan,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
  },
  saveBtnText: { fontSize: 12, fontWeight: "700", color: "#07111F" },
});
