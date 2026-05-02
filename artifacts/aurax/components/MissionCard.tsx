import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { fonts } from "@/constants/typography";
import { Mission } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_COLORS: Record<string, string> = {
  confidence:    "#9061F9",
  social:        "#F472B6",
  presence:      "#22D3EE",
  communication: "#34D399",
};

interface MissionCardProps {
  mission: Mission;
  onComplete: (id: string) => void;
  delay?: number;
}

export function MissionCard({ mission, onComplete, delay = 0 }: MissionCardProps) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const dot       = CATEGORY_COLORS[mission.category] ?? colors.primary;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, { toValue: 0, duration: 360, delay, useNativeDriver: true }),
      Animated.timing(fadeAnim,  { toValue: 1, duration: 360, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleComplete = () => {
    if (mission.completed) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, speed: 40 }),
      Animated.spring(scaleAnim, { toValue: 1,    useNativeDriver: true, speed: 25 }),
    ]).start(() => onComplete(mission.id));
  };

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }, { translateY: slideAnim }],
        opacity: fadeAnim,
      }}
    >
      <TouchableOpacity
        activeOpacity={0.72}
        onPress={handleComplete}
        disabled={mission.completed}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: mission.completed ? 0.45 : 1,
          },
        ]}
      >
        {/* Left accent bar */}
        <View style={[styles.accentBar, { backgroundColor: dot }]} />

        <View style={styles.body}>
          <Text
            style={[
              styles.title,
              {
                color: colors.foreground,
                fontFamily: fonts.bold,
                textDecorationLine: mission.completed ? "line-through" : "none",
              },
            ]}
            numberOfLines={1}
          >
            {mission.title}
          </Text>
          <Text
            style={[styles.desc, { color: colors.mutedForeground, fontFamily: fonts.regular }]}
            numberOfLines={1}
          >
            {mission.description}
          </Text>
        </View>

        <View style={styles.right}>
          <View style={[styles.xpBadge, { backgroundColor: dot + "18" }]}>
            <Text style={[styles.xp, { color: dot, fontFamily: fonts.extraBold }]}>+{mission.xp}</Text>
          </View>
          {mission.completed ? (
            <Ionicons name="checkmark-circle" size={26} color={colors.neonGreen} />
          ) : (
            <View style={[styles.circle, { borderColor: colors.border }]} />
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    gap: 14,
    paddingRight: 16,
    paddingVertical: 15,
  },
  accentBar: {
    width: 3,
    alignSelf: "stretch",
    borderRadius: 0,
    minHeight: 48,
  },
  body: { flex: 1, gap: 4 },
  title: { fontSize: 14.5 },
  desc: { fontSize: 12, lineHeight: 16 },
  right: { alignItems: "center", gap: 7 },
  xpBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  xp: { fontSize: 12 },
  circle: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5 },
});
