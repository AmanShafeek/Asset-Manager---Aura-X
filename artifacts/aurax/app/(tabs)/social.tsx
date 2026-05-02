import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

interface LeaderboardEntry {
  rank: number;
  name: string;
  level: number;
  xp: number;
  streak: number;
  isMe?: boolean;
  gradient: [string, string];
}

const LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: "Zara K.", level: 14, xp: 8420, streak: 21, gradient: ["#F59E0B", "#FCD34D"] },
  { rank: 2, name: "Marcus T.", level: 12, xp: 7350, streak: 18, gradient: ["#9CA3AF", "#E5E7EB"] },
  { rank: 3, name: "Priya S.", level: 11, xp: 6890, streak: 14, gradient: ["#D97706", "#FCA5A5"] },
  { rank: 4, name: "You", level: 1, xp: 0, streak: 0, isMe: true, gradient: ["#7C3AED", "#A78BFA"] },
  { rank: 5, name: "Alex M.", level: 8, xp: 3200, streak: 7, gradient: ["#6B7280", "#9CA3AF"] },
  { rank: 6, name: "Jordan L.", level: 6, xp: 2100, streak: 5, gradient: ["#6B7280", "#9CA3AF"] },
  { rank: 7, name: "Sam W.", level: 5, xp: 1800, streak: 3, gradient: ["#6B7280", "#9CA3AF"] },
];

const WEEKLY_CHALLENGES = [
  { id: "w1", title: "7-Day Streak", desc: "Complete missions 7 days straight", reward: 300, progress: 0, total: 7, color: "#F59E0B" },
  { id: "w2", title: "Conversation Starter", desc: "Start 5 conversations this week", reward: 200, progress: 1, total: 5, color: "#06B6D4" },
  { id: "w3", title: "Filler-Free", desc: "Get 0 filler words in 3 practice sessions", reward: 400, progress: 0, total: 3, color: "#EC4899" },
];

