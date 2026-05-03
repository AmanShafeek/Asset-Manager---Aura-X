import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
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
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CHALLENGES = [
  { id: "c1", title: "7-Day Streak",         desc: "Complete missions every day this week",    xp: 300, progress: 2, total: 7, color: "#FBBF24", icon: "flame"            as const },
  { id: "c2", title: "Conversation Starter",  desc: "Start 5 conversations this week",          xp: 200, progress: 1, total: 5, color: "#9061F9", icon: "chatbubble-outline" as const },
  { id: "c3", title: "Filler-Free Speaker",   desc: "Zero filler words in 3 practice sessions", xp: 400, progress: 0, total: 3, color: "#34D399", icon: "mic-outline"       as const },
  { id: "c4", title: "Presence Master",       desc: "Score 75%+ on Camera AI twice",            xp: 350, progress: 1, total: 2, color: "#22D3EE", icon: "eye-outline"       as const },
];

const LEADERBOARD = [
  { rank: 1, name: "Zara K.",   xp: 3840, streak: 14, archetype: "charmer",   color: "#F472B6", badge: "⚡" },
  { rank: 2, name: "Marcus T.", xp: 3420, streak: 21, archetype: "authority", color: "#22D3EE", badge: "🎯" },
  { rank: 3, name: "Priya S.",  xp: 2980, streak: 9,  archetype: "magnetist", color: "#9061F9", badge: "🔥" },
  { rank: 4, name: "Leo W.",    xp: 2650, streak: 6,  archetype: "connector", color: "#34D399", badge: "🤝" },
  { rank: 5, name: "Aria N.",   xp: 2410, streak: 11, archetype: "charmer",   color: "#F472B6", badge: "💫" },
  { rank: 6, name: "Jay K.",    xp: 2100, streak: 4,  archetype: "authority", color: "#22D3EE", badge: "🎯" },
  { rank: 7, name: "YOU",       xp: 0,    streak: 0,  archetype: "you",       color: "#9061F9", badge: "🚀", isMe: true },
];

const FEED = [
  { id: "f1", name: "Zara K.",   action: "completed", detail: "Hold Eye Contact",    xp: 50,  time: "2m ago",  color: "#F472B6" },
  { id: "f2", name: "Marcus T.", action: "scored",    detail: "82% on practice",     xp: 0,   time: "14m ago", color: "#22D3EE" },
  { id: "f3", name: "Priya S.",  action: "hit a",     detail: "21-day streak 🔥",    xp: 0,   time: "1h ago",  color: "#9061F9" },
  { id: "f4", name: "Alex M.",   action: "completed", detail: "7-Day Challenge",     xp: 300, time: "3h ago",  color: "#34D399" },
];

const TIPS = [
  "Pause before answering — silence signals confidence",
  "Hold eye contact for 3 seconds, look away briefly",
  "Use people's names — instant rapport",
  "Speak 10% slower than feels natural for authority",
];

const RANK_COLORS = ["#FFD700", "#C0C0C0", "#CD7F32"];

