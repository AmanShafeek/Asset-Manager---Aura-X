import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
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
import { ScoreRing } from "@/components/ScoreRing";
import { XPBar } from "@/components/XPBar";
import { fonts } from "@/constants/typography";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface Tool {
  id: string;
  label: string;
  sub: string;
  icon: string;
  iconSet: "ion" | "mci";
  route: string;
  dot: string;
}

const TOOLS: Tool[] = [
  { id: "scan",     label: "AI Scan",    sub: "Analyze your personality",  icon: "scan-outline",     iconSet: "ion", route: "/scan",     dot: "#9061F9" },
  { id: "versions", label: "Versions",   sub: "Channel a different you",   icon: "account-multiple", iconSet: "mci", route: "/versions", dot: "#F472B6" },
  { id: "anxiety",  label: "Reset Mode", sub: "Calm your nerves",          icon: "leaf-outline",     iconSet: "ion", route: "/anxiety",  dot: "#34D399" },
  { id: "camera",   label: "Camera AI",  sub: "Analyze your presence",     icon: "camera-outline",   iconSet: "ion", route: "/camera",   dot: "#22D3EE" },
];

const ARCHETYPE_CHALLENGES: Record<string, { icon: string; color: string; challenge: string; tip: string }> = {
  magnetist: { icon: "flash",          color: "#9061F9", challenge: "Speak first in 2 conversations today",      tip: "Eye contact + first word = magnetic" },
  charmer:   { icon: "heart",          color: "#F472B6", challenge: "Give 3 genuine, specific compliments",       tip: "Specificity is the key to real warmth" },
  authority: { icon: "mic",            color: "#22D3EE", challenge: "Pause 2 sec before answering every question", tip: "Silence signals authority, not hesitation" },
  connector: { icon: "people",         color: "#34D399", challenge: "Ask 1 deep follow-up question per convo",    tip: "People love being truly heard" },
};
const DEFAULT_CHALLENGE = { icon: "trophy", color: "#FBBF24", challenge: "Start 1 conversation you'd normally avoid", tip: "Confidence is built in discomfort" };

const GOAL_LABELS: Record<string, string> = {
  interviews: "Job interviews",
  dates:      "First dates",
  speaking:   "Public speaking",
  friends:    "Making friends",
};
const GOAL_COLORS: Record<string, string> = {
  interviews: "#9061F9",
  dates:      "#F472B6",
  speaking:   "#FBBF24",
  friends:    "#34D399",
};

