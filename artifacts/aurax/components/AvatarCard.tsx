import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { PersonalityVersion } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface AvatarCardProps {
  version: PersonalityVersion;
  active: boolean;
  onPress: () => void;
}

export function AvatarCard({ version, active, onPress }: AvatarCardProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 20, stiffness: 200 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  return (
    <Animated.View style={animStyle}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          {
            borderRadius: colors.radius,
            borderColor: active
              ? version.gradientColors[0] + "AA"
              : colors.border,
            borderWidth: active ? 2 : 1,
            overflow: "hidden",
            shadowColor: active ? version.gradientColors[0] : "transparent",
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: active ? 0.5 : 0,
            shadowRadius: 16,
            elevation: active ? 8 : 0,
          },
        ]}
      >
        <LinearGradient
          colors={
            active
              ? (version.gradientColors as [string, string])
              : ([colors.card, colors.secondary] as [string, string])
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <View style={styles.header}>
            <View
              style={[
                styles.avatarCircle,
                {
                  backgroundColor: active
                    ? "rgba(255,255,255,0.2)"
                    : version.gradientColors[0] + "30",
                  borderColor: active
                    ? "rgba(255,255,255,0.4)"
                    : version.gradientColors[0] + "50",
                },
              ]}
            >
              <Text style={styles.avatarInitial}>
                {version.name.charAt(0)}
              </Text>
            </View>
            {active && (
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>ACTIVE</Text>
              </View>
            )}
          </View>
          <Text
            style={[
              styles.name,
              { color: active ? "#fff" : colors.foreground },
            ]}
          >
            {version.name}
          </Text>
          <Text
            style={[
              styles.tagline,
              {
                color: active ? "rgba(255,255,255,0.8)" : colors.mutedForeground,
              },
            ]}
          >
            {version.tagline}
          </Text>
          <View style={styles.traits}>
            {version.traits.slice(0, 3).map((trait) => (
              <View
                key={trait}
                style={[
                  styles.traitPill,
                  {
                    backgroundColor: active
                      ? "rgba(255,255,255,0.15)"
                      : version.gradientColors[0] + "20",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.traitText,
                    {
                      color: active ? "#fff" : version.gradientColors[0],
                    },
                  ]}
                >
                  {trait}
                </Text>
              </View>
            ))}
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    marginBottom: 12,
  },
  gradient: {
    padding: 18,
    gap: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
  },
  activeBadge: {
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  activeBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
  },
  tagline: {
    fontSize: 13,
    fontWeight: "500",
  },
  traits: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  traitPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  traitText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