function ChallengeCard({ ch, index }: { ch: typeof CHALLENGES[0]; index: number }) {
  const colors = useColors();
  const anim   = useRef(new Animated.Value(0)).current;
  const pct    = ch.progress / ch.total;

  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 360, delay: index * 70, useNativeDriver: true }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.chCard,
        {
          backgroundColor: colors.card,
          borderColor: pct > 0 ? ch.color + "30" : colors.border,
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
        },
      ]}
    >
      <LinearGradient colors={[ch.color + "08", "transparent"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={styles.chTop}>
        <View style={[styles.chIcon, { backgroundColor: ch.color + "16" }]}>
          <Ionicons name={ch.icon} size={18} color={ch.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.chTitle, { color: colors.foreground, fontFamily: fonts.bold }]}>{ch.title}</Text>
          <Text style={[styles.chDesc, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>{ch.desc}</Text>
        </View>
        <View style={[styles.xpBadge, { backgroundColor: ch.color + "16" }]}>
          <Text style={[styles.xpNum, { color: ch.color, fontFamily: fonts.extraBold }]}>+{ch.xp}</Text>
          <Text style={[styles.xpXp, { color: ch.color, fontFamily: fonts.semiBold }]}>XP</Text>
        </View>
      </View>
      <View style={styles.chBottom}>
        <View style={[styles.chTrack, { backgroundColor: colors.secondary }]}>
          <LinearGradient colors={[ch.color, ch.color + "70"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.chFill, { width: `${pct * 100}%` }]} />
        </View>
        <Text style={[styles.chProg, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>
          {ch.progress}/{ch.total}
        </Text>
      </View>
    </Animated.View>
  );
}

function LeaderboardRow({ item, index, userXP, userStreak }: { item: typeof LEADERBOARD[0]; index: number; userXP: number; userStreak: number }) {
  const colors = useColors();
  const anim   = useRef(new Animated.Value(0)).current;
  const xpAnim = useRef(new Animated.Value(0)).current;

  const displayXP     = item.isMe ? userXP     : item.xp;
  const displayStreak = item.isMe ? userStreak  : item.streak;
  const isTop3        = item.rank <= 3;
  const rankColor     = isTop3 ? RANK_COLORS[item.rank - 1] : colors.mutedForeground;

  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 380, delay: index * 55, useNativeDriver: true }).start();
    Animated.timing(xpAnim, { toValue: 1, duration: 600, delay: 200 + index * 55, useNativeDriver: false }).start();
  }, []);

  const maxXP = 3840;
  const xpBarWidth = xpAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", `${Math.max((displayXP / maxXP) * 100, 4)}%`] });

  return (
    <Animated.View
      style={[
        styles.lbRow,
        {
          backgroundColor: item.isMe ? colors.primary + "0E" : "transparent",
          borderBottomColor: colors.border,
          opacity: anim,
          transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }],
        },
      ]}
    >
      {/* Rank */}
      <View style={styles.lbRankWrap}>
        {isTop3 ? (
          <LinearGradient
            colors={[rankColor + "30", rankColor + "10"]}
            style={[styles.lbRankBadge]}
          >
            <Text style={[styles.lbRankText, { color: rankColor, fontFamily: fonts.extraBold }]}>{item.rank}</Text>
          </LinearGradient>
        ) : (
          <Text style={[styles.lbRankNum, { color: item.isMe ? colors.primary : colors.mutedForeground, fontFamily: fonts.extraBold }]}>
            {item.rank}
          </Text>
        )}
      </View>

      {/* Avatar */}
      <View style={[styles.lbAvatar, { backgroundColor: item.color + "1C", borderColor: item.isMe ? item.color + "60" : item.color + "28", borderWidth: item.isMe ? 2 : 1 }]}>
        <Text style={[styles.lbAvatarText, { color: item.color, fontFamily: fonts.extraBold }]}>
          {item.isMe ? user_initial : item.name.charAt(0)}
        </Text>
      </View>

      {/* Info */}
      <View style={styles.lbInfo}>
        <View style={styles.lbNameRow}>
          <Text style={[styles.lbName, { color: item.isMe ? colors.foreground : colors.foreground, fontFamily: item.isMe ? fonts.extraBold : fonts.bold }]}>
            {item.isMe ? "You" : item.name}
          </Text>
          {item.isMe && (
            <View style={[styles.meChip, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "30" }]}>
              <Text style={[styles.meChipText, { color: colors.primary, fontFamily: fonts.extraBold }]}>YOU</Text>
            </View>
          )}
          <Text style={styles.lbBadge}>{item.badge}</Text>
        </View>
        <View style={styles.lbXpRow}>
          <View style={[styles.lbXpTrack, { backgroundColor: colors.secondary }]}>
            <Animated.View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: xpBarWidth, borderRadius: 3, overflow: "hidden" }}>
              <LinearGradient colors={[item.color, item.color + "80"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
            </Animated.View>
          </View>
          <Text style={[styles.lbXpNum, { color: item.isMe ? colors.primary : colors.mutedForeground, fontFamily: fonts.bold }]}>
            {displayXP.toLocaleString()} XP
          </Text>
        </View>
      </View>

      {/* Streak */}
      <View style={styles.lbStreak}>
        <Ionicons name="flame" size={13} color={displayStreak >= 7 ? "#FBBF24" : colors.mutedForeground} />
        <Text style={[styles.lbStreakNum, { color: displayStreak >= 7 ? "#FBBF24" : colors.mutedForeground, fontFamily: fonts.bold }]}>
          {displayStreak}
        </Text>
      </View>
    </Animated.View>
  );
}

// small hack to give the LeaderboardRow access to the user initial without prop drilling
let user_initial = "Y";

type LeaderboardPeriod = "week" | "month" | "all";

