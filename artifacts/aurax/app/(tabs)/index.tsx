import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
  { id: "scan", label: "AI Scan", sub: "Analyze your personality", icon: "scan-outline", iconSet: "ion", route: "/scan", dot: "#7C3AED" },
  { id: "versions", label: "Versions", sub: "Channel a different you", icon: "account-multiple", iconSet: "mci", route: "/versions", dot: "#EC4899" },
  { id: "anxiety", label: "Reset Mode", sub: "Calm your nervous system", icon: "leaf-outline", iconSet: "ion", route: "/anxiety", dot: "#22C55E" },
  { id: "camera", label: "Camera AI", sub: "Analyze your presence", icon: "camera-outline", iconSet: "ion", route: "/camera", dot: "#06B6D4" },
];

function ToolRow({ tool, index }: { tool: Tool; index: number }) {
  const colors = useColors();
  const router = useRouter();
  const scale = useRef(new Animated.Value(1)).current;
  const slideIn = useRef(new Animated.Value(20)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideIn, { toValue: 0, duration: 400, delay: 600 + index * 70, useNativeDriver: true }),
      Animated.timing(fadeIn, { toValue: 1, duration: 400, delay: 600 + index * 70, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ transform: [{ scale }, { translateX: slideIn }], opacity: fadeIn }}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          Animated.sequence([
            Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }),
            Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30 }),
          ]).start();
          router.push(tool.route as any);
        }}
        style={[styles.toolRow, { borderBottomColor: colors.border }]}
      >
        <View style={[styles.toolIcon, { backgroundColor: tool.dot + "14" }]}>
          {tool.iconSet === "ion" ? (
            <Ionicons name={tool.icon as any} size={19} color={tool.dot} />
          ) : (
            <MaterialCommunityIcons name={tool.icon as any} size={19} color={tool.dot} />
          )}
        </View>
        <View style={styles.toolText}>
          <Text style={[styles.toolLabel, { color: colors.foreground, fontFamily: fonts.bold }]}>{tool.label}</Text>
          <Text style={[styles.toolSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>{tool.sub}</Text>
        </View>
        <Ionicons name="chevron-forward" size={15} color={colors.mutedForeground + "50"} />
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, missions, personality, versions, activeVersionId, completeMission } = useApp();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  // Entry animations — start at 1 so content is immediately visible, then slide in
  const headerAnim = useRef(new Animated.Value(0)).current;
  const ringAnim = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(ringAnim, { toValue: 1, duration: 400, delay: 60, useNativeDriver: true }),
      Animated.timing(statsAnim, { toValue: 1, duration: 350, delay: 100, useNativeDriver: true }),
      Animated.timing(contentAnim, { toValue: 1, duration: 350, delay: 140, useNativeDriver: true }),
    ]).start();
  }, []);

  const fadeSlide = (anim: Animated.Value, offsetY = 12) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [offsetY, 0] }) }],
  });

  const hasPersonality = personality.confidence > 0;
  const charismaScore = hasPersonality
    ? Math.round((personality.confidence + personality.expressiveness + personality.presence + personality.communication) / 4)
    : 0;

  const completedToday = missions.filter((m) => m.completed).length;
  const activeVersion = versions.find((v) => v.id === activeVersionId);
  const previewMissions = missions.slice(0, 3);

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const today = new Date().getDay();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 20, paddingBottom: bottomPad + 110 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View style={[styles.header, fadeSlide(headerAnim, 12)]}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
            </Text>
            <Text style={[styles.name, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              {activeVersion ? activeVersion.name : user.name}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.streakPill, { borderColor: colors.border }]}
          >
            <Ionicons name="flame" size={14} color={colors.neonYellow} />
            <Text style={[styles.streakNum, { color: colors.foreground, fontFamily: fonts.bold }]}>
              {user.streak}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Ring Hero */}
        <Animated.View style={[styles.heroSection, fadeSlide(ringAnim, 24)]}>
          <ScoreRing
            score={hasPersonality ? charismaScore : user.level * 8}
            size={188}
            strokeWidth={9}
            label={hasPersonality ? "CHARISMA" : "LEVEL"}
            sublabel={
              hasPersonality
                ? charismaScore >= 70 ? "Strong presence" : "Keep leveling up"
                : `${user.xp} / ${user.xpToNext} XP`
            }
            color={colors.primary}
          />
        </Animated.View>

        {/* Stats Row */}
        <Animated.View style={fadeSlide(statsAnim, 16)}>
          <View style={[styles.statsRow, { borderColor: colors.border }]}>
            {[
              { label: "LEVEL", value: String(user.level) },
              { label: "STREAK", value: String(user.streak) },
              { label: "TODAY", value: `${completedToday}/${missions.length}` },
            ].map((s, i) => (
              <View
                key={s.label}
                style={[
                  styles.stat,
                  i < 2 && { borderRightColor: colors.border, borderRightWidth: StyleSheet.hairlineWidth },
                ]}
              >
                <Text style={[styles.statNum, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
                  {s.value}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>
                  {s.label}
                </Text>
              </View>
            ))}
          </View>

          {/* XP Bar */}
          <View style={styles.xpSection}>
            <XPBar xp={user.xp} xpToNext={user.xpToNext} level={user.level} />
          </View>

          {/* Day strip */}
          <View style={styles.dayStrip}>
            {days.map((d, i) => (
              <View key={d} style={styles.dayItem}>
                <View
                  style={[
                    styles.dayDot,
                    {
                      backgroundColor:
                        i === today
                          ? colors.primary
                          : i < today
                          ? colors.primary + "28"
                          : colors.secondary,
                      width: i === today ? 9 : 7,
                      height: i === today ? 9 : 7,
                      borderRadius: 5,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.dayLabel,
                    {
                      color: i === today ? colors.foreground : colors.mutedForeground,
                      fontFamily: i === today ? fonts.bold : fonts.semiBold,
                    },
                  ]}
                >
                  {d}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Content */}
        <Animated.View style={fadeSlide(contentAnim, 14)}>
          {/* Today's missions */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
                Today
              </Text>
              <Text style={[styles.seeAll, { color: colors.primary, fontFamily: fonts.bold }]}>
                {completedToday}/{missions.length} done
              </Text>
            </View>
            {previewMissions.map((m, i) => (
              <MissionCard key={m.id} mission={m} onComplete={completeMission} delay={i * 60} />
            ))}
          </View>

          {/* Tools */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Tools
            </Text>
            <View style={[styles.toolsCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
              {TOOLS.map((tool, i) => (
                <ToolRow key={tool.id} tool={tool} index={i} />
              ))}
            </View>
          </View>

          {/* Active version banner */}
          {activeVersion && (
            <View
              style={[
                styles.versionBanner,
                { borderColor: activeVersion.gradientColors[0] + "30", backgroundColor: activeVersion.gradientColors[0] + "0C" },
              ]}
            >
              <View style={[styles.versionDot, { backgroundColor: activeVersion.gradientColors[0] }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.versionLabel, { color: activeVersion.gradientColors[0], fontFamily: fonts.bold }]}>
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
  scroll: { paddingHorizontal: 24 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 32 },
  greeting: { fontSize: 13, marginBottom: 3 },
  name: { fontSize: 26, letterSpacing: -0.5 },
  streakPill: { flexDirection: "row", alignItems: "center", gap: 5, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  streakNum: { fontSize: 14 },
  heroSection: { alignItems: "center", marginBottom: 32 },
  statsRow: { flexDirection: "row", borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 24 },
  stat: { flex: 1, alignItems: "center", paddingVertical: 16 },
  statNum: { fontSize: 22, letterSpacing: -0.5, marginBottom: 2 },
  statLabel: { fontSize: 9.5, letterSpacing: 1.5, textTransform: "uppercase" },
  xpSection: { marginBottom: 24 },
  dayStrip: { flexDirection: "row", justifyContent: "space-between", marginBottom: 32 },
  dayItem: { alignItems: "center", gap: 7 },
  dayDot: {},
  dayLabel: { fontSize: 10 },
  section: { marginBottom: 30 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  sectionTitle: { fontSize: 19, letterSpacing: -0.3, marginBottom: 4 },
  seeAll: { fontSize: 13 },
  toolsCard: { borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  toolRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, gap: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  toolIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  toolText: { flex: 1, gap: 2 },
  toolLabel: { fontSize: 14 },
  toolSub: { fontSize: 12 },
  versionBanner: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth },
  versionDot: { width: 8, height: 8, borderRadius: 4 },
  versionLabel: { fontSize: 14, marginBottom: 2 },
  versionTagline: { fontSize: 12 },
});
