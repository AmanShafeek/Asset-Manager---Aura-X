import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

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
    progress.value = withSpring(xp / xpToNext, {
      damping: 20,
      stiffness: 80,
    });
  }, [xp, xpToNext]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${Math.min(progress.value * 100, 100)}%`,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={[styles.levelText, { color: colors.primary }]}>
          LVL {level}
        </Text>
        <Text style={[styles.xpText, { color: colors.mutedForeground }]}>
          {xp} / {xpToNext} XP
        </Text>
      </View>
      <View
        style={[
          styles.track,
          { backgroundColor: colors.secondary, borderRadius: colors.radius },
        ]}
      >
        <Animated.View
          style={[
            styles.fill,
            barStyle,
            {
              borderRadius: colors.radius,
              backgroundColor: colors.primary,
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.8,
              shadowRadius: 6,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 6,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  levelText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1,
  },
  xpText: {
    fontSize: 12,
    fontWeight: "500",
  },
  track: {
    height: 8,
    width: "100%",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
  },
});
