import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const heroAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(heroAnim, { toValue: 1, duration: 320, useNativeDriver: true }),
      Animated.timing(contentAnim, { toValue: 1, duration: 350, delay: 80, useNativeDriver: true }),
    ]).start();
  }, []);

  const fadeSlide = (anim: Animated.Value, offset = 16) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [offset, 0] }) }],
  });

  const completed = missions.filter((m) => m.completed).length;
  const totalXP = missions.filter((m) => m.completed).reduce((s, m) => s + m.xp, 0);
  const progress = completed / missions.length;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 20, paddingBottom: bottomPad + 110 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
          Missions
        </Text>

        {/* Hero progress */}
        <Animated.View style={fadeSlide(heroAnim)}>
          <View style={styles.heroRow}>
            <View>
              <Text style={[styles.heroNum, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
                {completed}
                <Text style={[styles.heroOf, { color: colors.mutedForeground }]}>/{missions.length}</Text>
              </Text>
              <Text style={[styles.heroLabel, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
                {completed === missions.length ? "All done — legendary" : "missions complete"}
              </Text>
            </View>
            <View style={styles.heroRight}>
              <Text style={[styles.xpEarned, { color: colors.primary, fontFamily: fonts.extraBold }]}>
                +{totalXP}
              </Text>
              <Text style={[styles.xpLabel, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
                XP today
              </Text>
            </View>
          </View>

          {/* Progress track */}
          <View style={[styles.track, { backgroundColor: colors.secondary }]}>
            <Animated.View
              style={[
                styles.fill,
                {
                  width: `${progress * 100}%`,
                  backgroundColor: progress >= 1 ? colors.neonGreen : colors.primary,
                },
              ]}
            />
          </View>

          {/* Stats */}
          <View style={[styles.statsRow, { borderColor: colors.border }]}>
            {[
              { icon: "flame" as const, label: "Streak", value: String(user.streak), color: colors.neonYellow },
              { icon: "trophy" as const, label: "All time", value: String(user.totalMissionsCompleted), color: colors.primary },
            ].map((s, i) => (
              <View
                key={s.label}
                style={[
                  styles.statCell,
                  i === 0 && { borderRightColor: colors.border, borderRightWidth: StyleSheet.hairlineWidth },
                ]}
              >
                <Ionicons name={s.icon} size={16} color={s.color} />
                <Text style={[styles.statVal, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
                  {s.value}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
                  {s.label}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Mission list */}
        <Animated.View style={fadeSlide(contentAnim, 12)}>
          <View style={styles.missionList}>
            {missions.map((m, i) => (
              <MissionCard key={m.id} mission={m} onComplete={completeMission} delay={i * 50} />
            ))}
          </View>

          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              resetDailyMissions();
            }}
            style={[styles.resetBtn, { borderColor: colors.border }]}
          >
            <Ionicons name="refresh-outline" size={15} color={colors.mutedForeground} />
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
  scroll: { paddingHorizontal: 24 },
  pageTitle: { fontSize: 32, letterSpacing: -1, marginBottom: 24 },
  heroRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 16 },
  heroNum: { fontSize: 52, letterSpacing: -2, lineHeight: 56 },
  heroOf: { fontSize: 28, fontFamily: "Nunito_400Regular" },
  heroLabel: { fontSize: 13, marginTop: 2 },
  heroRight: { alignItems: "flex-end", paddingBottom: 8, gap: 2 },
  xpEarned: { fontSize: 24, letterSpacing: -0.5 },
  xpLabel: { fontSize: 12 },
  track: { height: 3, borderRadius: 2, overflow: "hidden", marginBottom: 24 },
  fill: { height: "100%", borderRadius: 2 },
  statsRow: { flexDirection: "row", borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 28 },
  statCell: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  statVal: { fontSize: 18, letterSpacing: -0.5 },
  statLabel: { fontSize: 13 },
  missionList: { marginBottom: 24 },
  resetBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12 },
  resetText: { fontSize: 13 },
});
