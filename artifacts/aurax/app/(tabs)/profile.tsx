import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScoreRing } from "@/components/ScoreRing";
import { StatBar } from "@/components/StatBar";
import { XPBar } from "@/components/XPBar";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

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
    ? Math.round((personality.confidence + personality.expressiveness + personality.presence + personality.communication) / 4)
    : null;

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
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Profile</Text>

        {/* Avatar + name */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatarRing, { borderColor: colors.primary + "50" }]}>
            <View style={[styles.avatar, { backgroundColor: colors.card }]}>
              <Text style={[styles.avatarInitial, { color: colors.foreground }]}>
                {user.name.charAt(0)}
              </Text>
            </View>
          </View>
          <Text style={[styles.userName, { color: colors.foreground }]}>{user.name}</Text>
          {activeVersion && (
            <Text style={[styles.versionTag, { color: colors.primary }]}>
              {activeVersion.name}
            </Text>
          )}
        </View>

        {/* XP */}
        <View style={styles.xpSection}>
          <XPBar xp={user.xp} xpToNext={user.xpToNext} level={user.level} />
        </View>

        {/* Stats grid */}
        <View style={[styles.statsGrid, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: colors.radius }]}>
          {[
            { label: "LEVEL", value: user.level.toString(), icon: "star", color: colors.primary },
            { label: "STREAK", value: user.streak.toString(), icon: "flame", color: colors.neonYellow },
            { label: "MISSIONS", value: user.totalMissionsCompleted.toString(), icon: "checkmark-circle", color: colors.neonGreen },
            { label: "SCORE", value: charismaScore?.toString() ?? "—", icon: "analytics", color: colors.neonPink },
          ].map((s, i) => (
            <View
              key={s.label}
              style={[
                styles.statCell,
                { borderColor: colors.border },
                i % 2 === 0 ? { borderRightWidth: StyleSheet.hairlineWidth } : null,
                i < 2 ? { borderBottomWidth: StyleSheet.hairlineWidth } : null,
              ]}
            >
              <Ionicons name={s.icon as any} size={18} color={s.color} />
              <Text style={[styles.statNum, { color: colors.foreground }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Charisma Dashboard */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Charisma</Text>
          {hasPersonality ? (
            <View style={styles.barsSection}>
              <StatBar label="Confidence" value={personality.confidence} color={colors.primary} delay={0} />
              <StatBar label="Expressiveness" value={personality.expressiveness} color={colors.neonPink} delay={80} />
              <StatBar label="Presence" value={personality.presence} color="#06B6D4" delay={160} />
              <StatBar label="Communication" value={personality.communication} color={colors.neonGreen} delay={240} />
            </View>
          ) : (
            <View style={[styles.emptyCard, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: colors.radius }]}>
              <Ionicons name="scan-outline" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Run an AI scan to see your charisma breakdown
              </Text>
            </View>
          )}
        </View>

        {/* Score ring */}
        {hasPersonality && charismaScore !== null && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Overall</Text>
            <View style={styles.ringRow}>
              <ScoreRing score={charismaScore} size={140} strokeWidth={7} label="CHARISMA" color={colors.primary} />
              <View style={styles.ringSide}>
                <Text style={[styles.ringSideTitle, { color: colors.foreground }]}>
                  {charismaScore >= 80 ? "Elite presence" : charismaScore >= 60 ? "Growing strong" : "Just getting started"}
                </Text>
                <Text style={[styles.ringSideSub, { color: colors.mutedForeground }]}>
                  Based on your last AI scan. Run another to update your score.
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Activity */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Activity</Text>
          <View style={styles.activityRow}>
            {[...Array(7)].map((_, i) => (
              <View
                key={i}
                style={[
                  styles.activityBar,
                  {
                    backgroundColor: i < completedMissions ? colors.primary : colors.secondary,
                    height: i < completedMissions ? 32 + (i * 4) : 16,
                  },
                ]}
              />
            ))}
          </View>
          <Text style={[styles.activityLabel, { color: colors.mutedForeground }]}>
            Missions completed over last 7 days
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 24 },
  pageTitle: { fontSize: 32, fontWeight: "800", letterSpacing: -1, marginBottom: 28 },
  avatarSection: { alignItems: "center", marginBottom: 28, gap: 8 },
  avatarRing: { width: 76, height: 76, borderRadius: 38, borderWidth: 2, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center" },
  avatarInitial: { fontSize: 28, fontWeight: "800" },
  userName: { fontSize: 22, fontWeight: "700", letterSpacing: -0.3 },
  versionTag: { fontSize: 13, fontWeight: "600" },
  xpSection: { marginBottom: 24 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", overflow: "hidden", marginBottom: 36 },
  statCell: { width: "50%", alignItems: "center", paddingVertical: 20, gap: 5 },
  statNum: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5 },
  statLabel: { fontSize: 10, fontWeight: "600", letterSpacing: 1.5, textTransform: "uppercase" },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: "700", letterSpacing: -0.3, marginBottom: 16 },
  barsSection: {},
  emptyCard: { padding: 28, alignItems: "center", gap: 10 },
  emptyText: { fontSize: 13, textAlign: "center", lineHeight: 18 },
  ringRow: { flexDirection: "row", alignItems: "center", gap: 20 },
  ringSide: { flex: 1, gap: 8 },
  ringSideTitle: { fontSize: 16, fontWeight: "700", lineHeight: 22 },
  ringSideSub: { fontSize: 13, lineHeight: 18 },
  activityRow: { flexDirection: "row", gap: 6, alignItems: "flex-end", height: 60, marginBottom: 8 },
  activityBar: { flex: 1, borderRadius: 4 },
  activityLabel: { fontSize: 12 },
});
