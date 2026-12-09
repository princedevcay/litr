import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Line,
  LinearGradient,
  Path,
  Polyline,
  Rect,
  Stop,
} from "react-native-svg";
import { DEMO_DAILY_TREND } from "@litr/shared";
import { COLORS } from "../theme";

export function LitrDropletSvg({ size = 26 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <Defs>
        <LinearGradient id="m-cyan" x1="10" y1="3" x2="21" y2="37" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#67E8F9" />
          <Stop offset="50%" stopColor="#0EA5E9" />
          <Stop offset="100%" stopColor="#0369A1" />
        </LinearGradient>
        <LinearGradient id="m-amber" x1="25" y1="14" x2="27" y2="36" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#FDE047" />
          <Stop offset="52%" stopColor="#F59E0B" />
          <Stop offset="100%" stopColor="#EA580C" />
        </LinearGradient>
      </Defs>
      {/* Left/main cyan crescent droplet */}
      <Path
        d="M19 2.5C13.2 11.2 7 18.2 7 25.2C7 31.9 12.1 36.8 18.8 36.8C16.1 34.4 14.6 31.1 14.9 27.1C15.3 21.9 18.9 17.5 23.6 12.9C22 9.4 20.5 5.9 19 2.5Z"
        fill="url(#m-cyan)"
      />
      {/* Subtle cyan left specular highlight */}
      <Path
        d="M13.6 17.4C11.1 21.1 10.1 24.4 10.7 28.2C11.1 30.5 12.2 32.1 13.4 33.1C11.8 29.8 11.7 25.1 13.6 17.4Z"
        fill="#BAE6FD"
        fillOpacity={0.35}
      />
      {/* Right nested golden-amber flame droplet with clean separation gap */}
      <Path
        d="M26.4 14.2C22.4 18.9 18.6 23.1 18.6 28.1C18.6 32.8 21.8 36.4 26 36.4C30.4 36.4 33.6 32.7 33.6 27.9C33.6 22.7 29.5 18 26.4 14.2Z"
        fill="url(#m-amber)"
      />
      {/* Subtle warm gold inner sheen */}
      <Path
        d="M26.2 21.4C24.5 24 23.1 26.5 23.3 29.3C23.5 31.6 24.9 33.1 26.6 33.2C28.4 33.3 29.7 31.6 29.6 29.2C29.5 26.5 27.9 23.9 26.2 21.4Z"
        fill="#FEF08A"
        fillOpacity={0.45}
      />
    </Svg>
  );
}

export function TankCylinderSvg({
  pct,
  color,
}: {
  pct: number;
  color: string;
}) {
  const clamped = Math.max(8, Math.min(100, pct));
  const bodyH = 44;
  const fillH = (clamped / 100) * bodyH;
  const fillY = 14 + (bodyH - fillH);

  return (
    <Svg width={48} height={66} viewBox="0 0 48 66" fill="none">
      {/* Tank shell */}
      <Rect
        x={6}
        y={10}
        width={36}
        height={48}
        rx={8}
        fill="#0A1525"
        stroke="#334E73"
        strokeWidth={1.8}
      />
      {/* Liquid fill */}
      <Rect
        x={8}
        y={fillY}
        width={32}
        height={fillH}
        rx={5}
        fill={color}
        fillOpacity={0.85}
      />
      {/* Top surface ellipse */}
      <Ellipse cx={24} cy={fillY + 1} rx={15.5} ry={3.2} fill={color} />
      {/* Tank top rim */}
      <Ellipse cx={24} cy={12} rx={16} ry={3.5} fill="#102038" stroke="#334E73" strokeWidth={1.4} />
      {/* Cap */}
      <Rect x={19} y={5} width={10} height={5} rx={2} fill="#334E73" />
    </Svg>
  );
}

export function CapacityRingSvg({
  pct,
  color,
}: {
  pct: number;
  color: string;
}) {
  const r = 24;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <View style={styles.ringWrap}>
      <Svg width={62} height={62} viewBox="0 0 62 62">
        <Circle cx={31} cy={31} r={r} stroke="#1B2E4B" strokeWidth={5.5} fill="none" />
        <Circle
          cx={31}
          cy={31}
          r={r}
          stroke={color}
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={offset}
          fill="none"
          rotation={-90}
          origin="31, 31"
        />
      </Svg>
      <View style={styles.ringCenter}>
        <Text style={styles.ringPct}>{pct}%</Text>
        <Text style={styles.ringSub}>Capacity</Text>
      </View>
    </View>
  );
}