export default function SocialScreen() {
  const colors     = useColors();
  const insets     = useSafeAreaInsets();
  const isWeb      = Platform.OS === "web";
  const { user }   = useApp();
  const topPad     = isWeb ? 60 : insets.top;
  const bottomPad  = isWeb ? 34 : 0;

  const headerAnim = useRef(new Animated.Value(0)).current;
  const tipIndex   = useRef(Math.floor(Math.random() * TIPS.length)).current;
  const [period, setPeriod] = useState<LeaderboardPeriod>("week");

  user_initial = user.name.charAt(0);

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 280, useNativeDriver: true }).start();
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: bottomPad + 108 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: headerAnim,
              transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Community</Text>
            <Text style={[styles.pageSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>Compete. Grow. Rise.</Text>
          </View>
          <TouchableOpacity
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            style={styles.shareBtn}
          >
            <LinearGradient colors={[colors.primary, colors.neonPink]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.shareGrad}>
              <Ionicons name="share-social-outline" size={15} color="#fff" />
              <Text style={[styles.shareTxt, { fontFamily: fonts.bold }]}>Share</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Tip banner ── */}
        <View style={[styles.tipBanner, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="bulb-outline" size={15} color={colors.neonYellow} />
          <Text style={[styles.tipText, { color: colors.foreground, fontFamily: fonts.semiBold }]}>
            {TIPS[tipIndex]}
          </Text>
        </View>

        {/* ── Leaderboard ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Leaderboard</Text>
            <View style={[styles.periodToggle, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {(["week", "month", "all"] as LeaderboardPeriod[]).map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setPeriod(p); }}
                  style={[styles.periodBtn, period === p && { backgroundColor: colors.primary + "20" }]}
                >
                  <Text style={[styles.periodText, { color: period === p ? colors.primary : colors.mutedForeground, fontFamily: period === p ? fonts.extraBold : fonts.regular }]}>
                    {p === "week" ? "Week" : p === "month" ? "Month" : "All"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Top 3 podium */}
          <View style={[styles.podium, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <LinearGradient colors={[colors.primary + "06", "transparent"]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={StyleSheet.absoluteFill} />
            {/* Silver #2 */}
            <View style={[styles.podiumItem, { marginTop: 18 }]}>
              <View style={[styles.podiumCrown, { backgroundColor: RANK_COLORS[1] + "20" }]}>
                <Text style={styles.podiumEmoji}>🥈</Text>
              </View>
              <View style={[styles.podiumAvatar, { backgroundColor: "#22D3EE1C", borderColor: "#22D3EE50" }]}>
                <Text style={[styles.podiumInitial, { color: "#22D3EE", fontFamily: fonts.extraBold }]}>M</Text>
              </View>
              <Text style={[styles.podiumName, { color: colors.foreground, fontFamily: fonts.bold }]}>Marcus</Text>
              <Text style={[styles.podiumXP, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>3.4K</Text>
              <View style={[styles.podiumBar, { height: 52, backgroundColor: RANK_COLORS[1] + "30" }]} />
            </View>
            {/* Gold #1 */}
            <View style={styles.podiumItem}>
              <View style={[styles.podiumCrown, { backgroundColor: RANK_COLORS[0] + "22" }]}>
                <Text style={styles.podiumEmoji}>👑</Text>
              </View>
              <View style={[styles.podiumAvatar, { backgroundColor: "#F472B61C", borderColor: "#F472B660", borderWidth: 2, width: 52, height: 52, borderRadius: 26 }]}>
                <Text style={[styles.podiumInitial, { color: "#F472B6", fontFamily: fonts.extraBold, fontSize: 20 }]}>Z</Text>
              </View>
              <Text style={[styles.podiumName, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Zara</Text>
              <Text style={[styles.podiumXP, { color: RANK_COLORS[0], fontFamily: fonts.extraBold }]}>3.8K</Text>
              <View style={[styles.podiumBar, { height: 72, backgroundColor: RANK_COLORS[0] + "30" }]} />
            </View>
            {/* Bronze #3 */}
            <View style={[styles.podiumItem, { marginTop: 28 }]}>
              <View style={[styles.podiumCrown, { backgroundColor: RANK_COLORS[2] + "20" }]}>
                <Text style={styles.podiumEmoji}>🥉</Text>
              </View>
              <View style={[styles.podiumAvatar, { backgroundColor: "#9061F91C", borderColor: "#9061F950" }]}>
                <Text style={[styles.podiumInitial, { color: "#9061F9", fontFamily: fonts.extraBold }]}>P</Text>
              </View>
              <Text style={[styles.podiumName, { color: colors.foreground, fontFamily: fonts.bold }]}>Priya</Text>
              <Text style={[styles.podiumXP, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>3.0K</Text>
              <View style={[styles.podiumBar, { height: 36, backgroundColor: RANK_COLORS[2] + "30" }]} />
            </View>
          </View>

          {/* Full ranked list */}
          <View style={[styles.lbCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {LEADERBOARD.map((item, index) => (
              <View key={item.rank} style={[{ borderBottomWidth: index < LEADERBOARD.length - 1 ? StyleSheet.hairlineWidth : 0, borderBottomColor: colors.border }]}>
                <LeaderboardRow item={item} index={index} userXP={user.xp} userStreak={user.streak} />
              </View>
            ))}
          </View>
        </View>

        {/* ── Weekly Challenges ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Weekly Challenges</Text>
            <View style={[styles.liveChip, { backgroundColor: colors.primary + "16" }]}>
              <View style={[styles.liveDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.liveText, { color: colors.primary, fontFamily: fonts.bold }]}>Active</Text>
            </View>
          </View>
          {CHALLENGES.map((ch, i) => <ChallengeCard key={ch.id} ch={ch} index={i} />)}
        </View>

        {/* ── Activity Feed ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Activity Feed</Text>
          <View style={[styles.feedCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {FEED.map((item, i) => (
              <View
                key={item.id}
                style={[styles.feedRow, { borderBottomColor: colors.border, borderBottomWidth: i < FEED.length - 1 ? StyleSheet.hairlineWidth : 0 }]}
              >
                <View style={[styles.feedAvatar, { backgroundColor: item.color + "16", borderColor: item.color + "30" }]}>
                  <Text style={[styles.feedInitial, { color: item.color, fontFamily: fonts.extraBold }]}>{item.name.charAt(0)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.feedLine, { color: colors.foreground }]}>
                    <Text style={{ fontFamily: fonts.bold }}>{item.name} </Text>
                    <Text style={{ fontFamily: fonts.regular, color: colors.mutedForeground }}>{item.action} </Text>
                    <Text style={{ fontFamily: fonts.semiBold }}>{item.detail}</Text>
                    {item.xp > 0 && <Text style={{ fontFamily: fonts.bold, color: item.color }}> +{item.xp} XP</Text>}
                  </Text>
                  <Text style={[styles.feedTime, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>{item.time}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 22 },
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18 },
  pageTitle: { fontSize: 34, letterSpacing: -1, lineHeight: 38 },
  pageSub: { fontSize: 13, marginTop: 4 },
  shareBtn: { marginTop: 6 },
  shareGrad: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  shareTxt: { fontSize: 13, color: "#fff" },
  tipBanner: { flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 14, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, marginBottom: 28 },
  tipText: { flex: 1, fontSize: 13, lineHeight: 18 },

  // Leaderboard
  section: { marginBottom: 28 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  sectionTitle: { fontSize: 20, letterSpacing: -0.4 },
  periodToggle: { flexDirection: "row", borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 2, gap: 2 },
  periodBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  periodText: { fontSize: 12 },

  // Podium
  podium: { flexDirection: "row", alignItems: "flex-end", justifyContent: "center", gap: 8, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, paddingTop: 16, paddingHorizontal: 12, marginBottom: 10, overflow: "hidden" },
  podiumItem: { flex: 1, alignItems: "center", gap: 4 },
  podiumCrown: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  podiumEmoji: { fontSize: 14 },
  podiumAvatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  podiumInitial: { fontSize: 16 },
  podiumName: { fontSize: 12, letterSpacing: -0.2 },
  podiumXP: { fontSize: 11 },
  podiumBar: { width: "100%", borderTopLeftRadius: 4, borderTopRightRadius: 4, marginTop: 4 },

  // LB rows
  lbCard: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  lbRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  lbRankWrap: { width: 30, alignItems: "center" },
  lbRankBadge: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  lbRankText: { fontSize: 13 },
  lbRankNum: { fontSize: 14 },
  lbAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  lbAvatarText: { fontSize: 14 },
  lbInfo: { flex: 1, gap: 5 },
  lbNameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  lbName: { fontSize: 13 },
  lbBadge: { fontSize: 12 },
  meChip: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, borderWidth: StyleSheet.hairlineWidth },
  meChipText: { fontSize: 9 },
  lbXpRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  lbXpTrack: { flex: 1, height: 5, borderRadius: 3, overflow: "hidden" },
  lbXpNum: { fontSize: 11, minWidth: 52 },
  lbStreak: { flexDirection: "row", alignItems: "center", gap: 3 },
  lbStreakNum: { fontSize: 12 },

  // Challenges
  liveChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontSize: 12 },
  chCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 10, gap: 14, overflow: "hidden" },
  chTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  chIcon: { width: 40, height: 40, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  chTitle: { fontSize: 14, marginBottom: 3 },
  chDesc: { fontSize: 12, lineHeight: 16 },
  xpBadge: { alignItems: "center", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, minWidth: 48 },
  xpNum: { fontSize: 15 },
  xpXp: { fontSize: 10, marginTop: -2 },
  chBottom: { flexDirection: "row", alignItems: "center", gap: 10 },
  chTrack: { flex: 1, height: 5, borderRadius: 3, overflow: "hidden" },
  chFill: { height: "100%", borderRadius: 3 },
  chProg: { fontSize: 12 },

  // Feed
  feedCard: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  feedRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
  feedAvatar: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  feedInitial: { fontSize: 14 },
  feedLine: { fontSize: 13, lineHeight: 18, marginBottom: 3 },
  feedTime: { fontSize: 11 },
});
