import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { fonts } from "@/constants/typography";
import { Mission } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_COLORS: Record<string, string> = {
  confidence: "#7C3AED",
  social: "#EC4899",
  presence: "#06B6D4",
  communication: "#22C55E",
};

interface MissionCardProps {
  mission: Mission;
  onComplete: (id: string) => void;
  delay?: number;
}

export function MissionCard({ mission, onComplete, delay = 0 }: MissionCardProps) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const dot = CATEGORY_COLORS[mission.category] ?? colors.primary;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 380,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 380,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleComplete = () => {
    if (mission.completed) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, speed: 40 }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 25 }),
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
        activeOpacity={0.7}
        onPress={handleComplete}
        disabled={mission.completed}
        style={[styles.card, { borderBottomColor: colors.border, opacity: mission.completed ? 0.42 : 1 }]}
      >
        <View style={[styles.dot, { backgroundColor: dot }]} />
        <View style={styles.content}>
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
          <Text style={[styles.desc, { color: colors.mutedForeground, fontFamily: fonts.regular }]} numberOfLines={1}>
            {mission.description}
          </Text>
        </View>
        <View style={styles.right}>
          <Text style={[styles.xp, { color: mission.completed ? colors.mutedForeground : dot, fontFamily: fonts.bold }]}>
            +{mission.xp}
          </Text>
          {mission.completed ? (
            <Ionicons name="checkmark-circle" size={24} color={colors.neonGreen} />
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
    paddingVertical: 17,
    gap: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dot: { width: 7, height: 7, borderRadius: 4, flexShrink: 0 },
  content: { flex: 1, gap: 4 },
  title: { fontSize: 15 },
  desc: { fontSize: 12, lineHeight: 16 },
  right: { alignItems: "center", gap: 6 },
  xp: { fontSize: 12 },
  circle: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5 },
});
