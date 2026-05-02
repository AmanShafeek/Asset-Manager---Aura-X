import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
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
  { name: "index", label: "Home", icon: "home-outline", iconActive: "home" },
  { name: "missions", label: "Missions", icon: "radio-button-off-outline", iconActive: "radio-button-on" },
  { name: "practice", label: "Practice", icon: "mic-outline", iconActive: "mic" },
  { name: "social", label: "Social", icon: "people-outline", iconActive: "people" },
  { name: "profile", label: "Profile", icon: "person-circle-outline", iconActive: "person-circle" },
];

const PILL_W = 44;
const PILL_H = 44;

interface TabButtonProps {
  tab: TabItem;
  isActive: boolean;
  onPress: () => void;
  tabW: number;
}

function TabButton({ tab, isActive, onPress, tabW }: TabButtonProps) {
  const colors = useColors();
  const iconAnim = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(iconAnim, {
      toValue: isActive ? 1 : 0,
      useNativeDriver: true,
      speed: 28,
      bounciness: 5,
    }).start();
  }, [isActive]);

  const iconScale = iconAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.1],
  });

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={onPress}
      style={[styles.tab, { width: tabW }]}
    >
      <Animated.View style={[styles.iconWrap, { transform: [{ scale: iconScale }] }]}>
        <Ionicons
          name={(isActive ? tab.iconActive : tab.icon) as any}
          size={22}
          color={isActive ? colors.primary : colors.mutedForeground}
        />
      </Animated.View>
      <Text
        style={[
          styles.label,
          {
            color: isActive ? colors.primary : colors.mutedForeground,
            fontFamily: isActive ? fonts.bold : fonts.semiBold,
            opacity: isActive ? 1 : 0.65,
          },
        ]}
      >
        {tab.label}
      </Text>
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
        damping: 20,
        stiffness: 220,
        mass: 0.75,
      }),
      Animated.sequence([
        Animated.spring(pillScale, {
          toValue: 0.85,
          useNativeDriver: true,
          speed: 50,
          bounciness: 0,
        }),
        Animated.spring(pillScale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 18,
          bounciness: 10,
        }),
      ]),
    ]).start();
  }, [activeIndex, tabW]);

  const bottomPad = isWeb ? 16 : Math.max(insets.bottom, 16);

  return (
    <View
      style={[
        styles.container,
        {
          height: 58 + bottomPad,
          borderTopColor: colors.border,
          paddingBottom: bottomPad,
        },
      ]}
    >
      {/* Background */}
      {isIOS ? (
        <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]} />
      )}

      {/* Sliding pill indicator */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.pill,
          {
            backgroundColor: colors.primary + "16",
            borderColor: colors.primary + "28",
            transform: [{ translateX: pillX }, { scale: pillScale }],
          },
        ]}
      />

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
    borderTopWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    paddingTop: 4,
  },
  pill: {
    position: "absolute",
    top: 4,
    width: PILL_W,
    height: PILL_H,
    borderRadius: PILL_H / 2,
    borderWidth: 1,
  },
  tab: {
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    paddingVertical: 6,
  },
  iconWrap: {
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 28,
  },
  label: {
    fontSize: 9.5,
    letterSpacing: 0.2,
  },
});