export function PaymentDonutSvg() {
  const r = 34;
  const circ = 2 * Math.PI * r; // ~213.6
  const cashLen = circ * 0.45;
  const cardLen = circ * 0.35;
  const momoLen = circ * 0.2;

  return (
    <Svg width={96} height={96} viewBox="0 0 96 96">
      <Circle
        cx={48}
        cy={48}
        r={r}
        fill="none"
        stroke="#0EA5E9"
        strokeWidth={16}
        strokeDasharray={`${cashLen} ${circ}`}
        strokeDashoffset={0}
        rotation={-90}
        origin="48, 48"
      />
      <Circle
        cx={48}
        cy={48}
        r={r}
        fill="none"
        stroke="#94A3B8"
        strokeWidth={16}
        strokeDasharray={`${cardLen} ${circ}`}
        strokeDashoffset={-cashLen}
        rotation={-90}
        origin="48, 48"
      />
      <Circle
        cx={48}
        cy={48}
        r={r}
        fill="none"
        stroke="#F59E0B"
        strokeWidth={16}
        strokeDasharray={`${momoLen} ${circ}`}
        strokeDashoffset={-(cashLen + cardLen)}
        rotation={-90}
        origin="48, 48"
      />
    </Svg>
  );
}

export function SalesVsDipChartSvg() {
  const vals = DEMO_DAILY_TREND.flatMap((d) => [d.pumpSalesLitres, d.tankDrawdownLitres]);
  const maxV = Math.max(...vals);
  const minV = Math.min(...vals) - 1800;
  const span = Math.max(maxV - minV, 1);

  const mapCoords = (arr: number[]) =>
    arr.map((v, i) => ({
      x: 18 + (i / (arr.length - 1)) * 274,
      y: 96 - ((v - minV) / span) * 76,
    }));

  const salesCoords = mapCoords(DEMO_DAILY_TREND.map((d) => d.pumpSalesLitres));
  const dipCoords = mapCoords(DEMO_DAILY_TREND.map((d) => d.tankDrawdownLitres));

  const toPoly = (pts: { x: number; y: number }[]) =>
    pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  return (
    <View>
      <Svg width="100%" height={112} viewBox="0 0 310 112">
        {[20, 48, 76, 100].map((y) => (
          <Line
            key={y}
            x1={12}
            y1={y}
            x2={298}
            y2={y}
            stroke="#1C324E"
            strokeDasharray="3 3"
            strokeWidth={1}
          />
        ))}
        <Polyline
          fill="none"
          stroke="#22D3EE"
          strokeWidth={2.5}
          points={toPoly(salesCoords)}
        />
        <Polyline
          fill="none"
          stroke="#F59E0B"
          strokeWidth={2.2}
          points={toPoly(dipCoords)}
        />
        {salesCoords.map((p, idx) => (
          <Circle key={`s-${idx}`} cx={p.x} cy={p.y} r={3.2} fill="#22D3EE" />
        ))}
        {dipCoords.map((p, idx) => (
          <Circle key={`d-${idx}`} cx={p.x} cy={p.y} r={3} fill="#F59E0B" />
        ))}
      </Svg>
      <View style={styles.axisRow}>
        {DEMO_DAILY_TREND.map((d) => (
          <Text key={d.day} style={styles.axisLabel}>
            {d.day}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ringWrap: { width: 62, height: 62, alignItems: "center", justifyContent: "center" },
  ringCenter: { position: "absolute", alignItems: "center", justifyContent: "center" },
  ringPct: { fontSize: 13, fontWeight: "800", color: COLORS.textPrimary, fontVariant: ["tabular-nums"] },
  ringSub: { fontSize: 8, color: COLORS.textSecondary, marginTop: -1 },
  axisRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 8, marginTop: 2 },
  axisLabel: { fontSize: 10, color: COLORS.textSecondary },
});
