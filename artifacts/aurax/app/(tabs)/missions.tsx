import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MissionCard } from "@/components/MissionCard";
import { fonts } from "@/constants/typography";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function MissionsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { missions, completeMission, resetDailyMissions, user } = useApp();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 60 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const heroAnim    = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(heroAnim,    { toValue: 1, duration: 280, useNativeDriver: true }),
      Animated.timing(contentAnim, { toValue: 1, duration: 320, delay: 90, useNativeDriver: true }),
    ]).start();
  }, []);

  const fs = (anim: Animated.Value, y = 14) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }],
  });

  const completed  = missions.filter((m) => m.completed).length;
  const totalXP    = missions.filter((m) => m.completed).reduce((s, m) => s + m.xp, 0);
  const progress   = missions.length > 0 ? completed / missions.length : 0;
  const isDone     = completed === missions.length && missions.length > 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: bottomPad + 108 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Missions</Text>

        <Animated.View style={fs(heroAnim)}>
          {/* Big counter */}
          <View style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <LinearGradient
              colors={[colors.primary + "12", "transparent"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroTop}>
              <View>
                <View style={styles.counterRow}>
                  <Text style={[styles.counterBig, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
                    {completed}
                  </Text>
                  <Text style={[styles.counterOf, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
                    /{missions.length}
                  </Text>
                </View>
                <Text style={[styles.counterLabel, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
                  {isDone ? "All done — legendary 🔥" : "missions complete"}
                </Text>
              </View>
              <View style={styles.xpBlock}>
                <Text style={[styles.xpNum, { color: colors.primary, fontFamily: fonts.extraBold }]}>
                  +{totalXP}
                </Text>
                <Text style={[styles.xpLabel, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
                  XP earned
                </Text>
              </View>
            </View>

            {/* Thick progress bar */}
            <View style={[styles.progressTrack, { backgroundColor: colors.secondary }]}>
              <LinearGradient
                colors={isDone ? [colors.neonGreen, colors.neonCyan] : [colors.primary, colors.neonPink]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${progress * 100}%` }]}
              />
            </View>
          </View>

          {/* Mini stats */}
          <View style={[styles.miniStats, { borderColor: colors.border }]}>
            {[
              { icon: "flame"   as const, label: "Streak",   value: String(user.streak),                  color: colors.neonYellow },
              { icon: "trophy"  as const, label: "All time",  value: String(user.totalMissionsCompleted),  color: colors.primary },
            ].map((s, i) => (
              <View
                key={s.label}
                style={[
                  styles.miniStat,
                  i === 0 && { borderRightColor: colors.border, borderRightWidth: StyleSheet.hairlineWidth },
                ]}
              >
                <Ionicons name={s.icon} size={16} color={s.color} />
                <Text style={[styles.miniVal, { color: colors.foreground, fontFamily: fonts.extraBold }]}>{s.value}</Text>
                <Text style={[styles.miniLabel, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>{s.label}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        <Animated.View style={fs(contentAnim, 10)}>
          <Text style={[styles.listTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
            Today's list
          </Text>
          {missions.map((m, i) => (
            <MissionCard key={m.id} mission={m} onComplete={completeMission} delay={i * 50} />
          ))}

          <TouchableOpacity
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); resetDailyMissions(); }}
            style={[styles.resetBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <Ionicons name="refresh-outline" size={14} color={colors.mutedForeground} />
            <Text style={[styles.resetText, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
              Reset daily missions
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 22 },
  pageTitle: { fontSize: 34, letterSpacing: -1, marginBottom: 20 },
  heroCard: { borderRadius: 20, borderWidth: 1, padding: 22, marginBottom: 10, overflow: "hidden" },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 },
  counterRow: { flexDirection: "row", alignItems: "flex-end", gap: 4 },
  counterBig: { fontSize: 64, letterSpacing: -3, lineHeight: 68 },
  counterOf: { fontSize: 32, lineHeight: 54, paddingBottom: 6 },
  counterLabel: { fontSize: 13, marginTop: 2 },
  xpBlock: { alignItems: "flex-end", paddingBottom: 10, gap: 2 },
  xpNum: { fontSize: 28, letterSpacing: -0.5 },
  xpLabel: { fontSize: 12 },
  progressTrack: { height: 8, borderRadius: 4, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 4 },
  miniStats: { flexDirection: "row", borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, marginBottom: 28, overflow: "hidden" },
  miniStat: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, paddingVertical: 14 },
  miniVal: { fontSize: 18, letterSpacing: -0.3 },
  miniLabel: { fontSize: 13 },
  listTitle: { fontSize: 18, letterSpacing: -0.3, marginBottom: 4 },
  resetBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 13, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, marginTop: 8 },
  resetText: { fontSize: 13 },
});
