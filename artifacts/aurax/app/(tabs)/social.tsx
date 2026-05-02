import { Ionicons } from "@expo/vector-icons";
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

import { fonts } from "@/constants/typography";
import { useColors } from "@/hooks/useColors";

interface Leader {
  rank: number;
  name: string;
  level: number;
  xp: number;
  streak: number;
  isMe?: boolean;
  color: string;
}

const BOARD: Leader[] = [
  { rank: 1, name: "Zara K.", level: 14, xp: 8420, streak: 21, color: "#F59E0B" },
  { rank: 2, name: "Marcus T.", level: 12, xp: 7350, streak: 18, color: "#9CA3AF" },
  { rank: 3, name: "Priya S.", level: 11, xp: 6890, streak: 14, color: "#D97706" },
  { rank: 4, name: "Alex M.", level: 8, xp: 3200, streak: 7, color: "#666" },
  { rank: 5, name: "Jordan L.", level: 6, xp: 2100, streak: 5, color: "#666" },
  { rank: 6, name: "Sam W.", level: 5, xp: 1800, streak: 3, color: "#666" },
  { rank: 7, name: "You", level: 1, xp: 0, streak: 0, isMe: true, color: "#7C3AED" },
];

const CHALLENGES = [
  { id: "c1", title: "7-Day Streak", desc: "Complete missions every day", xp: 300, progress: 0, total: 7, color: "#F59E0B" },
  { id: "c2", title: "Conversation Starter", desc: "Start 5 conversations this week", xp: 200, progress: 1, total: 5, color: "#7C3AED" },
  { id: "c3", title: "Filler-Free Speaker", desc: "Zero fillers in 3 practice sessions", xp: 400, progress: 0, total: 3, color: "#22C55E" },
];

type Tab = "leaderboard" | "challenges";

