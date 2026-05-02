import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

import { useColors } from "@/hooks/useColors";

interface GradientCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  gradientColors?: string[];
  onPress?: () => void;
  borderGlow?: string;
  padding?: number;
}

export function GradientCard({
  children,
  style,
  gradientColors,
  onPress,
  borderGlow,
  padding = 16,
}: GradientCardProps) {
  const colors = useColors();

  const containerStyle: ViewStyle = {
    borderRadius: colors.radius,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: borderGlow ?? colors.border,
  };

  if (borderGlow) {
    Object.assign(containerStyle, {
      shadowColor: borderGlow,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 8,
    });
  }

  const inner = gradientColors ? (
    <LinearGradient
      colors={gradientColors as [string, string, ...string[]]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.gradient, { padding }]}
    >
      {children}
    </LinearGradient>
  ) : (
    <View
      style={[
        styles.solid,
        { backgroundColor: colors.card, padding },
      ]}
    >
      {children}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        style={[containerStyle, style]}
      >
        {inner}
      </TouchableOpacity>
    );
  }

  return <View style={[containerStyle, style]}>{inner}</View>;
}

const styles = StyleSheet.create({
  gradient: {
    width: "100%",
  },
  solid: {
    width: "100%",
  },
});
