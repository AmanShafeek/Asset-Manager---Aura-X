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

import { ScoreRing } from "@/components/ScoreRing";
import { XPBar } from "@/components/XPBar";
import { MissionCard } from "@/components/MissionCard";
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

function ToolRow({ tool }: { tool: Tool }) {
  const colors = useColors();
  const router = useRouter();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30 }),
    ]).start();
    router.push(tool.route as any);
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={handlePress}
        style={[
          styles.toolRow,
          { borderBottomColor: colors.border },
        ]}
      >
        <View style={[styles.toolIcon, { backgroundColor: tool.dot + "15" }]}>
          {tool.iconSet === "ion" ? (
            <Ionicons name={tool.icon as any} size={20} color={tool.dot} />
          ) : (
            <MaterialCommunityIcons name={tool.icon as any} size={20} color={tool.dot} />
          )}
        </View>
        <View style={styles.toolText}>
          <Text style={[styles.toolLabel, { color: colors.foreground }]}>{tool.label}</Text>
          <Text style={[styles.toolSub, { color: colors.mutedForeground }]}>{tool.sub}</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground + "60"} />
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, missions, personality, versions, activeVersionId, completeMission } = useApp();
  const isWeb = Platform.OS === "web";
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeIn, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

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
      <Animated.View style={{ flex: 1, opacity: fadeIn }}>
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: topPad + 20, paddingBottom: bottomPad + 100 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
                {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
              </Text>
              <Text style={[styles.name, { color: colors.foreground }]}>
                {activeVersion ? activeVersion.name : user.name}
              </Text>
            </View>
            <View style={[styles.streakPill, { borderColor: colors.border }]}>
              <Ionicons name="flame" size={14} color={colors.neonYellow} />
              <Text style={[styles.streakNum, { color: colors.foreground }]}>{user.streak}</Text>
            </View>
          </View>

          {/* Hero Score Ring */}
          <View style={styles.heroSection}>
            <ScoreRing
              score={hasPersonality ? charismaScore : user.level * 8}
              size={180}
              strokeWidth={8}
              label={hasPersonality ? "CHARISMA" : "LEVEL"}
              sublabel={hasPersonality ? (charismaScore >= 70 ? "Strong presence" : "Keep leveling up") : `${user.xp} / ${user.xpToNext} XP`}
              color={colors.primary}
            />
          </View>

          {/* Stats Row */}
          <View style={[styles.statsRow, { borderColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth }]}>
            {[
              { label: "LEVEL", value: user.level.toString() },
              { label: "STREAK", value: user.streak.toString() },
              { label: "DONE", value: `${completedToday}/${missions.length}` },
            ].map((stat, i) => (
              <View
                key={stat.label}
                style={[
                  styles.stat,
                  i < 2 ? { borderRightColor: colors.border, borderRightWidth: StyleSheet.hairlineWidth } : null,
                ]}
              >
                <Text style={[styles.statNum, { color: colors.foreground }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
              </View>
            ))}
          </View>

          {/* XP */}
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
                      backgroundColor: i === today ? colors.primary : i < today ? colors.primary + "30" : colors.border,
                      width: i === today ? 10 : 8,
                      height: i === today ? 10 : 8,
                      borderRadius: 5,
                    },
                  ]}
                />
                <Text style={[styles.dayLabel, { color: i === today ? colors.foreground : colors.mutedForeground }]}>
                  {d}
                </Text>
              </View>
            ))}
          </View>

          {/* Missions */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today</Text>
              <TouchableOpacity onPress={() => {}}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
              </TouchableOpacity>
            </View>
            <View>
              {previewMissions.map((m) => (
                <MissionCard key={m.id} mission={m} onComplete={completeMission} />
              ))}
            </View>
          </View>

          {/* Tools */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Tools</Text>
            <View style={[styles.toolsCard, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: colors.radius, backgroundColor: colors.card }]}>
              {TOOLS.map((tool) => (
                <ToolRow key={tool.id} tool={tool} />
              ))}
            </View>
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 24 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 36,
  },
  greeting: { fontSize: 13, fontWeight: "500", marginBottom: 3 },
  name: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5 },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  streakNum: { fontSize: 14, fontWeight: "700" },
  heroSection: { alignItems: "center", marginBottom: 36 },
  statsRow: { flexDirection: "row", marginBottom: 28 },
  stat: { flex: 1, alignItems: "center", paddingVertical: 16 },
  statNum: { fontSize: 22, fontWeight: "800", letterSpacing: -0.5, marginBottom: 3 },
  statLabel: { fontSize: 10, fontWeight: "600", letterSpacing: 1.5, textTransform: "uppercase" },
  xpSection: { marginBottom: 28 },
  dayStrip: { flexDirection: "row", justifyContent: "space-between", marginBottom: 36 },
  dayItem: { alignItems: "center", gap: 6 },
  dayDot: {},
  dayLabel: { fontSize: 10, fontWeight: "600" },
  section: { marginBottom: 32 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  sectionTitle: { fontSize: 18, fontWeight: "700", letterSpacing: -0.3, marginBottom: 0 },
  seeAll: { fontSize: 13, fontWeight: "600" },
  toolsCard: { overflow: "hidden" },
  toolRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  toolIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  toolText: { flex: 1, gap: 2 },
  toolLabel: { fontSize: 14, fontWeight: "600" },
  toolSub: { fontSize: 12 },
});
