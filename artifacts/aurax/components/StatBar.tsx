import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { fonts } from "@/constants/typography";
import { useColors } from "@/hooks/useColors";

interface StatBarProps {
  label: string;
  value: number;
  color: string;
  delay?: number;
}

export function StatBar({ label, value, color, delay = 0 }: StatBarProps) {
  const colors = useColors();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(delay, withTiming(value / 100, { duration: 900 }));
  }, [value, delay]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${Math.min(progress.value * 100, 100)}%`,
  }));

  return (
    <View style={styles.row}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>{label}</Text>
        <Text style={[styles.value, { color: color, fontFamily: fonts.bold }]}>{value}%</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.secondary }]}>
        <Animated.View style={[styles.fill, fillStyle, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, marginBottom: 18 },
  labelRow: { flexDirection: "row", justifyContent: "space-between" },
  label: { fontSize: 13 },
  value: { fontSize: 13 },
  track: { height: 4, borderRadius: 2, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 2 },
});
