import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

interface LeaderEntry {
  rank: number;
  name: string;
  level: number;
  xp: number;
  streak: number;
  isMe?: boolean;
  color: string;
}

const BOARD: LeaderEntry[] = [
  { rank: 1, name: "Zara K.", level: 14, xp: 8420, streak: 21, color: "#EAB308" },
  { rank: 2, name: "Marcus T.", level: 12, xp: 7350, streak: 18, color: "#9CA3AF" },
  { rank: 3, name: "Priya S.", level: 11, xp: 6890, streak: 14, color: "#D97706" },
  { rank: 4, name: "Alex M.", level: 8, xp: 3200, streak: 7, color: "#555555" },
  { rank: 5, name: "Jordan L.", level: 6, xp: 2100, streak: 5, color: "#555555" },
  { rank: 6, name: "Sam W.", level: 5, xp: 1800, streak: 3, color: "#555555" },
  { rank: 7, name: "You", level: 1, xp: 0, streak: 0, isMe: true, color: "#7C3AED" },
];

const CHALLENGES = [
  { id: "c1", title: "7-Day Streak", desc: "Complete missions 7 days straight", xp: 300, progress: 0, total: 7, color: "#EAB308" },
  { id: "c2", title: "Conversation Starter", desc: "Start 5 conversations this week", xp: 200, progress: 1, total: 5, color: "#7C3AED" },
  { id: "c3", title: "Filler-Free Speaker", desc: "Zero filler words in 3 sessions", xp: 400, progress: 0, total: 3, color: "#22C55E" },
];

type Tab = "leaderboard" | "challenges";

