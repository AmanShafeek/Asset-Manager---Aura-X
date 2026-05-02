import { LinearGradient } from "expo-linear-gradient";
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
    progress.value = withSpring(xp / xpToNext, { damping: 22, stiffness: 70 });
  }, [xp, xpToNext]);

  const wrapStyle = useAnimatedStyle(() => ({
    width: `${Math.min(progress.value * 100, 100)}%` as any,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <View style={[styles.levelBadge, { backgroundColor: colors.primary + "18" }]}>
          <Text style={[styles.levelTag, { color: colors.primary, fontFamily: fonts.extraBold }]}>
            LVL {level}
          </Text>
        </View>
        <Text style={[styles.xpText, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
          {xp} / {xpToNext} XP
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.secondary }]}>
        <Animated.View style={[styles.fillWrap, wrapStyle]}>
          <LinearGradient
            colors={[colors.primary, colors.neonPink]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", gap: 10 },
  labelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  levelBadge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 8 },
  levelTag: { fontSize: 12 },
  xpText: { fontSize: 12 },
  track: { height: 6, borderRadius: 3, overflow: "hidden" },
  fillWrap: { height: "100%", borderRadius: 3, overflow: "hidden" },
});
