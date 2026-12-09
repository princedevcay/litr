import React, { useState } from "react";
import { Platform, Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { HomeScreen } from "./src/screens/HomeScreen";
import { PumpsScreen } from "./src/screens/PumpsScreen";
import { TanksScreen } from "./src/screens/TanksScreen";
import { SalesScreen } from "./src/screens/SalesScreen";
import { ReportsScreen } from "./src/screens/ReportsScreen";
import { LitrDropletSvg } from "./src/components/SvgVisuals";
import { MobileSplashScreen } from "./src/components/MobileSplashScreen";
import { MobileStoreProvider, useMobileStore } from "./src/context/MobileStoreContext";
import { COLORS } from "./src/theme";

type TabKey = "home" | "pumps" | "tanks" | "sales" | "reports";

function MobileShell() {
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [showSplash, setShowSplash] = useState(true);
  const { toast, clearToast } = useMobileStore();

  return (
    <View style={Platform.OS === "web" ? styles.webBackdrop : styles.nativeFill}>
      <SafeAreaView style={Platform.OS === "web" ? styles.phoneFrame : styles.root}>
        <StatusBar style="light" />
        {showSplash && <MobileSplashScreen onFinish={() => setShowSplash(false)} />}

        {/* Top Header matching reference mockups */}
        <View style={styles.header}>
          <Pressable onPress={() => setActiveTab("home")} style={styles.brandRow}>
            <LitrDropletSvg size={24} />
            <Text style={styles.brandName}>Litr</Text>
          </Pressable>
          <View style={styles.headerActions}>
            <Pressable
              accessibilityLabel="Notifications & Alerts"
              onPress={() => setActiveTab("reports")}
              style={styles.iconBtn}
            >
              <Ionicons name="notifications-outline" size={20} color="#CBD5E1" />
              <View style={styles.bellDot} />
            </Pressable>
            <Pressable
              accessibilityLabel="Account & Settings"
              onPress={() => setActiveTab("pumps")}
              style={styles.iconBtn}
            >
              <Ionicons name="person-circle-outline" size={22} color="#CBD5E1" />
            </Pressable>
          </View>
        </View>

        {/* Screen Body */}
        <View style={styles.body}>
          {activeTab === "home" && <HomeScreen />}
          {activeTab === "pumps" && <PumpsScreen />}
          {activeTab === "tanks" && <TanksScreen />}
          {activeTab === "sales" && <SalesScreen />}
          {activeTab === "reports" && <ReportsScreen />}

          {toast && (
            <Pressable onPress={clearToast} style={styles.toastBanner}>
              <Ionicons name="checkmark-circle" size={16} color={COLORS.emerald} />
              <Text style={styles.toastText}>{toast}</Text>
            </Pressable>
          )}
        </View>

        {/* 5-Tab Bottom Navigation Bar matching reference mockups */}
        <View style={styles.tabBar}>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === "home" }}
            onPress={() => setActiveTab("home")}
            style={styles.tabItem}
          >
            <Ionicons
              name={activeTab === "home" ? "home" : "home-outline"}
              size={20}
              color={activeTab === "home" ? COLORS.cyanBright : "#64748B"}
            />
            <Text style={[styles.tabLabel, activeTab === "home" && styles.tabLabelActive]}>
              Home
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === "pumps" }}
            onPress={() => setActiveTab("pumps")}
            style={styles.tabItem}
          >
            <MaterialCommunityIcons
              name="gas-station"
              size={21}
              color={activeTab === "pumps" ? COLORS.cyanBright : "#64748B"}
            />
            <Text style={[styles.tabLabel, activeTab === "pumps" && styles.tabLabelActive]}>
              Pumps
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === "tanks" }}
            onPress={() => setActiveTab("tanks")}
            style={styles.tabItem}
          >
            <MaterialCommunityIcons
              name="propane-tank-outline"
              size={21}
              color={activeTab === "tanks" ? COLORS.cyanBright : "#64748B"}
            />
            <Text style={[styles.tabLabel, activeTab === "tanks" && styles.tabLabelActive]}>
              Tanks
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === "sales" }}
            onPress={() => setActiveTab("sales")}
            style={styles.tabItem}
          >
            <Ionicons
              name={activeTab === "sales" ? "cart" : "cart-outline"}
              size={20}
              color={activeTab === "sales" ? COLORS.cyanBright : "#64748B"}
            />
            <Text style={[styles.tabLabel, activeTab === "sales" && styles.tabLabelActive]}>
              Sales
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === "reports" }}
            onPress={() => setActiveTab("reports")}
            style={styles.tabItem}
          >
            <Ionicons
              name={activeTab === "reports" ? "stats-chart" : "stats-chart-outline"}
              size={19}
              color={activeTab === "reports" ? COLORS.cyanBright : "#64748B"}
            />
            <Text style={[styles.tabLabel, activeTab === "reports" && styles.tabLabelActive]}>
              Reports
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

export default function App() {
  return (
    <MobileStoreProvider>
      <MobileShell />
    </MobileStoreProvider>
  );
}

const styles = StyleSheet.create({
  nativeFill: { flex: 1, backgroundColor: COLORS.bgCanvas },
  webBackdrop: {
    flex: 1,
    backgroundColor: "#040A14",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
  },
  phoneFrame: {
    flex: 1,
    width: "100%",
    maxWidth: 405,
    maxHeight: 844,
    backgroundColor: COLORS.bgCanvas,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: "#1E3350",
    overflow: "hidden",
  },
  root: { flex: 1, backgroundColor: COLORS.bgCanvas },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: "#081322",
    borderBottomWidth: 1,
    borderBottomColor: "#14263D",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  brandName: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
    color: COLORS.textPrimary,
  },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBtn: { padding: 4, position: "relative" },
  bellDot: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.amber,
  },
  body: { flex: 1, position: "relative" },
  toastBanner: {
    position: "absolute",
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#0E2439",
    borderColor: "rgba(16,185,129,0.45)",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  toastText: { flex: 1, fontSize: 11, fontWeight: "600", color: "#D1FAE5" },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#172A44",
    backgroundColor: "#081322",
    paddingTop: 8,
    paddingBottom: 10,
    paddingHorizontal: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    minHeight: 42,
  },
  tabLabel: { fontSize: 10, fontWeight: "600", color: "#64748B" },
  tabLabelActive: { color: COLORS.cyanBright },
});
