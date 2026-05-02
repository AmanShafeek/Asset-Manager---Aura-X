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

  const completed = missions.filter((m) => m.completed).length;
  const totalXPEarned = missions
    .filter((m) => m.completed)
    .reduce((sum, m) => sum + m.xp, 0);
  const progress = completed / missions.length;

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>
          Daily Missions
        </Text>

        <View style={styles.statsRow}>
          <View
            style={[
              styles.statBox,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <Ionicons name="flame" size={22} color={colors.neonYellow} />
            <Text style={[styles.statNum, { color: colors.foreground }]}>
              {user.streak}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              Streak
            </Text>
          </View>
          <View
            style={[
              styles.statBox,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <Ionicons name="star" size={22} color={colors.primary} />
            <Text style={[styles.statNum, { color: colors.foreground }]}>
              {totalXPEarned}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              XP Today
            </Text>
          </View>
          <View
            style={[
              styles.statBox,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <Ionicons name="checkmark-circle" size={22} color={colors.neonGreen} />
            <Text style={[styles.statNum, { color: colors.foreground }]}>
              {user.totalMissionsCompleted}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              Total Done
            </Text>
          </View>
        </View>

        <View style={[styles.progressSection, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border, borderWidth: 1 }]}>
          <View style={styles.progressLabelRow}>
            <Text style={[styles.progressLabel, { color: colors.foreground }]}>
              Today's Progress
            </Text>
            <Text style={[styles.progressNum, { color: colors.primary }]}>
              {completed}/{missions.length}
            </Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: colors.secondary }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress * 100}%`,
                  backgroundColor: progress === 1 ? colors.neonGreen : colors.primary,
                  shadowColor: progress === 1 ? colors.neonGreen : colors.primary,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.6,
                  shadowRadius: 6,
                },
              ]}
            />
          </View>
          {progress === 1 && (
            <Text style={[styles.completedMsg, { color: colors.neonGreen }]}>
              All missions complete! You're leveling up.
            </Text>
          )}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Missions
        </Text>

        {missions.map((mission) => (
          <MissionCard
            key={mission.id}
            mission={mission}
            onComplete={completeMission}
          />
        ))}

        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            resetDailyMissions();
          }}
          style={[
            styles.resetBtn,
            {
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: colors.radius,
              backgroundColor: colors.card,
            },
          ]}
        >
          <Ionicons name="refresh" size={18} color={colors.mutedForeground} />
          <Text style={[styles.resetText, { color: colors.mutedForeground }]}>
            Reset missions
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  pageTitle: {
    fontSize: 32,
    fontWeight: "800",
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    padding: 14,
    gap: 4,
    borderWidth: 1,
  },
  statNum: { fontSize: 22, fontWeight: "800" },
  statLabel: { fontSize: 11, fontWeight: "500" },
  progressSection: {
    padding: 16,
    marginBottom: 24,
    gap: 10,
  },
  progressLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressLabel: { fontSize: 15, fontWeight: "600" },
  progressNum: { fontSize: 16, fontWeight: "700" },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 5,
  },
  completedMsg: { fontSize: 13, fontWeight: "600", textAlign: "center" },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    marginTop: 8,
  },
  resetText: { fontSize: 14, fontWeight: "500" },
});
