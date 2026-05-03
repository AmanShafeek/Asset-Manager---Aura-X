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
  { name: "index",    label: "Home",     icon: "home-outline",          iconActive: "home" },
  { name: "missions", label: "Missions", icon: "clipboard-outline",      iconActive: "clipboard" },
  { name: "practice", label: "Practice", icon: "mic-outline",            iconActive: "mic" },
  { name: "social",   label: "Social",   icon: "people-outline",         iconActive: "people" },
  { name: "profile",  label: "Profile",  icon: "person-circle-outline",  iconActive: "person-circle" },
];

const PILL_W = 58;
const PILL_H = 34;

interface TabButtonProps {
  tab: TabItem;
  isActive: boolean;
  onPress: () => void;
  tabW: number;
}

function TabButton({ tab, isActive, onPress, tabW }: TabButtonProps) {
  const colors = useColors();
  const iconScale = useRef(new Animated.Value(isActive ? 1 : 0.9)).current;
  const iconOpacity = useRef(new Animated.Value(isActive ? 1 : 0.4)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(iconScale, {
        toValue: isActive ? 1 : 0.88,
        useNativeDriver: true,
        speed: 30,
        bounciness: 4,
      }),
      Animated.timing(iconOpacity, {
        toValue: isActive ? 1 : 0.38,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isActive]);

  return (
    <TouchableOpacity activeOpacity={1} onPress={onPress} style={[styles.tab, { width: tabW }]}>
      <Animated.View style={[styles.iconWrap, { transform: [{ scale: iconScale }], opacity: iconOpacity }]}>
        <Ionicons
          name={(isActive ? tab.iconActive : tab.icon) as any}
          size={23}
          color={isActive ? colors.primary : colors.foreground}
        />
      </Animated.View>
      <Animated.Text
        style={[
          styles.label,
          {
            color: isActive ? colors.primary : colors.mutedForeground,
            fontFamily: isActive ? fonts.extraBold : fonts.semiBold,
            opacity: iconOpacity,
          },
        ]}
      >
        {tab.label}
      </Animated.Text>
    </TouchableOpacity>
  );
}

interface Props {
  state: any;
  descriptors: any;
  navigation: any;
}

export function AnimatedTabBar({ state, navigation }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  const tabW = width / TABS.length;
  const activeIndex = state.index;

  const pillX = useRef(new Animated.Value(activeIndex * tabW + (tabW - PILL_W) / 2)).current;
  const pillScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(pillX, {
        toValue: activeIndex * tabW + (tabW - PILL_W) / 2,
        useNativeDriver: true,
        damping: 22,
        stiffness: 260,
        mass: 0.7,
      }),
      Animated.sequence([
        Animated.spring(pillScale, { toValue: 0.82, useNativeDriver: true, speed: 60, bounciness: 0 }),
        Animated.spring(pillScale, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 12 }),
      ]),
    ]).start();
  }, [activeIndex, tabW]);

  const bottomPad = isWeb ? 12 : Math.max(insets.bottom, 16);
  const barH = 70;

  return (
    <View
      style={[
        styles.container,
        {
          height: barH + bottomPad,
          paddingHorizontal: 10,
          borderTopColor: colors.border,
          paddingBottom: bottomPad,
        },
      ]}
    >
      {/* Background */}
      {isIOS ? (
        <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]} />
      )}
      <View style={[StyleSheet.absoluteFill, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]} />

      {/* Gradient pill */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.pillWrap,
            { transform: [{ translateX: pillX }, { scale: pillScale }], top: 18 },
        ]}
      >
        <LinearGradient
          colors={[colors.primary + "22", colors.neonPink + "14"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.pill, { borderColor: colors.primary + "30" }]}
        />
      </Animated.View>

      {/* Tabs */}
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
            const event = navigation.emit({
              type: "tabPress",
              target: state.routes[index].key,
              canPreventDefault: true,
            });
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
    overflow: "hidden",
    paddingTop: 5,
  },
  pillWrap: {
    position: "absolute",
    left: 0,
    width: PILL_W,
    height: PILL_H,
  },
  pill: {
    width: PILL_W,
    height: PILL_H,
    borderRadius: PILL_H / 2,
    borderWidth: 1,
    flex: 1,
  },
  tab: {
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    paddingVertical: 10,
  },
  iconWrap: {
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 28,
  },
  label: {
    fontSize: 9.5,
    letterSpacing: 0.1,
  },
});
