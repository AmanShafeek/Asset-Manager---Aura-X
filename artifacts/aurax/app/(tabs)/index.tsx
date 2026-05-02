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

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { XPBar } from "@/components/XPBar";

interface QuickAction {
  id: string;
  label: string;
  icon: string;
  iconSet: "ion" | "mci";
  route: string;
  gradient: [string, string];
  glow: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: "scan",
    label: "AI Scan",
    icon: "scan-outline",
    iconSet: "ion",
    route: "/scan",
    gradient: ["#7C3AED", "#A78BFA"],
    glow: "#7C3AED",
  },
  {
    id: "versions",
    label: "Versions",
    icon: "account-multiple",
    iconSet: "mci",
    route: "/versions",
    gradient: ["#EC4899", "#F9A8D4"],
    glow: "#EC4899",
  },
  {
    id: "anxiety",
    label: "Reset Mode",
    icon: "leaf-outline",
    iconSet: "ion",
    route: "/anxiety",
    gradient: ["#06B6D4", "#67E8F9"],
    glow: "#06B6D4",
  },
  {
    id: "camera",
    label: "Camera AI",
    icon: "camera-outline",
    iconSet: "ion",
    route: "/camera",
    gradient: ["#10B981", "#6EE7B7"],
    glow: "#10B981",
  },
];

