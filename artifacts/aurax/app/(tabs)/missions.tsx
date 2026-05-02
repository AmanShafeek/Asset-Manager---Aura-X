import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MissionCard } from "@/components/MissionCard";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function MissionsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { missions, completeMission, resetDailyMissions, user } = useApp();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const completed = missions.filter((m) => m.completed).length;
  const totalXPEarned = missions.filter((m) => m.completed).reduce((s, m) => s + m.xp, 0);
  const progress = completed / missions.length;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 20, paddingBottom: bottomPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Missions</Text>

        {/* Big progress number */}
        <View style={styles.heroRow}>
          <View style={styles.heroLeft}>
            <Text style={[styles.heroNum, { color: colors.foreground }]}>
              {completed}
              <Text style={[styles.heroOf, { color: colors.mutedForeground }]}>/{missions.length}</Text>
            </Text>
            <Text style={[styles.heroLabel, { color: colors.mutedForeground }]}>
              {completed === missions.length ? "All done — legendary" : "missions complete"}
            </Text>
          </View>
          <View style={styles.heroRight}>
            <Text style={[styles.xpEarned, { color: colors.primary }]}>+{totalXPEarned}</Text>
            <Text style={[styles.xpLabel, { color: colors.mutedForeground }]}>XP today</Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={[styles.track, { backgroundColor: colors.secondary }]}>
          <View
            style={[
              styles.fill,
              {
                width: `${progress * 100}%`,
                backgroundColor: progress === 1 ? colors.neonGreen : colors.primary,
              },
            ]}
          />
        </View>

        {/* Streak row */}
        <View style={[styles.streakRow, { borderColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth }]}>
          {[
            { icon: "flame", label: "Streak", value: user.streak.toString(), color: colors.neonYellow },
            { icon: "trophy", label: "Total", value: user.totalMissionsCompleted.toString(), color: colors.primary },
          ].map((s, i) => (
            <View
              key={s.label}
              style={[
                styles.streakStat,
                i === 0 ? { borderRightColor: colors.border, borderRightWidth: StyleSheet.hairlineWidth } : null,
              ]}
            >
              <Ionicons name={s.icon as any} size={16} color={s.color} />
              <Text style={[styles.streakVal, { color: colors.foreground }]}>{s.value}</Text>
              <Text style={[styles.streakLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Missions list */}
        <View style={styles.missionList}>
          {missions.map((mission) => (
            <MissionCard key={mission.id} mission={mission} onComplete={completeMission} />
          ))}
        </View>

        {/* Reset */}
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            resetDailyMissions();
          }}
          style={[styles.resetBtn, { borderColor: colors.border }]}
        >
          <Ionicons name="refresh-outline" size={16} color={colors.mutedForeground} />
          <Text style={[styles.resetText, { color: colors.mutedForeground }]}>Reset missions</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 24 },
  pageTitle: { fontSize: 32, fontWeight: "800", letterSpacing: -1, marginBottom: 28 },
  heroRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 16 },
  heroLeft: { gap: 4 },
  heroNum: { fontSize: 52, fontWeight: "800", letterSpacing: -2, lineHeight: 56 },
  heroOf: { fontSize: 28, fontWeight: "400" },
  heroLabel: { fontSize: 13, fontWeight: "500" },
  heroRight: { alignItems: "flex-end", paddingBottom: 8 },
  xpEarned: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5 },
  xpLabel: { fontSize: 12, fontWeight: "500" },
  track: { height: 3, borderRadius: 2, overflow: "hidden", marginBottom: 28 },
  fill: { height: "100%", borderRadius: 2 },
  streakRow: { flexDirection: "row", marginBottom: 28 },
  streakStat: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  streakVal: { fontSize: 18, fontWeight: "700" },
  streakLabel: { fontSize: 12, fontWeight: "500" },
  missionList: { marginBottom: 28 },
  resetBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  resetText: { fontSize: 14, fontWeight: "500" },
});