// Podium card for top 3
function PodiumCard({ entry, delay }: { entry: Leader; delay: number }) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, delay, useNativeDriver: true, damping: 14, stiffness: 130 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 350, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  const isFirst = entry.rank === 1;
  const avatarSize = isFirst ? 64 : 52;
  const medalColor = entry.rank === 1 ? "#F59E0B" : entry.rank === 2 ? "#9CA3AF" : "#D97706";

  return (
    <Animated.View
      style={[
        styles.podiumCard,
        {
          flex: isFirst ? 1.2 : 1,
          transform: [{ scale: scaleAnim }],
          opacity: fadeAnim,
          paddingVertical: isFirst ? 16 : 12,
        },
      ]}
    >
      <View style={[styles.podiumAvatar, { width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2, backgroundColor: entry.color + "1E", borderColor: entry.color + "55", borderWidth: isFirst ? 2 : 1.5 }]}>
        <Text style={[styles.podiumInitial, { color: entry.color, fontFamily: fonts.extraBold, fontSize: isFirst ? 24 : 19 }]}>
          {entry.name.charAt(0)}
        </Text>
      </View>
      <View style={[styles.medalBadge, { backgroundColor: medalColor + "20", borderColor: medalColor + "50" }]}>
        <Text style={[styles.medalText, { color: medalColor, fontFamily: fonts.extraBold }]}>#{entry.rank}</Text>
      </View>
      <Text style={[styles.podiumName, { color: colors.foreground, fontFamily: fonts.bold, fontSize: isFirst ? 14 : 12 }]} numberOfLines={1}>
        {entry.name}
      </Text>
      <Text style={[styles.podiumXP, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
        {(entry.xp / 1000).toFixed(1)}k XP
      </Text>
      <View style={[styles.podiumTrack, { backgroundColor: colors.secondary }]}>
        <View style={[styles.podiumFill, { width: `${(entry.xp / BOARD[0].xp) * 100}%`, backgroundColor: entry.color }]} />
      </View>
      <View style={styles.streakRow}>
        <Ionicons name="flame" size={11} color="#F59E0B" />
        <Text style={[styles.podiumStreak, { color: "#F59E0B", fontFamily: fonts.bold }]}>{entry.streak}</Text>
      </View>
    </Animated.View>
  );
}

// List row for ranks 4+
function LeaderRow({ entry, index }: { entry: Leader; index: number }) {
  const colors = useColors();
  const slideAnim = useRef(new Animated.Value(20)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, { toValue: 0, duration: 380, delay: index * 60, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 380, delay: index * 60, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.listRow,
        {
          borderBottomColor: colors.border,
          backgroundColor: entry.isMe ? colors.primary + "0A" : "transparent",
          transform: [{ translateX: slideAnim }],
          opacity: fadeAnim,
        },
      ]}
    >
      <Text style={[styles.listRank, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>#{entry.rank}</Text>
      <View style={[styles.listAvatar, { backgroundColor: entry.color + "18", borderColor: entry.color + "40" }]}>
        <Text style={[styles.listInitial, { color: entry.color, fontFamily: fonts.extraBold }]}>{entry.name.charAt(0)}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.listName, { color: entry.isMe ? colors.primary : colors.foreground, fontFamily: entry.isMe ? fonts.extraBold : fonts.bold }]}>
          {entry.name}{entry.isMe ? " (You)" : ""}
        </Text>
        <Text style={[styles.listLevel, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>Level {entry.level}</Text>
      </View>
      <View style={styles.listRight}>
        <Text style={[styles.listXP, { color: colors.foreground, fontFamily: fonts.extraBold }]}>{entry.xp.toLocaleString()}</Text>
        <View style={styles.streakRow}>
          <Ionicons name="flame" size={11} color="#F59E0B" />
          <Text style={[styles.listStreakNum, { color: "#F59E0B", fontFamily: fonts.bold }]}>{entry.streak}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

// Challenge row
function ChallengeRow({ ch }: { ch: typeof CHALLENGES[0] }) {
  const colors = useColors();
  return (
    <View style={[styles.challengeCard, { borderBottomColor: colors.border }]}>
      <View style={styles.challengeTop}>
        <View style={[styles.challengeAccent, { backgroundColor: ch.color }]} />
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={[styles.challengeTitle, { color: colors.foreground, fontFamily: fonts.bold }]}>{ch.title}</Text>
          <Text style={[styles.challengeDesc, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>{ch.desc}</Text>
        </View>
        <View style={[styles.xpBadge, { backgroundColor: ch.color + "18" }]}>
          <Text style={[styles.xpBadgeText, { color: ch.color, fontFamily: fonts.extraBold }]}>+{ch.xp}</Text>
        </View>
      </View>
      <View style={[styles.challengeProgress, { paddingLeft: 15 }]}>
        <View style={[styles.chTrack, { backgroundColor: colors.secondary }]}>
          <View style={[styles.chFill, { width: `${(ch.progress / ch.total) * 100}%`, backgroundColor: ch.color }]} />
        </View>
        <Text style={[styles.chCount, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>{ch.progress}/{ch.total}</Text>
      </View>
    </View>
  );
}

export default function SocialScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [tab, setTab] = useState<Tab>("leaderboard");
  const tabIndicator = useRef(new Animated.Value(0)).current;
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const switchTab = (t: Tab) => {
    setTab(t);
    Animated.spring(tabIndicator, {
      toValue: t === "leaderboard" ? 0 : 1,
      useNativeDriver: false,
      damping: 20,
      stiffness: 220,
    }).start();
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 20, paddingBottom: bottomPad + 110 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Social</Text>

        {/* Tab switcher with animated slider */}
        <View style={[styles.tabRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Animated.View
            style={[
              styles.tabSlider,
              {
                backgroundColor: colors.primary,
                left: tabIndicator.interpolate({ inputRange: [0, 1], outputRange: ["2%", "51%"] }),
              },
            ]}
          />
          {(["leaderboard", "challenges"] as Tab[]).map((t) => (
            <TouchableOpacity key={t} onPress={() => switchTab(t)} style={styles.tabBtn} activeOpacity={0.8}>
              <Text style={[styles.tabText, { color: tab === t ? "#fff" : colors.mutedForeground, fontFamily: tab === t ? fonts.bold : fonts.semiBold }]}>
                {t === "leaderboard" ? "Leaderboard" : "Challenges"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === "leaderboard" && (
          <>
            {/* Podium — 2nd left, 1st center, 3rd right */}
            <View style={styles.podiumSection}>
              {[BOARD[1], BOARD[0], BOARD[2]].map((entry, i) => (
                <PodiumCard key={entry.rank} entry={entry} delay={[80, 0, 160][i]} />
              ))}
            </View>

            {/* Subtle divider */}
            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* Ranks 4–7 */}
            {BOARD.slice(3).map((entry, i) => (
              <LeaderRow key={entry.rank} entry={entry} index={i} />
            ))}
          </>
        )}

        {tab === "challenges" && (
          <>
            {CHALLENGES.map((ch) => (
              <ChallengeRow key={ch.id} ch={ch} />
            ))}

            <TouchableOpacity
              style={[styles.shareBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
              activeOpacity={0.7}
            >
              <View style={[styles.shareIcon, { backgroundColor: colors.primary + "18" }]}>
                <Ionicons name="share-social-outline" size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.shareTitle, { color: colors.foreground, fontFamily: fonts.bold }]}>Share your score</Text>
                <Text style={[styles.shareSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>Show friends your personality card</Text>
              </View>
              <Ionicons name="chevron-forward" size={15} color={colors.mutedForeground + "50"} />
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 24 },
  pageTitle: { fontSize: 32, letterSpacing: -1, marginBottom: 24 },
  tabRow: {
    flexDirection: "row",
    padding: 3,
    marginBottom: 24,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    position: "relative",
    overflow: "hidden",
  },
  tabSlider: { position: "absolute", top: 3, width: "48%", bottom: 3, borderRadius: 9 },
  tabBtn: { flex: 1, paddingVertical: 9, alignItems: "center", zIndex: 1 },
  tabText: { fontSize: 13 },
  // Podium
  podiumSection: { flexDirection: "row", gap: 8, marginBottom: 20, alignItems: "flex-end" },
  podiumCard: { alignItems: "center", gap: 5, borderRadius: 12, paddingHorizontal: 8 },
  podiumAvatar: { alignItems: "center", justifyContent: "center", marginBottom: 2 },
  podiumInitial: {},
  medalBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, borderWidth: 1 },
  medalText: { fontSize: 11 },
  podiumName: { maxWidth: 80, textAlign: "center" },
  podiumXP: { fontSize: 11 },
  podiumTrack: { width: "90%", height: 2.5, borderRadius: 2, overflow: "hidden" },
  podiumFill: { height: "100%", borderRadius: 2 },
  streakRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  podiumStreak: { fontSize: 11 },
  divider: { height: StyleSheet.hairlineWidth, marginBottom: 6 },
  // List rows
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  listRank: { fontSize: 13, width: 26 },
  listAvatar: { width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  listInitial: { fontSize: 15 },
  listName: { fontSize: 14, marginBottom: 2 },
  listLevel: { fontSize: 12 },
  listRight: { alignItems: "flex-end", gap: 3 },
  listXP: { fontSize: 15, letterSpacing: -0.3 },
  listStreakNum: { fontSize: 11 },
  // Challenges
  challengeCard: { paddingVertical: 18, gap: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  challengeTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  challengeAccent: { width: 3, borderRadius: 2, minHeight: 40, marginTop: 2 },
  challengeTitle: { fontSize: 15 },
  challengeDesc: { fontSize: 13, lineHeight: 18 },
  xpBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  xpBadgeText: { fontSize: 13 },
  challengeProgress: { flexDirection: "row", alignItems: "center", gap: 12 },
  chTrack: { flex: 1, height: 3, borderRadius: 2, overflow: "hidden" },
  chFill: { height: "100%", borderRadius: 2 },
  chCount: { fontSize: 12 },
  // Share
  shareBtn: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, marginTop: 20, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth },
  shareIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  shareTitle: { fontSize: 14, marginBottom: 2 },
  shareSub: { fontSize: 12 },
});
