import React, { useEffect, useRef } from "react";
import { Animated, View } from "react-native";
import Svg, { Circle, Defs, Line, LinearGradient as SvgGradient, Path, Stop, Text as SvgText } from "react-native-svg";

import { fonts } from "@/constants/typography";
import { useColors } from "@/hooks/useColors";

interface RadarChartProps {
  values: number[];  // 0–100, length must equal labels.length
  labels: string[];
  size?: number;
  color?: string;
}

function polarToXY(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function buildPath(cx: number, cy: number, r: number, n: number, scale: number) {
  const pts = Array.from({ length: n }, (_, i) => polarToXY(cx, cy, r * scale, (360 / n) * i));
  return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ") + " Z";
}

export function RadarChart({ values, labels, size = 260, color }: RadarChartProps) {
  const colors = useColors();
  const accent = color ?? colors.primary;
  const n      = labels.length;
  const cx     = size / 2;
  const cy     = size / 2;
  const maxR   = size * 0.33;
  const labelR = size * 0.43;

  // Animate the filled polygon by scaling up from 0 to 1
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progress, { toValue: 1, duration: 950, delay: 200, useNativeDriver: false }).start();
  }, []);

  // We need the JS-driven interpolated path — because Animated can't directly drive SVG d prop,
  // we use a regular SVG with a full-scale polygon and animate opacity + scale wrapper instead.
  const opacityFill  = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 0.22] });
  const opacityStroke= progress.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] });

  // Data polygon
  const dataPts = values.map((v, i) => polarToXY(cx, cy, maxR * Math.min(v / 100, 1), (360 / n) * i));
  const dataPath = dataPts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ") + " Z";

  // Grid levels
  const gridLevels = [0.25, 0.5, 0.75, 1];

  return (
    <View>
      <Svg width={size} height={size}>
        <Defs>
          <SvgGradient id="radarFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%"   stopColor={accent} stopOpacity={0.28} />
            <Stop offset="100%" stopColor={accent} stopOpacity={0.06} />
          </SvgGradient>
        </Defs>

        {/* ── Grid rings ── */}
        {gridLevels.map((lvl, i) => (
          <Path key={i} d={buildPath(cx, cy, maxR, n, lvl)} fill="none" stroke={accent + "1A"} strokeWidth={1} />
        ))}

        {/* ── Axis lines ── */}
        {labels.map((_, i) => {
          const end = polarToXY(cx, cy, maxR, (360 / n) * i);
          return <Line key={i} x1={cx} y1={cy} x2={end.x} y2={end.y} stroke={accent + "22"} strokeWidth={1} />;
        })}

        {/* ── Center ── */}
        <Circle cx={cx} cy={cy} r={2.5} fill={accent + "50"} />

        {/* ── Filled polygon ── */}
        <Path d={dataPath} fill="url(#radarFill)" stroke={accent} strokeWidth={1.5} strokeLinejoin="round" />

        {/* ── Axis labels ── */}
        {labels.map((lbl, i) => {
          const lp  = polarToXY(cx, cy, labelR, (360 / n) * i);
          const val = values[i] ?? 0;
          const anchor = Math.abs(lp.x - cx) < 6 ? "middle" : lp.x < cx ? "end" : "start";
          return (
            <React.Fragment key={i}>
              <SvgText x={lp.x} y={lp.y - 5}  fill={colors.mutedForeground} fontSize={8.5}  textAnchor={anchor} fontFamily={fonts.bold} letterSpacing={0.4}>
                {lbl.toUpperCase()}
              </SvgText>
              <SvgText x={lp.x} y={lp.y + 8} fill={accent}                  fontSize={10.5} textAnchor={anchor} fontFamily={fonts.extraBold}>
                {val}
              </SvgText>
            </React.Fragment>
          );
        })}

        {/* ── Axis dot markers ── */}
        {dataPts.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={3} fill={accent} opacity={0.75} />
        ))}
      </Svg>
    </View>
  );
}
