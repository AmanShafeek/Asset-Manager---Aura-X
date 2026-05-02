import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Mission } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_COLORS: Record<string, string> = {
  confidence: "#7C3AED",
  social: "#EC4899",
  presence: "#06B6D4",
  communication: "#10B981",
};

const CATEGORY_ICONS: Record<string, string> = {
  confidence: "lightning-bolt",
  social: "account-group",
  presence: "eye",
  communication: "chat-processing",
};

interface MissionCardProps {
  mission: Mission;
  onComplete: (id: string) => void;
}

export function MissionCard({ mission, onComplete }: MissionCardProps) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const categoryColor = CATEGORY_COLORS[mission.category] ?? colors.primary;

  const handleComplete = () => {
    if (mission.completed) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.96,
        useNativeDriver: true,
        speed: 30,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 20,
      }),
    ]).start();
    Animated.timing(fadeAnim, {
      toValue: 0.5,
      duration: 300,
      useNativeDriver: true,
    }).start();
    onComplete(mission.id);
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleComplete}
        disabled={mission.completed}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderRadius: colors.radius,
            borderColor: mission.completed ? colors.border : categoryColor + "40",
            borderWidth: 1,
          },
        ]}
      >
        <Animated.View style={[styles.inner, { opacity: fadeAnim }]}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: categoryColor + "20" },
            ]}
          >
            <MaterialCommunityIcons
              name={CATEGORY_ICONS[mission.category] as any}
              size={22}
              color={categoryColor}
            />
          </View>
          <View style={styles.content}>
            <Text
              style={[
                styles.title,
                {
                  color: mission.completed
                    ? colors.mutedForeground
                    : colors.foreground,
                  textDecorationLine: mission.completed
                    ? "line-through"
                    : "none",
                },
              ]}
              numberOfLines={1}
            >
              {mission.title}
            </Text>
            <Text
              style={[styles.description, { color: colors.mutedForeground }]}
              numberOfLines={2}
            >
              {mission.description}
            </Text>
          </View>
          <View style={styles.right}>
            <View
              style={[
                styles.xpBadge,
                { backgroundColor: categoryColor + "20" },
              ]}
            >
              <Text style={[styles.xpText, { color: categoryColor }]}>
                +{mission.xp}
              </Text>
            </View>
            {mission.completed ? (
              <Ionicons
                name="checkmark-circle"
                size={28}
                color={colors.neonGreen}
              />
            ) : (
              <View
                style={[
                  styles.emptyCircle,
                  { borderColor: colors.border },
                ]}
              />
            )}
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 10,
    overflow: "hidden",
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  description: {
    fontSize: 12,
    lineHeight: 16,
  },
  right: {
    alignItems: "center",
    gap: 6,
  },
  xpBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  xpText: {
    fontSize: 12,
    fontWeight: "700",
  },
  emptyCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
  },
});
