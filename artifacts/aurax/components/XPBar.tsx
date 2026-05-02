import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { fonts } from "@/constants/typography";
import { useColors } from "@/hooks/useColors";

interface XPBarProps {
  xp: number;
  xpToNext: number;
  level: number;
}

export function XPBar({ xp, xpToNext, level }: XPBarProps) {
  const colors = useColors();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withSpring(xp / xpToNext, { damping: 24, stiffness: 80 });
  }, [xp, xpToNext]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${Math.min(progress.value * 100, 100)}%`,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={[styles.levelTag, { color: colors.primary, fontFamily: fonts.bold }]}>
          LVL {level}
        </Text>
        <Text style={[styles.xpText, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
          {xp} / {xpToNext} XP
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.secondary }]}>
        <Animated.View style={[styles.fill, barStyle, { backgroundColor: colors.primary }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", gap: 8 },
  labelRow: { flexDirection: "row", justifyContent: "space-between" },
  levelTag: { fontSize: 12, letterSpacing: 0.5 },
  xpText: { fontSize: 12 },
  track: { height: 4, borderRadius: 2, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 2 },
});