function ToolCard({ tool, index }: { tool: Tool; index: number }) {
  const colors = useColors();
  const router = useRouter();
  const scale = useRef(new Animated.Value(1)).current;
  const anim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 340, delay: 480 + index * 70, useNativeDriver: true }).start();
  }, []);

  const press = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.95, useNativeDriver: true, speed: 50 }),
      Animated.spring(scale, { toValue: 1,    useNativeDriver: true, speed: 30 }),
    ]).start();
    router.push(tool.route as any);
  };

  return (
    <Animated.View
      style={[
        styles.toolCardWrap,
        { opacity: anim, transform: [{ scale }, { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.82}
        onPress={press}
        style={[styles.toolCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <Ionicons name="arrow-forward" size={12} color={tool.dot + "80"} style={styles.toolArrow} />
        <View style={[styles.toolIconWrap, { backgroundColor: tool.dot + "16" }]}>
          {tool.iconSet === "ion" ? (
            <Ionicons name={tool.icon as any} size={22} color={tool.dot} />
          ) : (
            <MaterialCommunityIcons name={tool.icon as any} size={22} color={tool.dot} />
          )}
        </View>
        <Text style={[styles.toolLabel, { color: colors.foreground, fontFamily: fonts.extraBold }]}>{tool.label}</Text>
        <Text style={[styles.toolSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>{tool.sub}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, missions, personality, versions, activeVersionId, completeMission } = useApp();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 60 : insets.top;

  const headerAnim  = useRef(new Animated.Value(0)).current;
  const ringAnim    = useRef(new Animated.Value(0)).current;
  const statsAnim   = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim,  { toValue: 1, duration: 260, useNativeDriver: true }),
      Animated.timing(ringAnim,    { toValue: 1, duration: 360, delay:  70, useNativeDriver: true }),
      Animated.timing(statsAnim,   { toValue: 1, duration: 300, delay: 120, useNativeDriver: true }),
      Animated.timing(contentAnim, { toValue: 1, duration: 300, delay: 180, useNativeDriver: true }),
    ]).start();
  }, []);

  const fs = (anim: Animated.Value, y = 12) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }],
  });

  const hasPersonality = personality.confidence > 0;
  const charismaScore  = hasPersonality
    ? Math.round((personality.confidence + personality.expressiveness + personality.presence + personality.communication) / 4)
    : null;

  const completedToday  = missions.filter((m) => m.completed).length;
  const activeVersion   = versions.find((v) => v.id === activeVersionId);
  const previewMissions = missions.slice(0, 3);
  const days            = ["S", "M", "T", "W", "T", "F", "S"];
  const today           = new Date().getDay();

  const ringScore    = charismaScore !== null ? charismaScore : Math.min(Math.round((user.xp / user.xpToNext) * 100), 99);
  const ringLabel    = charismaScore !== null ? "CHARISMA" : "LEVEL";
  const ringSubLabel = charismaScore !== null
    ? (charismaScore >= 70 ? "Strong presence" : "Keep leveling up")
    : `${user.xp} / ${user.xpToNext} XP`;

  // Predictive insights
  const avgXPPerDay = 40;
  const daysToNextLevel = Math.max(1, Math.ceil((user.xpToNext - user.xp) / avgXPPerDay));
  const daysTo5 = Math.max(1, Math.ceil(((5 - user.level) * 200) / avgXPPerDay));

  // Daily archetype challenge
  const archetypeKey = user.archetype?.toLowerCase() ?? "";
  const dailyChallenge = ARCHETYPE_CHALLENGES[archetypeKey] ?? DEFAULT_CHALLENGE;
  const [challengeDone, setChallengeStateDone] = useState(false);
  const challengeScaleAnim = useRef(new Animated.Value(1)).current;

  const completeChallenge = () => {
    if (challengeDone) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Animated.sequence([
      Animated.timing(challengeScaleAnim, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.spring(challengeScaleAnim, { toValue: 1, useNativeDriver: true, damping: 12 }),
    ]).start();
    setChallengeStateDone(true);
  };

  // Goal
  const primaryGoal = user.goals[0] ?? "";
  const goalColor   = GOAL_COLORS[primaryGoal] ?? colors.primary;
  const goalLabel   = GOAL_LABELS[primaryGoal] ?? "";

  const displayName = activeVersion ? activeVersion.name : user.name;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: 108 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <Animated.View style={[styles.header, fs(headerAnim, 8)]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
            </Text>
            <Text style={[styles.name, { color: colors.foreground, fontFamily: fonts.extraBold }]} numberOfLines={1}>
              {displayName}
            </Text>
          </View>
          <View style={styles.headerRight}>
            {goalLabel ? (
              <View style={[styles.goalChip, { backgroundColor: goalColor + "16", borderColor: goalColor + "30" }]}>
                <View style={[styles.goalDot, { backgroundColor: goalColor }]} />
                <Text style={[styles.goalChipText, { color: goalColor, fontFamily: fonts.bold }]}>
                  {goalLabel}
                </Text>
              </View>
            ) : null}
            <TouchableOpacity style={[styles.streakPill, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="flame" size={14} color={colors.neonYellow} />
              <Text style={[styles.streakNum, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
                {user.streak}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* ── Ring Hero ── */}
        <Animated.View style={[styles.heroSection, fs(ringAnim, 24)]}>
          <View style={[styles.glowOrb, { backgroundColor: colors.primary + "14" }]} />
          <View style={[styles.glowOrbOuter, { backgroundColor: colors.primary + "08" }]} />
          <ScoreRing score={ringScore} size={208} strokeWidth={11} label={ringLabel} sublabel={ringSubLabel} color={colors.primary} />
        </Animated.View>

        {/* ── Stats Pills ── */}
        <Animated.View style={[styles.statsPills, fs(statsAnim, 14)]}>
          {[
            { label: "LEVEL",  value: String(user.level),                      color: colors.primary },
            { label: "STREAK", value: String(user.streak),                      color: colors.neonYellow },
            { label: "TODAY",  value: `${completedToday}/${missions.length}`,   color: colors.neonGreen },
          ].map((s) => (
            <View key={s.label} style={[styles.statPill, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statNum, { color: s.color, fontFamily: fonts.extraBold }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>{s.label}</Text>
            </View>
          ))}
        </Animated.View>

        {/* ── XP + Days ── */}
        <Animated.View style={[{ marginBottom: 22 }, fs(statsAnim, 10)]}>
          <XPBar xp={user.xp} xpToNext={user.xpToNext} level={user.level} />
          <View style={styles.dayStrip}>
            {days.map((d, i) => (
              <View key={i} style={styles.dayItem}>
                <View style={[styles.dayDot, { backgroundColor: i === today ? colors.primary : i < today ? colors.primary + "30" : colors.secondary, width: i === today ? 9 : 7, height: i === today ? 9 : 7 }]} />
                <Text style={[styles.dayLabel, { color: i === today ? colors.foreground : colors.mutedForeground, fontFamily: i === today ? fonts.extraBold : fonts.regular }]}>{d}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* ── Predictive Insights Card ── */}
        <Animated.View style={[styles.insightCard, { backgroundColor: colors.card, borderColor: colors.primary + "25" }, fs(statsAnim, 10)]}>
          <LinearGradient
            colors={[colors.primary + "0C", "transparent"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Ionicons name="trending-up" size={16} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.insightText, { color: colors.foreground, fontFamily: fonts.bold }]}>
              {user.level < 5
                ? `At this pace, you'll hit Level 5 in ${daysTo5} day${daysTo5 === 1 ? "" : "s"}`
                : `Next level up in ~${daysToNextLevel} day${daysToNextLevel === 1 ? "" : "s"}`}
            </Text>
            <Text style={[styles.insightSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              {user.streak >= 3 ? `${user.streak}-day streak active 🔥` : "Complete missions daily to boost your pace"}
            </Text>
          </View>
          {!user.pro && (
            <TouchableOpacity
              onPress={() => router.push("/paywall")}
              style={[styles.proBadge, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}
            >
              <Text style={[styles.proText, { color: colors.primary, fontFamily: fonts.extraBold }]}>Pro</Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* ── Daily Archetype Challenge ── */}
        <Animated.View style={[fs(contentAnim, 8), { marginBottom: 20 }]}>
          <Animated.View style={{ transform: [{ scale: challengeScaleAnim }] }}>
            <TouchableOpacity
              onPress={completeChallenge}
              activeOpacity={0.88}
              style={[
                styles.challengeCard,
                {
                  backgroundColor: colors.card,
                  borderColor: challengeDone ? dailyChallenge.color + "50" : dailyChallenge.color + "22",
                },
              ]}
            >
              <LinearGradient
                colors={[dailyChallenge.color + "10", "transparent"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              {/* Done overlay glow */}
              {challengeDone && (
                <LinearGradient
                  colors={[dailyChallenge.color + "18", "transparent"]}
                  style={StyleSheet.absoluteFill}
                />
              )}
              <View style={[styles.challengeIconWrap, { backgroundColor: dailyChallenge.color + "18" }]}>
                <Ionicons name={dailyChallenge.icon as any} size={20} color={dailyChallenge.color} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.challengeTopRow}>
                  <Text style={[styles.challengeEyebrow, { color: dailyChallenge.color, fontFamily: fonts.extraBold }]}>
                    DAILY CHALLENGE
                  </Text>
                  {challengeDone && (
                    <View style={[styles.doneChip, { backgroundColor: dailyChallenge.color + "20" }]}>
                      <Ionicons name="checkmark" size={11} color={dailyChallenge.color} />
                      <Text style={[styles.doneText, { color: dailyChallenge.color, fontFamily: fonts.extraBold }]}>Done</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.challengeText, { color: colors.foreground, fontFamily: fonts.bold }]}>
                  {dailyChallenge.challenge}
                </Text>
                <Text style={[styles.challengeTip, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
                  {dailyChallenge.tip}
                </Text>
              </View>
              {!challengeDone && (
                <View style={[styles.challengeCheck, { borderColor: dailyChallenge.color + "50" }]}>
                  <View style={{ width: 10, height: 10, borderRadius: 5 }} />
                </View>
              )}
              {challengeDone && (
                <View style={[styles.challengeCheckDone, { backgroundColor: dailyChallenge.color }]}>
                  <Ionicons name="checkmark" size={14} color="#fff" />
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>

        {/* ── Today Missions ── */}
        <Animated.View style={[{ marginBottom: 28 }, fs(contentAnim, 12)]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Today</Text>
            <Text style={[styles.seeAll, { color: colors.primary, fontFamily: fonts.bold }]}>
              {completedToday}/{missions.length} done
            </Text>
          </View>
          {previewMissions.map((m, i) => (
            <MissionCard key={m.id} mission={m} onComplete={completeMission} delay={i * 55} />
          ))}
        </Animated.View>

        {/* ── Tools Grid ── */}
        <Animated.View style={fs(contentAnim, 14)}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold, marginBottom: 12 }]}>Tools</Text>
          <View style={styles.toolsGrid}>
            {TOOLS.map((tool, i) => <ToolCard key={tool.id} tool={tool} index={i} />)}
          </View>

          {activeVersion && (
            <View style={[styles.versionBanner, { borderColor: activeVersion.gradientColors[0] + "25", backgroundColor: activeVersion.gradientColors[0] + "09" }]}>
              <LinearGradient colors={activeVersion.gradientColors as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.versionBar} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.versionLabel, { color: activeVersion.gradientColors[0], fontFamily: fonts.extraBold }]}>{activeVersion.name}</Text>
                <Text style={[styles.versionTagline, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>{activeVersion.tagline}</Text>
              </View>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 22 },
  header: { flexDirection: "row", alignItems: "flex-start", marginBottom: 20, gap: 12 },
  greeting: { fontSize: 12.5, marginBottom: 3 },
  name: { fontSize: 30, letterSpacing: -0.8, lineHeight: 34 },
  headerRight: { alignItems: "flex-end", gap: 6 },
  goalChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  goalDot: { width: 5, height: 5, borderRadius: 3 },
  goalChipText: { fontSize: 11 },
  streakPill: { flexDirection: "row", alignItems: "center", gap: 5, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  streakNum: { fontSize: 14 },
  heroSection: { alignItems: "center", marginBottom: 24, position: "relative" },
  glowOrb: { position: "absolute", width: 210, height: 210, borderRadius: 105 },
  glowOrbOuter: { position: "absolute", width: 280, height: 280, borderRadius: 140 },
  statsPills: { flexDirection: "row", gap: 8, marginBottom: 20 },
  statPill: { flex: 1, alignItems: "center", paddingVertical: 14, borderRadius: 14, borderWidth: 1, gap: 3 },
  statNum: { fontSize: 22, letterSpacing: -0.5 },
  statLabel: { fontSize: 9, letterSpacing: 1.4, textTransform: "uppercase" },
  dayStrip: { flexDirection: "row", justifyContent: "space-between", marginTop: 18 },
  dayItem: { alignItems: "center", gap: 6 },
  dayDot: { borderRadius: 5 },
  dayLabel: { fontSize: 10 },
  insightCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, overflow: "hidden", marginBottom: 24 },
  insightText: { fontSize: 13, lineHeight: 18, marginBottom: 2 },
  insightSub: { fontSize: 11.5 },
  proBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  proText: { fontSize: 11 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { fontSize: 20, letterSpacing: -0.4 },
  seeAll: { fontSize: 13 },
  toolsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 28 },
  toolCardWrap: { width: "48%" },
  toolCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10, position: "relative", overflow: "hidden" },
  toolArrow: { position: "absolute", top: 14, right: 14 },
  toolIconWrap: { width: 46, height: 46, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  toolLabel: { fontSize: 13.5 },
  toolSub: { fontSize: 11, lineHeight: 15 },
  versionBanner: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 14, paddingRight: 16, borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  versionBar: { width: 3, alignSelf: "stretch", minHeight: 36 },
  versionLabel: { fontSize: 14, marginBottom: 2 },
  versionTagline: { fontSize: 12 },

  // Daily challenge
  challengeCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderRadius: 18, borderWidth: 1, overflow: "hidden" },
  challengeIconWrap: { width: 44, height: 44, borderRadius: 13, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  challengeTopRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 3 },
  challengeEyebrow: { fontSize: 9, letterSpacing: 1.2, textTransform: "uppercase" },
  challengeText: { fontSize: 14, lineHeight: 19, marginBottom: 3 },
  challengeTip: { fontSize: 11.5, lineHeight: 16 },
  doneChip: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 },
  doneText: { fontSize: 10 },
  challengeCheck: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  challengeCheckDone: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center", flexShrink: 0 },
});
