import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fonts } from "@/constants/typography";
import { useColors } from "@/hooks/useColors";

interface TabItem {
  name: string;
  label: string;
  icon: string;
  iconActive: string;
}

const TABS: TabItem[] = [
  { name: "index",    label: "Home",     icon: "home-outline",         iconActive: "home" },
  { name: "missions", label: "Missions", icon: "clipboard-outline",     iconActive: "clipboard" },
  { name: "practice", label: "Practice", icon: "mic-outline",           iconActive: "mic" },
  { name: "social",   label: "Social",   icon: "people-outline",        iconActive: "people" },
  { name: "profile",  label: "Profile",  icon: "person-circle-outline", iconActive: "person-circle" },
];

const PILL_W = 58;
const PILL_H = 36;

function TabButton({ tab, isActive, onPress, tabW }: { tab: TabItem; isActive: boolean; onPress: () => void; tabW: number }) {
  const colors = useColors();
  const scale   = useRef(new Animated.Value(isActive ? 1 : 0.88)).current;
  const opacity = useRef(new Animated.Value(isActive ? 1 : 0.38)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale,   { toValue: isActive ? 1 : 0.88, useNativeDriver: true, speed: 30, bounciness: 4 }),
      Animated.timing(opacity, { toValue: isActive ? 1 : 0.38, duration: 200, useNativeDriver: true }),
    ]).start();
  }, [isActive]);

  return (
    <TouchableOpacity activeOpacity={1} onPress={onPress} style={[styles.tab, { width: tabW }]}>
      <Animated.View style={[styles.iconWrap, { transform: [{ scale }], opacity }]}>
        <Ionicons
          name={(isActive ? tab.iconActive : tab.icon) as any}
          size={22}
          color={isActive ? colors.primary : colors.foreground}
        />
      </Animated.View>
      <Animated.Text
        style={[
          styles.label,
          {
            color: isActive ? colors.primary : colors.mutedForeground,
            fontFamily: isActive ? fonts.extraBold : fonts.semiBold,
            opacity,
          },
        ]}
      >
        {tab.label}
      </Animated.Text>
    </TouchableOpacity>
  );
}

export function AnimatedTabBar({ state, navigation }: { state: any; descriptors: any; navigation: any }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  const tabW        = width / TABS.length;
  const activeIndex = state.index;

  // Pill X: center the pill within each tab slot, no horizontal padding offset
  const pillTargetX = (idx: number) => idx * tabW + (tabW - PILL_W) / 2;

  const pillX     = useRef(new Animated.Value(pillTargetX(activeIndex))).current;
  const pillScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(pillX, {
        toValue: pillTargetX(activeIndex),
        useNativeDriver: true,
        damping: 22,
        stiffness: 280,
        mass: 0.65,
      }),
      Animated.sequence([
        Animated.spring(pillScale, { toValue: 0.84, useNativeDriver: true, speed: 60, bounciness: 0 }),
        Animated.spring(pillScale, { toValue: 1,    useNativeDriver: true, speed: 16, bounciness: 10 }),
      ]),
    ]).start();
  }, [activeIndex]);

  const bottomPad = isWeb ? 12 : Math.max(insets.bottom, 12);
  const barH      = 72;

  return (
    <View
      style={[
        styles.container,
        {
          height: barH + bottomPad,
          paddingBottom: bottomPad,
          borderTopColor: colors.border,
        },
      ]}
    >
      {/* Background */}
      {isIOS ? (
        <BlurView intensity={55} tint="dark" style={StyleSheet.absoluteFill} />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background + "F5" }]} />
      )}
      <View style={[StyleSheet.absoluteFill, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]} />

      {/* Animated gradient pill */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.pillWrap,
          { transform: [{ translateX: pillX }, { scale: pillScale }] },
        ]}
      >
        <LinearGradient
          colors={[colors.primary + "22", colors.neonPink + "10"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.pill, { borderColor: colors.primary + "2E" }]}
        />
      </Animated.View>

      {/* Tab buttons */}
      {TABS.map((tab, index) => (
        <TabButton
          key={tab.name}
          tab={tab}
          isActive={index === activeIndex}
          tabW={tabW}
          onPress={() => {
            if (index !== activeIndex) {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }
            const event = navigation.emit({ type: "tabPress", target: state.routes[index].key, canPreventDefault: true });
            if (!event.defaultPrevented) {
              navigation.navigate({ name: state.routes[index].name, merge: true });
            }
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 6,
    overflow: "hidden",
  },
  pillWrap: {
    position: "absolute",
    top: 10,
    left: 0,
    width: PILL_W,
    height: PILL_H,
  },
  pill: {
    width: PILL_W,
    height: PILL_H,
    borderRadius: PILL_H / 2,
    borderWidth: 1,
  },
  tab: {
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
    paddingVertical: 6,
  },
  iconWrap: {
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 25,
  },
  label: {
    fontSize: 8,
    letterSpacing: 0.35,
    textTransform: "uppercase",
  },
});
