import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { LitrDropletSvg } from "./SvgVisuals";
import { COLORS } from "../theme";

export function MobileSplashScreen({ onFinish }: { onFinish: () => void }) {
  const [progress, setProgress] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const dropY = useRef(new Animated.Value(-16)).current;
  const dropScale = useRef(new Animated.Value(0.75)).current;
  const floatY = useRef(new Animated.Value(0)).current;
  const rippleScale = useRef(new Animated.Value(0.8)).current;
  const rippleOpacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(dropScale, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }),
      Animated.timing(dropY, {
        toValue: 0,
        duration: 550,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, { toValue: -6, duration: 900, useNativeDriver: true }),
        Animated.timing(floatY, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.parallel([
        Animated.timing(rippleScale, { toValue: 1.75, duration: 1400, useNativeDriver: true }),
        Animated.timing(rippleOpacity, { toValue: 0, duration: 1400, useNativeDriver: true }),
      ])
    ).start();

    let current = 0;
    const interval = setInterval(() => {
      current = Math.min(100, current + (current < 70 ? 6 : 4));
      setProgress(current);
      if (current >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }).start(() => onFinish());
        }, 160);
      }
    }, 80);

    return () => clearInterval(interval);
  }, [dropScale, dropY, fadeAnim, floatY, onFinish, rippleOpacity, rippleScale]);

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
      <View style={styles.logoArea}>
        <Animated.View
          style={[
            styles.rippleRing,
            { opacity: rippleOpacity, transform: [{ scale: rippleScale }] },
          ]}
        />
        <Animated.View
          style={{
            transform: [
              { translateY: Animated.add(dropY, floatY) },
              { scale: dropScale },
            ],
          }}
        >
          <LitrDropletSvg size={72} />
        </Animated.View>
      </View>

      <Text style={styles.brand}>Litr</Text>
      <Text style={styles.tagline}>EVERY DROP COUNTS</Text>

      <View style={styles.progressBlock}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${progress}%` }]} />
        </View>
        <View style={styles.progressRow}>
          <Text style={styles.loadingText}>Loading</Text>
          <Text style={styles.pctText}>{progress}%</Text>
        </View>
      </View>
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
    padding: 28,
  },
  logoArea: {
    width: 110,
    height: 110,
    alignItems: "center",
    justifyContent: "center",
  },
  rippleRing: {
    position: "absolute",
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1.5,
    borderColor: "rgba(56, 189, 248, 0.55)",
  },
  brand: {
    fontSize: 34,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginTop: 8,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.textSecondary,
    letterSpacing: 2.6,
    marginTop: 4,
  },
  progressBlock: { width: 200, marginTop: 40, gap: 6 },
  track: {
    height: 4,
    backgroundColor: "#13233A",
    borderRadius: 999,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: COLORS.cyanBright,
    borderRadius: 999,
  },
  progressRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  loadingText: { fontSize: 10, color: COLORS.textMuted },
  pctText: {
    fontSize: 10,
    fontWeight: "700",
    color: COLORS.cyanBright,
    fontVariant: ["tabular-nums"],
  },
});