function QuickActionButton({ action }: { action: QuickAction }) {
  const colors = useColors();
  const router = useRouter();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.94, useNativeDriver: true, speed: 30 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }),
    ]).start();
    router.push(action.route as any);
  };

  return (
    <Animated.View style={[styles.qaWrap, { transform: [{ scale }] }]}>
      <TouchableOpacity onPress={handlePress} activeOpacity={1} style={styles.qaTouch}>
        <LinearGradient
          colors={action.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.qaBtn,
            {
              borderRadius: colors.radius,
              shadowColor: action.glow,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.5,
              shadowRadius: 12,
              elevation: 8,
            },
          ]}
        >
          {action.iconSet === "ion" ? (
            <Ionicons name={action.icon as any} size={28} color="#fff" />
          ) : (
            <MaterialCommunityIcons name={action.icon as any} size={28} color="#fff" />
          )}
        </LinearGradient>
        <Text style={[styles.qaLabel, { color: colors.mutedForeground }]}>
          {action.label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, missions, personality, versions, activeVersionId } = useApp();
  const router = useRouter();
  const headerAnim = useRef(new Animated.Value(0)).current;
  const isWeb = Platform.OS === "web";

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const completedToday = missions.filter((m) => m.completed).length;
  const activeVersion = versions.find((v) => v.id === activeVersionId);
  const charismaScore = personality.confidence > 0
    ? Math.round(
        (personality.confidence + personality.expressiveness + personality.presence + personality.communication) / 4
      )
    : null;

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
        <Animated.View
          style={{
            opacity: headerAnim,
            transform: [
              { translateY: Animated.multiply(Animated.add(headerAnim, -1), -20) },
            ],
          }}
        >
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
                Welcome back,
              </Text>
              <Text style={[styles.username, { color: colors.foreground }]}>
                {user.name}
              </Text>
            </View>
            <View style={styles.streakChip}>
              <Ionicons name="flame" size={16} color={colors.neonYellow} />
              <Text style={[styles.streakNum, { color: colors.neonYellow }]}>
                {user.streak}
              </Text>
            </View>
          </View>

          <View style={[styles.xpCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border, borderWidth: 1 }]}>
            <XPBar xp={user.xp} xpToNext={user.xpToNext} level={user.level} />
          </View>

          {charismaScore !== null ? (
            <LinearGradient
              colors={["#7C3AED", "#06B6D4"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.charismaCard, { borderRadius: colors.radius }]}
            >
              <Text style={styles.charismaLabel}>CHARISMA SCORE</Text>
              <Text style={styles.charismaScore}>{charismaScore}</Text>
              <Text style={styles.charismaSubtext}>Run another scan to update</Text>
            </LinearGradient>
          ) : (
            <TouchableOpacity
              onPress={() => router.push("/scan")}
              style={[styles.scanCTA, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.primary + "60", borderWidth: 1 }]}
            >
              <Ionicons name="scan-outline" size={24} color={colors.primary} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.ctaTitle, { color: colors.foreground }]}>
                  Discover your personality
                </Text>
                <Text style={[styles.ctaSubtitle, { color: colors.mutedForeground }]}>
                  Run your first AI scan
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}

          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Quick Actions
          </Text>
          <View style={styles.qaGrid}>
            {QUICK_ACTIONS.map((action) => (
              <QuickActionButton key={action.id} action={action} />
            ))}
          </View>

          <View style={styles.missionPreviewHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 0 }]}>
              Today's Missions
            </Text>
            <Text style={[styles.missionCount, { color: colors.primary }]}>
              {completedToday}/{missions.length}
            </Text>
          </View>

          <View style={[styles.progressRow, { backgroundColor: colors.secondary, borderRadius: 8 }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.neonGreen,
                  width: `${(completedToday / missions.length) * 100}%`,
                  borderRadius: 8,
                  shadowColor: colors.neonGreen,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.6,
                  shadowRadius: 6,
                },
              ]}
            />
          </View>

          <TouchableOpacity
            onPress={() => router.push("/(tabs)/missions")}
            style={[
              styles.missionLink,
              { borderColor: colors.border, borderWidth: 1, borderRadius: colors.radius, backgroundColor: colors.card },
            ]}
          >
            <Text style={[styles.missionLinkText, { color: colors.foreground }]}>
              View all missions
            </Text>
            <Ionicons name="arrow-forward" size={18} color={colors.primary} />
          </TouchableOpacity>

          {activeVersion && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Active Version
              </Text>
              <LinearGradient
                colors={activeVersion.gradientColors as [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.activeVersionCard, { borderRadius: colors.radius }]}
              >
                <Text style={styles.avName}>{activeVersion.name}</Text>
                <Text style={styles.avTagline}>{activeVersion.tagline}</Text>
              </LinearGradient>
            </>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  greeting: { fontSize: 14, fontWeight: "500" },
  username: { fontSize: 28, fontWeight: "800" },
  streakChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F59E0B20",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#F59E0B40",
  },
  streakNum: { fontSize: 16, fontWeight: "700" },
  xpCard: { padding: 16, marginBottom: 16 },
  charismaCard: {
    padding: 24,
    alignItems: "center",
    marginBottom: 24,
    gap: 6,
  },
  charismaLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "rgba(255,255,255,0.7)",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  charismaScore: {
    fontSize: 64,
    fontWeight: "800",
    color: "#fff",
    lineHeight: 72,
  },
  charismaSubtext: {
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
  },
  scanCTA: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    marginBottom: 24,
  },
  ctaTitle: { fontSize: 15, fontWeight: "600" },
  ctaSubtitle: { fontSize: 12 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 14,
  },
  qaGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  qaWrap: { width: "23%" },
  qaTouch: { alignItems: "center", gap: 8 },
  qaBtn: {
    width: "100%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  qaLabel: { fontSize: 11, fontWeight: "600", textAlign: "center" },
  missionPreviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  missionCount: { fontSize: 16, fontWeight: "700" },
  progressRow: {
    height: 8,
    marginBottom: 14,
    overflow: "hidden",
  },
  progressFill: { height: "100%" },
  missionLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    marginBottom: 24,
  },
  missionLinkText: { fontSize: 15, fontWeight: "600" },
  activeVersionCard: {
    padding: 20,
    gap: 4,
  },
  avName: { fontSize: 18, fontWeight: "700", color: "#fff" },
  avTagline: { fontSize: 14, color: "rgba(255,255,255,0.8)" },
});
