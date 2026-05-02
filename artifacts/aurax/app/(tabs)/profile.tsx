import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef } from "react";
import { Animated, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScoreRing } from "@/components/ScoreRing";
import { StatBar } from "@/components/StatBar";
import { XPBar } from "@/components/XPBar";
import { fonts } from "@/constants/typography";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { user, personality, missions, activeVersionId, versions } = useApp();
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const pageAnim = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const dashAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(pageAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(statsAnim, { toValue: 1, duration: 340, delay: 70, useNativeDriver: true }),
      Animated.timing(dashAnim, { toValue: 1, duration: 360, delay: 130, useNativeDriver: true }),
    ]).start();
  }, []);

  const fadeSlide = (anim: Animated.Value, offset = 16) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [offset, 0] }) }],
  });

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
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 20, paddingBottom: bottomPad + 110 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
          Profile
        </Text>

        {/* Avatar */}
        <Animated.View style={[styles.avatarSection, fadeSlide(pageAnim)]}>
          <View style={[styles.avatarRing, { borderColor: colors.primary + "40" }]}>
            <View style={[styles.avatar, { backgroundColor: colors.card }]}>
              <Text style={[styles.avatarInitial, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
                {user.name.charAt(0)}
              </Text>
            </View>
          </View>
          <Text style={[styles.userName, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
            {user.name}
          </Text>
          {activeVersion && (
            <Text style={[styles.versionTag, { color: colors.primary, fontFamily: fonts.bold }]}>
              {activeVersion.name}
            </Text>
          )}
          <View style={styles.xpWrap}>
            <XPBar xp={user.xp} xpToNext={user.xpToNext} level={user.level} />
          </View>
        </Animated.View>

        {/* Stats grid */}
        <Animated.View style={[styles.statsGrid, { borderColor: colors.border, ...fadeSlide(statsAnim, 12) }]}>
          {[
            { label: "LEVEL", value: String(user.level), icon: "star" as const, color: colors.primary },
            { label: "STREAK", value: String(user.streak), icon: "flame" as const, color: colors.neonYellow },
            { label: "MISSIONS", value: String(user.totalMissionsCompleted), icon: "checkmark-circle" as const, color: colors.neonGreen },
            { label: "SCORE", value: charismaScore?.toString() ?? "—", icon: "analytics" as const, color: colors.neonPink },
          ].map((s, i) => (
            <View
              key={s.label}
              style={[
                styles.statCell,
                { borderColor: colors.border },
                i % 2 === 0 && { borderRightWidth: StyleSheet.hairlineWidth },
                i < 2 && { borderBottomWidth: StyleSheet.hairlineWidth },
              ]}
            >
              <Ionicons name={s.icon} size={18} color={s.color} />
              <Text style={[styles.statNum, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
                {s.value}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>
                {s.label}
              </Text>
            </View>
          ))}
        </Animated.View>

        {/* Charisma */}
        <Animated.View style={fadeSlide(dashAnim, 12)}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
            Charisma
          </Text>

          {hasPersonality && charismaScore !== null ? (
            <>
              <View style={styles.ringRow}>
                <ScoreRing score={charismaScore} size={130} strokeWidth={6} label="SCORE" color={colors.primary} />
                <View style={styles.ringSide}>
                  <Text style={[styles.ringSideTitle, { color: colors.foreground, fontFamily: fonts.bold }]}>
                    {charismaScore >= 80 ? "Elite presence" : charismaScore >= 60 ? "Growing strong" : "Just getting started"}
                  </Text>
                  <Text style={[styles.ringSideSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
                    Based on your last AI scan. Run another to update.
                  </Text>
                </View>
              </View>
              <View style={{ marginTop: 20 }}>
                <StatBar label="Confidence" value={personality.confidence} color={colors.primary} delay={0} />
                <StatBar label="Expressiveness" value={personality.expressiveness} color={colors.neonPink} delay={80} />
                <StatBar label="Presence" value={personality.presence} color="#06B6D4" delay={160} />
                <StatBar label="Communication" value={personality.communication} color={colors.neonGreen} delay={240} />
              </View>
            </>
          ) : (
            <View style={[styles.emptyCard, { borderColor: colors.border }]}>
              <Ionicons name="scan-outline" size={26} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
                Run an AI scan to see your charisma breakdown
              </Text>
            </View>
          )}

          {/* Activity */}
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold, marginTop: 28 }]}>
            Activity
          </Text>
          <View style={styles.activityRow}>
            {[...Array(7)].map((_, i) => (
              <View
                key={i}
                style={[
                  styles.activityBar,
                  {
                    backgroundColor: i < completedMissions ? colors.primary : colors.secondary,
                    height: i < completedMissions ? 24 + i * 6 : 14,
                  },
                ]}
              />
            ))}
          </View>
          <Text style={[styles.activityLabel, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
            Last 7 days
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 24 },
  pageTitle: { fontSize: 32, letterSpacing: -1, marginBottom: 24 },
  avatarSection: { alignItems: "center", marginBottom: 28, gap: 6 },
  avatarRing: { width: 76, height: 76, borderRadius: 38, borderWidth: 2, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center" },
  avatarInitial: { fontSize: 26 },
  userName: { fontSize: 22, letterSpacing: -0.3 },
  versionTag: { fontSize: 13 },
  xpWrap: { width: "100%", marginTop: 10 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", overflow: "hidden", borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, marginBottom: 32 },
  statCell: { width: "50%", alignItems: "center", paddingVertical: 18, gap: 5 },
  statNum: { fontSize: 24, letterSpacing: -0.5 },
  statLabel: { fontSize: 9.5, letterSpacing: 1.5, textTransform: "uppercase" },
  sectionTitle: { fontSize: 19, letterSpacing: -0.3, marginBottom: 16 },
  ringRow: { flexDirection: "row", alignItems: "center", gap: 20 },
  ringSide: { flex: 1, gap: 8 },
  ringSideTitle: { fontSize: 16, lineHeight: 22 },
  ringSideSub: { fontSize: 13, lineHeight: 18 },
  emptyCard: { padding: 28, alignItems: "center", gap: 10, borderWidth: StyleSheet.hairlineWidth, borderRadius: 14 },
  emptyText: { fontSize: 13, textAlign: "center", lineHeight: 18 },
  activityRow: { flexDirection: "row", gap: 6, alignItems: "flex-end", height: 60, marginBottom: 8 },
  activityBar: { flex: 1, borderRadius: 4 },
  activityLabel: { fontSize: 12 },
});
