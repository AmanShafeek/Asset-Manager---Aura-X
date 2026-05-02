import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { StatBar } from "@/components/StatBar";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { XPBar } from "@/components/XPBar";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { user, personality, missions, activeVersionId, versions } = useApp();

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const completedMissions = missions.filter((m) => m.completed).length;
  const activeVersion = versions.find((v) => v.id === activeVersionId);
  const hasPersonality = personality.confidence > 0;

  const charismaScore = hasPersonality
    ? Math.round(
        (personality.confidence +
          personality.expressiveness +
          personality.presence +
          personality.communication) /
          4
      )
    : null;

  const STAT_BADGES = [
    { icon: "star", label: "Level", value: user.level.toString(), color: colors.primary },
    { icon: "flame", label: "Streak", value: user.streak.toString(), color: colors.neonYellow },
    { icon: "checkmark-circle", label: "Missions", value: user.totalMissionsCompleted.toString(), color: colors.neonGreen },
    { icon: "trophy", label: "Score", value: charismaScore?.toString() ?? "—", color: colors.neonPink },
  ];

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
        <View style={styles.profileHeader}>
          <LinearGradient
            colors={
              activeVersion
                ? (activeVersion.gradientColors as [string, string])
                : ["#7C3AED", "#06B6D4"]
            }
            style={styles.avatarCircle}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.avatarInitial}>{user.name.charAt(0)}</Text>
          </LinearGradient>
          <Text style={[styles.userName, { color: colors.foreground }]}>
            {user.name}
          </Text>
          {activeVersion && (
            <Text style={[styles.versionLabel, { color: colors.primary }]}>
              {activeVersion.name}
            </Text>
          )}
        </View>

        <View style={[styles.xpSection, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border, borderWidth: 1 }]}>
          <XPBar xp={user.xp} xpToNext={user.xpToNext} level={user.level} />
        </View>

        <View style={styles.statsGrid}>
          {STAT_BADGES.map((b) => (
            <View
              key={b.label}
              style={[
                styles.statBox,
                {
                  backgroundColor: colors.card,
                  borderRadius: colors.radius,
                  borderColor: b.color + "30",
                  borderWidth: 1,
                },
              ]}
            >
              <Ionicons name={b.icon as any} size={22} color={b.color} />
              <Text style={[styles.statNum, { color: colors.foreground }]}>
                {b.value}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                {b.label}
              </Text>
            </View>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Charisma Dashboard
        </Text>

        {hasPersonality ? (
          <View
            style={[
              styles.dashCard,
              {
                backgroundColor: colors.card,
                borderRadius: colors.radius,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
          >
            <StatBar label="Confidence" value={personality.confidence} color={colors.primary} delay={0} />
            <StatBar label="Expressiveness" value={personality.expressiveness} color={colors.neonPink} delay={100} />
            <StatBar label="Presence" value={personality.presence} color={colors.accent} delay={200} />
            <StatBar label="Communication" value={personality.communication} color={colors.neonGreen} delay={300} />
          </View>
        ) : (
          <View
            style={[
              styles.emptyState,
              {
                backgroundColor: colors.card,
                borderRadius: colors.radius,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
          >
            <Ionicons name="scan-outline" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No scan yet
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.mutedForeground }]}>
              Run your first AI scan to see your personality dashboard
            </Text>
          </View>
        )}

        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Activity
        </Text>

        <View style={styles.activityRow}>
          {[...Array(7)].map((_, i) => {
            const intensity = i < completedMissions ? 1 : 0.15;
            return (
              <View
                key={i}
                style={[
                  styles.activityDot,
                  {
                    backgroundColor: `rgba(124, 58, 237, ${intensity})`,
                    borderRadius: 4,
                  },
                ]}
              />
            );
          })}
        </View>
        <Text style={[styles.activityLabel, { color: colors.mutedForeground }]}>
          Last 7 days of activity
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  profileHeader: { alignItems: "center", marginBottom: 24, gap: 8 },
  avatarCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarInitial: { fontSize: 36, fontWeight: "800", color: "#fff" },
  userName: { fontSize: 26, fontWeight: "800" },
  versionLabel: { fontSize: 14, fontWeight: "600" },
  xpSection: { padding: 16, marginBottom: 20 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 28 },
  statBox: {
    flex: 1,
    minWidth: "45%",
    alignItems: "center",
    padding: 16,
    gap: 6,
  },
  statNum: { fontSize: 24, fontWeight: "800" },
  statLabel: { fontSize: 12, fontWeight: "500" },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 14 },
  dashCard: { padding: 20, marginBottom: 28 },
  emptyState: { alignItems: "center", padding: 32, marginBottom: 28, gap: 10 },
  emptyTitle: { fontSize: 16, fontWeight: "600" },
  emptySubtext: { fontSize: 13, textAlign: "center", lineHeight: 18 },
  activityRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  activityDot: { flex: 1, height: 36 },
  activityLabel: { fontSize: 12, marginBottom: 20 },
});