export default function SocialScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [tab, setTab] = useState<Tab>("leaderboard");
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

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
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Social</Text>

        {/* Tabs */}
        <View style={[styles.tabRow, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 }]}>
          {(["leaderboard", "challenges"] as Tab[]).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setTab(t)}
              style={[
                styles.tabBtn,
                { backgroundColor: tab === t ? colors.primary : "transparent", borderRadius: 8 },
              ]}
            >
              <Text style={[styles.tabText, { color: tab === t ? "#fff" : colors.mutedForeground }]}>
                {t === "leaderboard" ? "Leaderboard" : "Challenges"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === "leaderboard" && (
          <View>
            {/* Top 3 podium numbers */}
            <View style={styles.podiumRow}>
              {[BOARD[1], BOARD[0], BOARD[2]].map((entry, idx) => {
                const sizes = [56, 72, 48];
                const fontSize = [20, 26, 18];
                return (
                  <View key={entry.rank} style={styles.podiumSlot}>
                    <View
                      style={[
                        styles.podiumAvatar,
                        {
                          width: sizes[idx],
                          height: sizes[idx],
                          borderRadius: sizes[idx] / 2,
                          backgroundColor: entry.color + "20",
                          borderColor: entry.color + "60",
                          borderWidth: 1.5,
                        },
                      ]}
                    >
                      <Text style={[styles.podiumInitial, { color: entry.color, fontSize: fontSize[idx] * 0.55 }]}>
                        {entry.name.charAt(0)}
                      </Text>
                    </View>
                    <Text style={[styles.podiumName, { color: colors.foreground }]} numberOfLines={1}>{entry.name}</Text>
                    <Text style={[styles.podiumXP, { color: colors.mutedForeground }]}>{(entry.xp / 1000).toFixed(1)}k XP</Text>
                    <Text style={[styles.podiumRank, { color: entry.color }]}>#{entry.rank}</Text>
                  </View>
                );
              })}
            </View>

            {/* Divider */}
            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* List */}
            {BOARD.slice(3).map((entry) => (
              <View
                key={entry.rank}
                style={[
                  styles.listRow,
                  {
                    borderBottomColor: colors.border,
                    backgroundColor: entry.isMe ? colors.primary + "08" : "transparent",
                  },
                ]}
              >
                <Text style={[styles.listRank, { color: colors.mutedForeground }]}>#{entry.rank}</Text>
                <View style={[styles.listAvatar, { backgroundColor: entry.color + "18", borderColor: entry.color + "40" }]}>
                  <Text style={[styles.listInitial, { color: entry.color }]}>{entry.name.charAt(0)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.listName, { color: entry.isMe ? colors.primary : colors.foreground }]}>
                    {entry.name}{entry.isMe ? " (You)" : ""}
                  </Text>
                  <Text style={[styles.listLevel, { color: colors.mutedForeground }]}>Level {entry.level}</Text>
                </View>
                <View style={styles.listRight}>
                  <Text style={[styles.listXP, { color: colors.foreground }]}>{entry.xp.toLocaleString()}</Text>
                  <View style={styles.listStreak}>
                    <Ionicons name="flame" size={11} color={colors.neonYellow} />
                    <Text style={[styles.listStreakNum, { color: colors.neonYellow }]}>{entry.streak}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {tab === "challenges" && (
          <View>
            {CHALLENGES.map((ch) => (
              <View
                key={ch.id}
                style={[styles.challengeCard, { borderBottomColor: colors.border }]}
              >
                <View style={styles.challengeTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.challengeTitle, { color: colors.foreground }]}>{ch.title}</Text>
                    <Text style={[styles.challengeDesc, { color: colors.mutedForeground }]}>{ch.desc}</Text>
                  </View>
                  <Text style={[styles.challengeXP, { color: ch.color }]}>+{ch.xp}</Text>
                </View>
                <View style={styles.challengeProgressRow}>
                  <View style={[styles.chTrack, { backgroundColor: colors.secondary }]}>
                    <View style={[styles.chFill, { width: `${(ch.progress / ch.total) * 100}%`, backgroundColor: ch.color }]} />
                  </View>
                  <Text style={[styles.chCount, { color: colors.mutedForeground }]}>{ch.progress}/{ch.total}</Text>
                </View>
              </View>
            ))}

            {/* Share card */}
            <TouchableOpacity
              style={[styles.shareBtn, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: colors.radius }]}
            >
              <Ionicons name="share-outline" size={18} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.shareTitle, { color: colors.foreground }]}>Share your score</Text>
                <Text style={[styles.shareSub, { color: colors.mutedForeground }]}>Show friends your personality card</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground + "60"} />
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 24 },
  pageTitle: { fontSize: 32, fontWeight: "800", letterSpacing: -1, marginBottom: 24 },
  tabRow: { flexDirection: "row", padding: 3, marginBottom: 28 },
  tabBtn: { flex: 1, paddingVertical: 9, alignItems: "center" },
  tabText: { fontSize: 13, fontWeight: "600" },
  podiumRow: { flexDirection: "row", justifyContent: "center", alignItems: "flex-end", gap: 20, marginBottom: 24 },
  podiumSlot: { alignItems: "center", gap: 6 },
  podiumAvatar: { alignItems: "center", justifyContent: "center" },
  podiumInitial: { fontWeight: "700" },
  podiumName: { fontSize: 12, fontWeight: "600", maxWidth: 70, textAlign: "center" },
  podiumXP: { fontSize: 11 },
  podiumRank: { fontSize: 14, fontWeight: "800" },
  divider: { height: StyleSheet.hairlineWidth, marginBottom: 8 },
  listRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  listRank: { fontSize: 13, fontWeight: "600", width: 24 },
  listAvatar: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  listInitial: { fontSize: 14, fontWeight: "700" },
  listName: { fontSize: 14, fontWeight: "600" },
  listLevel: { fontSize: 12 },
  listRight: { alignItems: "flex-end", gap: 3 },
  listXP: { fontSize: 14, fontWeight: "700" },
  listStreak: { flexDirection: "row", alignItems: "center", gap: 3 },
  listStreakNum: { fontSize: 11, fontWeight: "600" },
  challengeCard: { paddingVertical: 18, borderBottomWidth: StyleSheet.hairlineWidth, gap: 12 },
  challengeTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  challengeTitle: { fontSize: 15, fontWeight: "700", marginBottom: 3 },
  challengeDesc: { fontSize: 13, lineHeight: 18 },
  challengeXP: { fontSize: 16, fontWeight: "800" },
  challengeProgressRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  chTrack: { flex: 1, height: 3, borderRadius: 2, overflow: "hidden" },
  chFill: { height: "100%", borderRadius: 2 },
  chCount: { fontSize: 12, fontWeight: "600" },
  shareBtn: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, marginTop: 20 },
  shareTitle: { fontSize: 14, fontWeight: "600", marginBottom: 2 },
  shareSub: { fontSize: 12 },
});
