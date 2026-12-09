import React, { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { LitrDropletSvg } from "./SvgVisuals";
import { COLORS } from "../theme";

const STAGES = [
  { threshold: 0, label: "Connecting forecourt telemetry…" },
  { threshold: 30, label: "Syncing underground tank ATG & dips…" },
  { threshold: 62, label: "Verifying shift ledger & loss prevention…" },
  { threshold: 88, label: "Ready — launching Litr" },
];

export function MobileSplashScreen({ onFinish }: { onFinish: () => void }) {
  const [progress, setProgress] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 65,
      useNativeDriver: true,
    }).start();

    let current = 0;
    const interval = setInterval(() => {
      current = Math.min(100, current + (current < 70 ? 6 : 4));
      setProgress(current);
      if (current >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 320,
            useNativeDriver: true,
          }).start(() => onFinish());
        }, 180);
      }
    }, 85);

    return () => clearInterval(interval);
  }, [fadeAnim, onFinish, scaleAnim]);

  const stage = [...STAGES].reverse().find((s) => progress >= s.threshold) ?? STAGES[0];

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
      <Animated.View style={[styles.centerBlock, { transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.logoCard}>
          <LitrDropletSvg size={54} />
          <Text style={styles.brand}>Litr</Text>
          <Text style={styles.subBrand}>FUEL STATION MANAGEMENT</Text>
        </View>

        <Text style={styles.tagline}>
          Every drop counts. Every sale matters.
        </Text>
        <Text style={styles.desc}>
          Every loss must be accounted for — pump monitoring, tank reconciliation &amp; loss prevention.
        </Text>

        <View style={styles.progressBlock}>
          <View style={styles.progressHeader}>
            <Text style={styles.stageText}>{stage.label}</Text>
            <Text style={styles.pctText}>{progress}%</Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${progress}%` }]} />
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    backgroundColor: "#060F1D",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  centerBlock: { width: "100%", alignItems: "center" },
  logoCard: {
    alignItems: "center",
    backgroundColor: "#0B1728",
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 32,
    paddingVertical: 22,
    marginBottom: 20,
  },
  brand: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginTop: 8,
    letterSpacing: -0.4,
  },
  subBrand: {
    fontSize: 9,
    fontWeight: "700",
    color: COLORS.textSecondary,
    letterSpacing: 2,
    marginTop: 3,
  },
  tagline: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
    textAlign: "center",
  },
  desc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
  },
  progressBlock: { width: "100%", marginTop: 28, gap: 8 },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  stageText: { fontSize: 11, color: "#CBD5E1", fontWeight: "600" },
  pctText: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.cyanBright,
    fontVariant: ["tabular-nums"],
  },
  track: {
    height: 7,
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
    borderWidth: 1,
    borderRadius: 999,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: COLORS.cyanBright,
    borderRadius: 999,
  },
});
