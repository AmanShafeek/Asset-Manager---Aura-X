import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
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
  { id: "scan",     label: "AI Scan",     sub: "Analyze your personality", icon: "scan-outline",       iconSet: "ion", route: "/scan",     dot: "#9061F9" },
  { id: "versions", label: "Versions",    sub: "Channel a different you",  icon: "account-multiple",   iconSet: "mci", route: "/versions", dot: "#F472B6" },
  { id: "anxiety",  label: "Reset Mode",  sub: "Calm your nerves",         icon: "leaf-outline",       iconSet: "ion", route: "/anxiety",  dot: "#34D399" },
  { id: "camera",   label: "Camera AI",   sub: "Analyze your presence",    icon: "camera-outline",     iconSet: "ion", route: "/camera",   dot: "#22D3EE" },
];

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
        <Text style={[styles.toolLabel, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
          {tool.label}
        </Text>
        <Text style={[styles.toolSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
          {tool.sub}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, missions, personality, versions, activeVersionId, completeMission } = useApp();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 60 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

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

  const completedToday = missions.filter((m) => m.completed).length;
  const activeVersion  = versions.find((v) => v.id === activeVersionId);
  const previewMissions = missions.slice(0, 3);

  const days  = ["S", "M", "T", "W", "T", "F", "S"];
  const today = new Date().getDay();

  const ringScore    = charismaScore !== null ? charismaScore : Math.min(Math.round((user.xp / user.xpToNext) * 100), 99);
  const ringLabel    = charismaScore !== null ? "CHARISMA" : "LEVEL";
  const ringSubLabel = charismaScore !== null
    ? (charismaScore >= 70 ? "Strong presence" : "Keep leveling up")
    : `${user.xp} / ${user.xpToNext} XP`;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: bottomPad + 108 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <Animated.View style={[styles.header, fs(headerAnim, 8)]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
            </Text>
            <Text style={[styles.name, { color: colors.foreground, fontFamily: fonts.extraBold }]} numberOfLines={1}>
              {activeVersion ? activeVersion.name : user.name}
            </Text>
          </View>
          <TouchableOpacity style={[styles.streakPill, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="flame" size={15} color={colors.neonYellow} />
            <Text style={[styles.streakNum, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              {user.streak}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Ring Hero ── */}
        <Animated.View style={[styles.heroSection, fs(ringAnim, 24)]}>
          {/* Glow orb */}
          <View style={[styles.glowOrb, { backgroundColor: colors.primary + "0C" }]} />
          <View style={[styles.glowOrbOuter, { backgroundColor: colors.primary + "05" }]} />
          <ScoreRing
            score={ringScore}
            size={196}
            strokeWidth={10}
            label={ringLabel}
            sublabel={ringSubLabel}
            color={colors.primary}
          />
        </Animated.View>

        {/* ── Stats Pills ── */}
        <Animated.View style={[styles.statsPills, fs(statsAnim, 14)]}>
          {[
            { label: "LEVEL",  value: String(user.level),                  color: colors.primary },
            { label: "STREAK", value: String(user.streak),                  color: colors.neonYellow },
            { label: "TODAY",  value: `${completedToday}/${missions.length}`, color: colors.neonGreen },
          ].map((s) => (
            <View key={s.label} style={[styles.statPill, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statNum, { color: s.color, fontFamily: fonts.extraBold }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>{s.label}</Text>
            </View>
          ))}
        </Animated.View>

        {/* ── XP + Days ── */}
        <Animated.View style={[{ marginBottom: 32 }, fs(statsAnim, 10)]}>
          <XPBar xp={user.xp} xpToNext={user.xpToNext} level={user.level} />
          <View style={styles.dayStrip}>
            {days.map((d, i) => (
              <View key={i} style={styles.dayItem}>
                <View
                  style={[
                    styles.dayDot,
                    {
                      backgroundColor: i === today ? colors.primary : i < today ? colors.primary + "30" : colors.secondary,
                      width: i === today ? 9 : 7,
                      height: i === today ? 9 : 7,
                    },
                  ]}
                />
                <Text style={[styles.dayLabel, { color: i === today ? colors.foreground : colors.mutedForeground, fontFamily: i === today ? fonts.extraBold : fonts.regular }]}>
                  {d}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* ── Today Missions ── */}
        <Animated.View style={fs(contentAnim, 12)}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Today</Text>
            <Text style={[styles.seeAll, { color: colors.primary, fontFamily: fonts.bold }]}>
              {completedToday}/{missions.length} done
            </Text>
          </View>
          {previewMissions.map((m, i) => (
            <MissionCard key={m.id} mission={m} onComplete={completeMission} delay={i * 55} />
          ))}

          {/* ── Tools Grid ── */}
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold, marginTop: 28, marginBottom: 12 }]}>
            Tools
          </Text>
          <View style={styles.toolsGrid}>
            {TOOLS.map((tool, i) => <ToolCard key={tool.id} tool={tool} index={i} />)}
          </View>

          {/* ── Active version banner ── */}
          {activeVersion && (
            <View style={[styles.versionBanner, { borderColor: activeVersion.gradientColors[0] + "25", backgroundColor: activeVersion.gradientColors[0] + "09" }]}>
              <LinearGradient
                colors={activeVersion.gradientColors as [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.versionBar}
              />
              <View style={{ flex: 1 }}>
                <Text style={[styles.versionLabel, { color: activeVersion.gradientColors[0], fontFamily: fonts.extraBold }]}>
                  {activeVersion.name}
                </Text>
                <Text style={[styles.versionTagline, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
                  {activeVersion.tagline}
                </Text>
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
  header: { flexDirection: "row", alignItems: "center", marginBottom: 24, gap: 12 },
  greeting: { fontSize: 12.5, marginBottom: 3 },
  name: { fontSize: 30, letterSpacing: -0.8, lineHeight: 34 },
  streakPill: { flexDirection: "row", alignItems: "center", gap: 5, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 22 },
  streakNum: { fontSize: 15 },
  heroSection: { alignItems: "center", marginBottom: 28, position: "relative" },
  glowOrb: { position: "absolute", width: 210, height: 210, borderRadius: 105 },
  glowOrbOuter: { position: "absolute", width: 280, height: 280, borderRadius: 140 },
  statsPills: { flexDirection: "row", gap: 8, marginBottom: 22 },
  statPill: { flex: 1, alignItems: "center", paddingVertical: 14, borderRadius: 14, borderWidth: 1, gap: 3 },
  statNum: { fontSize: 22, letterSpacing: -0.5 },
  statLabel: { fontSize: 9, letterSpacing: 1.4, textTransform: "uppercase" },
  dayStrip: { flexDirection: "row", justifyContent: "space-between", marginTop: 20 },
  dayItem: { alignItems: "center", gap: 6 },
  dayDot: { borderRadius: 5 },
  dayLabel: { fontSize: 10 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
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
});