export default function SocialScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [tab, setTab] = useState<"leaderboard" | "challenges">("leaderboard");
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
          Social
        </Text>

        <View style={[styles.tabRow, { backgroundColor: colors.secondary, borderRadius: colors.radius }]}>
          {(["leaderboard", "challenges"] as const).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setTab(t)}
              style={[
                styles.tabBtn,
                {
                  borderRadius: colors.radius - 2,
                  backgroundColor: tab === t ? colors.primary : "transparent",
                },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: tab === t ? "#fff" : colors.mutedForeground },
                ]}
              >
                {t === "leaderboard" ? "Leaderboard" : "Challenges"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === "leaderboard" && (
          <>
            <View style={styles.podium}>
              {[LEADERBOARD[1], LEADERBOARD[0], LEADERBOARD[2]].map((entry, idx) => {
                const heights = [110, 140, 90];
                const podiumH = heights[idx];
                return (
                  <View key={entry.rank} style={styles.podiumSlot}>
                    <View style={[styles.podiumAvatar, { borderColor: entry.gradient[0] + "80" }]}>
                      <LinearGradient
                        colors={entry.gradient}
                        style={styles.podiumGrad}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                      >
                        <Text style={styles.podiumInitial}>{entry.name.charAt(0)}</Text>
                      </LinearGradient>
                    </View>
                    <Text style={[styles.podiumName, { color: colors.foreground }]} numberOfLines={1}>
                      {entry.name}
                    </Text>
                    <Text style={[styles.podiumXP, { color: colors.mutedForeground }]}>
                      {entry.xp.toLocaleString()} XP
                    </Text>
                    <LinearGradient
                      colors={entry.gradient}
                      style={[styles.podiumBar, { height: podiumH, borderTopLeftRadius: 8, borderTopRightRadius: 8 }]}
                    >
                      <Text style={styles.podiumRank}>#{entry.rank}</Text>
                    </LinearGradient>
                  </View>
                );
              })}
            </View>

            {LEADERBOARD.slice(3).map((entry) => (
              <View
                key={entry.rank}
                style={[
                  styles.leaderRow,
                  {
                    backgroundColor: entry.isMe ? colors.primary + "20" : colors.card,
                    borderRadius: colors.radius,
                    borderColor: entry.isMe ? colors.primary + "60" : colors.border,
                    borderWidth: entry.isMe ? 1.5 : 1,
                    marginBottom: 8,
                  },
                ]}
              >
                <Text style={[styles.rank, { color: colors.mutedForeground }]}>#{entry.rank}</Text>
                <View style={[styles.entryAvatar, { backgroundColor: entry.gradient[0] + "30", borderColor: entry.gradient[0] + "50" }]}>
                  <Text style={[styles.entryInitial, { color: entry.gradient[0] }]}>{entry.name.charAt(0)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.entryName, { color: entry.isMe ? colors.primary : colors.foreground }]}>
                    {entry.name} {entry.isMe ? "(You)" : ""}
                  </Text>
                  <Text style={[styles.entryLevel, { color: colors.mutedForeground }]}>
                    Level {entry.level}
                  </Text>
                </View>
                <View style={styles.entryRight}>
                  <Text style={[styles.entryXP, { color: colors.foreground }]}>
                    {entry.xp.toLocaleString()}
                  </Text>
                  <View style={styles.streakBadge}>
                    <Ionicons name="flame" size={12} color={colors.neonYellow} />
                    <Text style={[styles.streakBadgeText, { color: colors.neonYellow }]}>{entry.streak}</Text>
                  </View>
                </View>
              </View>
            ))}
          </>
        )}

        {tab === "challenges" && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              This Week's Challenges
            </Text>
            {WEEKLY_CHALLENGES.map((ch) => (
              <View
                key={ch.id}
                style={[
                  styles.challengeCard,
                  {
                    backgroundColor: colors.card,
                    borderRadius: colors.radius,
                    borderColor: ch.color + "40",
                    borderWidth: 1,
                    marginBottom: 12,
                  },
                ]}
              >
                <View style={styles.challengeTop}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={[styles.challengeTitle, { color: colors.foreground }]}>{ch.title}</Text>
                    <Text style={[styles.challengeDesc, { color: colors.mutedForeground }]}>{ch.desc}</Text>
                  </View>
                  <View style={[styles.rewardBadge, { backgroundColor: ch.color + "20" }]}>
                    <Ionicons name="star" size={14} color={ch.color} />
                    <Text style={[styles.rewardText, { color: ch.color }]}>+{ch.reward}</Text>
                  </View>
                </View>
                <View style={styles.challengeProgress}>
                  <View style={[styles.chTrack, { backgroundColor: colors.secondary }]}>
                    <View
                      style={[
                        styles.chFill,
                        {
                          backgroundColor: ch.color,
                          width: `${(ch.progress / ch.total) * 100}%`,
                          shadowColor: ch.color,
                          shadowOffset: { width: 0, height: 0 },
                          shadowOpacity: 0.6,
                          shadowRadius: 4,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.chProgressText, { color: colors.mutedForeground }]}>
                    {ch.progress}/{ch.total}
                  </Text>
                </View>
              </View>
            ))}

            <View style={[styles.shareCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border, borderWidth: 1 }]}>
              <MaterialCommunityIcons name="share-variant" size={28} color={colors.primary} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.shareTitle, { color: colors.foreground }]}>Share your progress</Text>
                <Text style={[styles.shareSubtitle, { color: colors.mutedForeground }]}>Show friends your personality score</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  pageTitle: { fontSize: 32, fontWeight: "800", marginBottom: 20 },
  tabRow: {
    flexDirection: "row",
    padding: 4,
    marginBottom: 24,
  },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: "center" },
  tabText: { fontSize: 14, fontWeight: "600" },
  podium: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    marginBottom: 24,
    gap: 8,
  },
  podiumSlot: { flex: 1, alignItems: "center", gap: 6 },
  podiumAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    overflow: "hidden",
    borderWidth: 2,
  },
  podiumGrad: { flex: 1, alignItems: "center", justifyContent: "center" },
  podiumInitial: { fontSize: 20, fontWeight: "700", color: "#fff" },
  podiumName: { fontSize: 12, fontWeight: "600", textAlign: "center" },
  podiumXP: { fontSize: 10, textAlign: "center" },
  podiumBar: {
    width: "100%",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 8,
  },
  podiumRank: { fontSize: 16, fontWeight: "800", color: "#fff" },
  leaderRow: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  rank: { fontSize: 14, fontWeight: "700", width: 28 },
  entryAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  entryInitial: { fontSize: 16, fontWeight: "700" },
  entryName: { fontSize: 14, fontWeight: "600" },
  entryLevel: { fontSize: 12 },
  entryRight: { alignItems: "flex-end", gap: 4 },
  entryXP: { fontSize: 14, fontWeight: "700" },
  streakBadge: { flexDirection: "row", alignItems: "center", gap: 3 },
  streakBadgeText: { fontSize: 12, fontWeight: "600" },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  challengeCard: { padding: 16, gap: 12 },
  challengeTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  challengeTitle: { fontSize: 15, fontWeight: "700" },
  challengeDesc: { fontSize: 12, lineHeight: 16 },
  rewardBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  rewardText: { fontSize: 13, fontWeight: "700" },
  challengeProgress: { flexDirection: "row", alignItems: "center", gap: 10 },
  chTrack: { flex: 1, height: 8, borderRadius: 4, overflow: "hidden" },
  chFill: { height: "100%", borderRadius: 4 },
  chProgressText: { fontSize: 12, fontWeight: "600" },
  shareCard: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, marginTop: 8 },
  shareTitle: { fontSize: 15, fontWeight: "600" },
  shareSubtitle: { fontSize: 12 },
});
