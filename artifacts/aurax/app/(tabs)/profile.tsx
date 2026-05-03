import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef } from "react";
import { Animated, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RadarChart } from "@/components/RadarChart";
import { XPBar } from "@/components/XPBar";
import { fonts } from "@/constants/typography";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const SETTINGS = [
  { icon: "notifications-outline"    as const, label: "Notifications",  color: "#9061F9", action: "" },
  { icon: "star-outline"             as const, label: "Go Pro",          color: "#FBBF24", action: "/paywall" },
  { icon: "shield-checkmark-outline" as const, label: "Privacy",         color: "#34D399", action: "" },
  { icon: "help-circle-outline"      as const, label: "Help & Feedback", color: "#22D3EE", action: "" },
];

interface Milestone {
  id: string;
  label: string;
  desc: string;
  icon: string;
  color: string;
  unlocked: boolean;
}

const ARCHETYPE_COLORS: Record<string, string> = {
  magnetist: "#9061F9",
  charmer:   "#F472B6",
  authority: "#22D3EE",
  connector: "#34D399",
};

export default function ProfileScreen() {
  const colors    = useColors();
  const insets    = useSafeAreaInsets();
  const isWeb     = Platform.OS === "web";
  const router    = useRouter();
  const { user, personality, missions, activeVersionId, versions } = useApp();
  const topPad    = isWeb ? 60 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const pageAnim  = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const dashAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(pageAnim,  { toValue: 1, duration: 260, useNativeDriver: true }),
      Animated.timing(statsAnim, { toValue: 1, duration: 300, delay:  70, useNativeDriver: true }),
      Animated.timing(dashAnim,  { toValue: 1, duration: 320, delay: 130, useNativeDriver: true }),
    ]).start();
  }, []);

  const fs = (anim: Animated.Value, y = 14) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }],
  });

  const activeVersion  = versions.find((v) => v.id === activeVersionId);
  const hasPersonality = personality.confidence > 0;
  const charismaScore  = hasPersonality
    ? Math.round((personality.confidence + personality.expressiveness + personality.presence + personality.communication) / 4)
    : null;

  // 6-axis charisma DNA
  const radarValues = hasPersonality
    ? [
        Math.min(personality.confidence, 100),
        Math.min(Math.round(personality.communication * 0.92 + 4), 100),    // Clarity
        Math.min(Math.round(personality.expressiveness * 0.85 + 8), 100),   // Warmth
        Math.min(Math.round(personality.presence * 0.88 + 6), 100),         // Authority
        Math.min(personality.expressiveness, 100),
        Math.min(Math.round((personality.confidence + personality.communication) / 2 * 0.78 + 12), 100), // Listening
      ]
    : [0, 0, 0, 0, 0, 0];
  const radarLabels = ["Confidence", "Clarity", "Warmth", "Authority", "Expressive", "Listening"];

  const archetypeColor = ARCHETYPE_COLORS[user.archetype] ?? colors.primary;

  // Milestones
  const milestones: Milestone[] = [
    { id: "first_mission",   label: "First Step",     desc: "Complete your first mission",     icon: "checkmark-circle", color: colors.neonGreen,  unlocked: user.totalMissionsCompleted >= 1 },
    { id: "dedicated",       label: "Dedicated",      desc: "Complete 10 missions total",       icon: "trophy",           color: colors.neonYellow, unlocked: user.totalMissionsCompleted >= 10 },
    { id: "streak_3",        label: "On Fire",        desc: "Hit a 3-day streak",               icon: "flame",            color: "#FF6B35",         unlocked: user.streak >= 3 },
    { id: "vocal",           label: "Voice Activated", desc: "Complete first practice session", icon: "mic",              color: colors.neonCyan,   unlocked: user.practiceSessions >= 1 },
    { id: "analyst",         label: "Self-Aware",     desc: "Run your first AI scan",           icon: "scan",             color: colors.primary,    unlocked: hasPersonality },
    { id: "pro",             label: "Pro Member",     desc: "Unlock AuraX Pro",                icon: "star",             color: colors.neonYellow, unlocked: user.pro },
  ];

  const unlockedCount = milestones.filter((m) => m.unlocked).length;
  const completedMissions = missions.filter((m) => m.completed).length;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: bottomPad + 108 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Profile</Text>

        {/* ── Avatar + Name ── */}
        <Animated.View style={[styles.avatarSection, fs(pageAnim)]}>
          <LinearGradient
            colors={[archetypeColor, colors.neonPink]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatarGrad}
          >
            <View style={[styles.avatarInner, { backgroundColor: colors.card }]}>
              <Text style={[styles.avatarInitial, { color: archetypeColor, fontFamily: fonts.extraBold }]}>
                {user.name.charAt(0)}
              </Text>
            </View>
          </LinearGradient>
          <Text style={[styles.userName, { color: colors.foreground, fontFamily: fonts.extraBold }]}>{user.name}</Text>
          {user.archetype ? (
            <View style={[styles.arcChip, { backgroundColor: archetypeColor + "16", borderColor: archetypeColor + "30" }]}>
              <Text style={[styles.arcChipText, { color: archetypeColor, fontFamily: fonts.bold }]}>
                {user.archetype === "magnetist" ? "⚡ The Magnetist" : user.archetype === "charmer" ? "🌸 The Charmer" : user.archetype === "authority" ? "🎯 The Authority" : "🤝 The Connector"}
              </Text>
            </View>
          ) : null}
          {activeVersion && (
            <View style={[styles.versionChip, { backgroundColor: activeVersion.gradientColors[0] + "16", borderColor: activeVersion.gradientColors[0] + "30" }]}>
              <Text style={[styles.versionChipText, { color: activeVersion.gradientColors[0], fontFamily: fonts.bold }]}>{activeVersion.name}</Text>
            </View>
          )}
          <View style={styles.xpWrap}>
            <XPBar xp={user.xp} xpToNext={user.xpToNext} level={user.level} />
          </View>
        </Animated.View>

        {/* ── Stats 2×2 ── */}
        <Animated.View style={[styles.statsGrid, { borderColor: colors.border }, fs(statsAnim, 12)]}>
          {[
            { label: "LEVEL",    value: String(user.level),                  icon: "star"            as const, color: colors.primary },
            { label: "STREAK",   value: String(user.streak),                  icon: "flame"           as const, color: colors.neonYellow },
            { label: "MISSIONS", value: String(user.totalMissionsCompleted),  icon: "checkmark-circle" as const, color: colors.neonGreen },
            { label: "SESSIONS", value: String(user.practiceSessions),        icon: "mic"             as const, color: colors.neonCyan },
          ].map((s, i) => (
            <View
              key={s.label}
              style={[
                styles.statCell,
                { borderColor: colors.border },
                i % 2 === 0 && { borderRightWidth: StyleSheet.hairlineWidth },
                i < 2        && { borderBottomWidth: StyleSheet.hairlineWidth },
              ]}
            >
              <Ionicons name={s.icon} size={16} color={s.color} />
              <Text style={[styles.statNum, { color: colors.foreground, fontFamily: fonts.extraBold }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>{s.label}</Text>
            </View>
          ))}
        </Animated.View>

        <Animated.View style={fs(dashAnim, 12)}>
          {/* ── Charisma DNA ── */}
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Charisma DNA</Text>

          {hasPersonality && charismaScore !== null ? (
            <View style={[styles.dnaCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <LinearGradient colors={[colors.primary + "08", "transparent"]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={StyleSheet.absoluteFill} />
              <View style={styles.dnaTop}>
                <View>
                  <Text style={[styles.dnaScore, { color: colors.primary, fontFamily: fonts.extraBold }]}>{charismaScore}</Text>
                  <Text style={[styles.dnaScoreLabel, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>CHARISMA SCORE</Text>
                </View>
                <View style={styles.dnaRight}>
                  <Text style={[styles.dnaGrade, { color: charismaScore >= 80 ? colors.neonGreen : charismaScore >= 60 ? colors.neonYellow : colors.neonPink, fontFamily: fonts.extraBold }]}>
                    {charismaScore >= 80 ? "Elite" : charismaScore >= 60 ? "Strong" : "Rising"}
                  </Text>
                  <Text style={[styles.dnaSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>Based on AI scan</Text>
                </View>
              </View>
              <View style={styles.radarWrap}>
                <RadarChart values={radarValues} labels={radarLabels} size={240} color={colors.primary} />
              </View>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/scan"); }}
              style={[styles.emptyCard, { borderColor: colors.border, backgroundColor: colors.card }]}
              activeOpacity={0.75}
            >
              <LinearGradient colors={[colors.primary + "0A", "transparent"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              <Ionicons name="scan-outline" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
                Run an AI scan to unlock your 6-axis charisma breakdown
              </Text>
              <Text style={[styles.emptyAction, { color: colors.primary, fontFamily: fonts.extraBold }]}>Start scan →</Text>
            </TouchableOpacity>
          )}

          {/* ── Milestones ── */}
          <View style={styles.milestoneTitleRow}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Milestones</Text>
            <Text style={[styles.milestoneCount, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>
              {unlockedCount}/{milestones.length}
            </Text>
          </View>
          <View style={styles.milestoneGrid}>
            {milestones.map((m) => (
              <View
                key={m.id}
                style={[
                  styles.milestoneCard,
                  {
                    backgroundColor: m.unlocked ? m.color + "12" : colors.card,
                    borderColor: m.unlocked ? m.color + "30" : colors.border,
                    opacity: m.unlocked ? 1 : 0.45,
                  },
                ]}
              >
                <View style={[styles.milestoneIcon, { backgroundColor: m.unlocked ? m.color + "20" : colors.secondary }]}>
                  <Ionicons name={m.icon as any} size={18} color={m.unlocked ? m.color : colors.mutedForeground} />
                </View>
                <Text style={[styles.milestoneLabel, { color: m.unlocked ? colors.foreground : colors.mutedForeground, fontFamily: fonts.bold }]}>
                  {m.label}
                </Text>
                <Text style={[styles.milestoneDesc, { color: colors.mutedForeground, fontFamily: fonts.regular }]} numberOfLines={2}>
                  {m.desc}
                </Text>
                {m.unlocked && (
                  <View style={[styles.milestoneBadge, { backgroundColor: m.color }]}>
                    <Ionicons name="checkmark" size={9} color="#fff" />
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* ── Activity ── */}
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold, marginTop: 28 }]}>Activity</Text>
          <View style={styles.activityRow}>
            {[...Array(7)].map((_, i) => {
              const h = i < completedMissions ? 16 + i * 8 : 10;
              return (
                <View key={i} style={{ flex: 1, overflow: "hidden", borderRadius: 5, height: h }}>
                  {i < completedMissions ? (
                    <LinearGradient colors={[colors.primary, colors.neonPink]} start={{ x: 0, y: 1 }} end={{ x: 0, y: 0 }} style={StyleSheet.absoluteFill} />
                  ) : (
                    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.secondary }]} />
                  )}
                </View>
              );
            })}
          </View>
          <Text style={[styles.activityLabel, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>Last 7 days</Text>

          {/* ── Settings ── */}
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold, marginTop: 28 }]}>Settings</Text>
          <View style={[styles.settingsCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
            {SETTINGS.map((s, i) => (
              <TouchableOpacity
                key={s.label}
                activeOpacity={0.72}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  if (s.action) router.push(s.action as any);
                }}
                style={[styles.settingRow, { borderBottomColor: colors.border, borderBottomWidth: i < SETTINGS.length - 1 ? StyleSheet.hairlineWidth : 0 }]}
              >
                <View style={[styles.settingIcon, { backgroundColor: s.color + "16" }]}>
                  <Ionicons name={s.icon} size={17} color={s.color} />
                </View>
                <Text style={[styles.settingLabel, { color: colors.foreground, fontFamily: fonts.semiBold }]}>{s.label}</Text>
                {s.label === "Go Pro" && !user.pro && (
                  <View style={[styles.proChip, { backgroundColor: colors.neonYellow + "18" }]}>
                    <Text style={[styles.proChipText, { color: colors.neonYellow, fontFamily: fonts.extraBold }]}>Upgrade</Text>
                  </View>
                )}
                <Ionicons name="chevron-forward" size={14} color={colors.mutedForeground + "50"} />
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 22 },
  pageTitle: { fontSize: 34, letterSpacing: -1, marginBottom: 22 },
  avatarSection: { alignItems: "center", marginBottom: 28, gap: 8 },
  avatarGrad: { width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  avatarInner: { width: 76, height: 76, borderRadius: 38, alignItems: "center", justifyContent: "center" },
  avatarInitial: { fontSize: 28 },
  userName: { fontSize: 22, letterSpacing: -0.3 },
  arcChip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  arcChipText: { fontSize: 12.5 },
  versionChip: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  versionChipText: { fontSize: 12 },
  xpWrap: { width: "100%", marginTop: 6 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", overflow: "hidden", borderWidth: StyleSheet.hairlineWidth, borderRadius: 18, marginBottom: 30 },
  statCell: { width: "50%", alignItems: "center", paddingVertical: 18, gap: 5 },
  statNum: { fontSize: 24, letterSpacing: -0.5 },
  statLabel: { fontSize: 9.5, letterSpacing: 1.5, textTransform: "uppercase" },
  sectionTitle: { fontSize: 20, letterSpacing: -0.4, marginBottom: 14 },
  dnaCard: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 18, overflow: "hidden", marginBottom: 28, gap: 8 },
  dnaTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  dnaScore: { fontSize: 44, letterSpacing: -2 },
  dnaScoreLabel: { fontSize: 9.5, letterSpacing: 1.5, textTransform: "uppercase", marginTop: -4 },
  dnaRight: { alignItems: "flex-end", gap: 4 },
  dnaGrade: { fontSize: 20, letterSpacing: -0.4 },
  dnaSub: { fontSize: 11 },
  radarWrap: { alignItems: "center" },
  emptyCard: { padding: 28, alignItems: "center", gap: 10, borderWidth: StyleSheet.hairlineWidth, borderRadius: 18, overflow: "hidden", marginBottom: 28 },
  emptyText: { fontSize: 13, textAlign: "center", lineHeight: 18 },
  emptyAction: { fontSize: 13 },
  milestoneTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  milestoneCount: { fontSize: 13 },
  milestoneGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 4 },
  milestoneCard: { width: "47%", borderWidth: 1, borderRadius: 16, padding: 14, gap: 7, position: "relative", overflow: "hidden" },
  milestoneIcon: { width: 38, height: 38, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  milestoneLabel: { fontSize: 13 },
  milestoneDesc: { fontSize: 11, lineHeight: 15 },
  milestoneBadge: { position: "absolute", top: 10, right: 10, width: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  activityRow: { flexDirection: "row", gap: 5, alignItems: "flex-end", height: 60, marginBottom: 8 },
  activityLabel: { fontSize: 12, marginBottom: 4 },
  settingsCard: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden", marginBottom: 4 },
  settingRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  settingIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  settingLabel: { flex: 1, fontSize: 14 },
  proChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  proChipText: { fontSize: 11 },
});
