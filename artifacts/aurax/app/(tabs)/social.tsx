import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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

import { fonts } from "@/constants/typography";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CHALLENGES = [
  {
    id: "c1",
    title: "7-Day Streak",
    desc: "Complete missions every day this week",
    xp: 300,
    progress: 2,
    total: 7,
    color: "#F59E0B",
    icon: "flame" as const,
  },
  {
    id: "c2",
    title: "Conversation Starter",
    desc: "Start 5 conversations this week",
    xp: 200,
    progress: 1,
    total: 5,
    color: "#7C3AED",
    icon: "chatbubble-outline" as const,
  },
  {
    id: "c3",
    title: "Filler-Free Speaker",
    desc: "Zero filler words in 3 practice sessions",
    xp: 400,
    progress: 0,
    total: 3,
    color: "#22C55E",
    icon: "mic-outline" as const,
  },
  {
    id: "c4",
    title: "Presence Master",
    desc: "Score 75%+ on Camera AI twice",
    xp: 350,
    progress: 1,
    total: 2,
    color: "#06B6D4",
    icon: "eye-outline" as const,
  },
];

const FEED = [
  { id: "f1", name: "Zara K.", action: "completed", detail: "Hold Eye Contact", xp: 50, time: "2m ago", color: "#F59E0B" },
  { id: "f2", name: "Marcus T.", action: "scored", detail: "82% on practice session", xp: 0, time: "14m ago", color: "#9CA3AF" },
  { id: "f3", name: "Priya S.", action: "hit a", detail: "21-day streak", xp: 0, time: "1h ago", color: "#EC4899" },
  { id: "f4", name: "Alex M.", action: "completed", detail: "7-Day Challenge", xp: 300, time: "3h ago", color: "#7C3AED" },
];

const TIPS = [
  "Speak 10% slower than feels natural — it reads as authority",
  "Hold eye contact for 3 seconds, then look away briefly",
  "Use people's names — it's instant rapport",
  "Pause before answering — silence signals confidence",
];

function ChallengeCard({ ch, index }: { ch: typeof CHALLENGES[0]; index: number }) {
  const colors = useColors();
  const anim = useRef(new Animated.Value(0)).current;
  const pct = ch.progress / ch.total;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 380,
      delay: index * 80,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.challengeCard,
        {
          backgroundColor: colors.card,
          borderColor: pct > 0 ? ch.color + "28" : colors.border,
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
        },
      ]}
    >
      <View style={styles.cardTop}>
        <View style={[styles.cardIcon, { backgroundColor: ch.color + "14" }]}>
          <Ionicons name={ch.icon} size={18} color={ch.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.cardTitle, { color: colors.foreground, fontFamily: fonts.bold }]}>
            {ch.title}
          </Text>
          <Text style={[styles.cardDesc, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
            {ch.desc}
          </Text>
        </View>
        <View style={[styles.xpBadge, { backgroundColor: ch.color + "14" }]}>
          <Text style={[styles.xpText, { color: ch.color, fontFamily: fonts.extraBold }]}>+{ch.xp}</Text>
          <Text style={[styles.xpXp, { color: ch.color, fontFamily: fonts.semiBold }]}>XP</Text>
        </View>
      </View>

      <View style={styles.cardBottom}>
        <View style={[styles.track, { backgroundColor: colors.secondary }]}>
          <View
            style={[
              styles.fill,
              { width: `${pct * 100}%`, backgroundColor: ch.color },
            ]}
          />
        </View>
        <Text style={[styles.prog, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>
          {ch.progress}/{ch.total}
        </Text>
      </View>
    </Animated.View>
  );
}

function FeedRow({ item, index }: { item: typeof FEED[0]; index: number }) {
  const colors = useColors();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 340,
      delay: 200 + index * 60,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.feedRow,
        {
          borderBottomColor: colors.border,
          opacity: anim,
          transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        },
      ]}
    >
      <View style={[styles.feedAvatar, { backgroundColor: item.color + "18", borderColor: item.color + "30" }]}>
        <Text style={[styles.feedInitial, { color: item.color, fontFamily: fonts.extraBold }]}>
          {item.name.charAt(0)}
        </Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.feedText, { color: colors.foreground }]}>
          <Text style={{ fontFamily: fonts.bold }}>{item.name} </Text>
          <Text style={[styles.feedAction, { fontFamily: fonts.regular, color: colors.mutedForeground }]}>
            {item.action}{" "}
          </Text>
          <Text style={{ fontFamily: fonts.semiBold }}>{item.detail}</Text>
          {item.xp > 0 && (
            <Text style={[{ fontFamily: fonts.bold, color: item.color }]}> +{item.xp} XP</Text>
          )}
        </Text>
        <Text style={[styles.feedTime, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
          {item.time}
        </Text>
      </View>
    </Animated.View>
  );
}

export default function SocialScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { user } = useApp();
  const topPad = isWeb ? 60 : insets.top;
  const bottomPad = isWeb ? 34 : 0;
  const headerAnim = useRef(new Animated.Value(0)).current;
  const tipIndex = Math.floor(Math.random() * TIPS.length);

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 20, paddingBottom: bottomPad + 110 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: headerAnim,
              transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
            },
          ]}
        >
          <View>
            <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Community
            </Text>
            <Text style={[styles.pageSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Compete, grow, and share your journey
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            style={[styles.sharePill, { borderColor: colors.primary + "40", backgroundColor: colors.primary + "0E" }]}
          >
            <Ionicons name="share-social-outline" size={15} color={colors.primary} />
            <Text style={[styles.sharePillText, { color: colors.primary, fontFamily: fonts.bold }]}>Share</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Daily tip */}
        <View style={[styles.tipBanner, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="bulb-outline" size={16} color={colors.neonYellow} />
          <Text style={[styles.tipText, { color: colors.foreground, fontFamily: fonts.semiBold }]}>
            {TIPS[tipIndex]}
          </Text>
        </View>

        {/* Weekly Challenges */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Weekly Challenges
            </Text>
            <View style={[styles.liveChip, { backgroundColor: colors.primary + "14" }]}>
              <View style={[styles.liveDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.liveText, { color: colors.primary, fontFamily: fonts.bold }]}>Active</Text>
            </View>
          </View>
          {CHALLENGES.map((ch, i) => (
            <ChallengeCard key={ch.id} ch={ch} index={i} />
          ))}
        </View>

        {/* Community Feed */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
            Activity Feed
          </Text>
          <View style={[styles.feedCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
            {FEED.map((item, i) => (
              <FeedRow key={item.id} item={item} index={i} />
            ))}
          </View>
        </View>

        {/* My rank card */}
        <View style={[styles.rankCard, { borderColor: colors.primary + "25", backgroundColor: colors.primary + "08" }]}>
          <View style={[styles.rankAvatar, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "40" }]}>
            <Text style={[styles.rankInitial, { color: colors.primary, fontFamily: fonts.extraBold }]}>
              {user.name.charAt(0)}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.rankName, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              {user.name}
            </Text>
            <Text style={[styles.rankSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Level {user.level} · {user.xp} XP · {user.streak} day streak
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[styles.rankNum, { color: colors.primary, fontFamily: fonts.extraBold }]}>#7</Text>
            <Text style={[styles.rankLabel, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
              this week
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 24 },
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 },
  pageTitle: { fontSize: 32, letterSpacing: -1, lineHeight: 36 },
  pageSub: { fontSize: 13, marginTop: 4 },
  sharePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: 4,
  },
  sharePillText: { fontSize: 13 },
  tipBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 28,
  },
  tipText: { flex: 1, fontSize: 13, lineHeight: 18 },
  section: { marginBottom: 32 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  sectionTitle: { fontSize: 19, letterSpacing: -0.3 },
  liveChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontSize: 12 },
  challengeCard: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    marginBottom: 10,
    gap: 14,
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  cardIcon: { width: 40, height: 40, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  cardTitle: { fontSize: 14, marginBottom: 3 },
  cardDesc: { fontSize: 12, lineHeight: 16 },
  xpBadge: { alignItems: "center", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, minWidth: 46 },
  xpText: { fontSize: 15 },
  xpXp: { fontSize: 10, marginTop: -2 },
  cardBottom: { flexDirection: "row", alignItems: "center", gap: 10 },
  track: { flex: 1, height: 3, borderRadius: 2, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 2 },
  prog: { fontSize: 12 },
  feedCard: { borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  feedRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  feedAvatar: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  feedInitial: { fontSize: 14 },
  feedText: { fontSize: 13, lineHeight: 18, marginBottom: 3 },
  feedAction: { fontSize: 13 },
  feedTime: { fontSize: 11 },
  rankCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  rankAvatar: { width: 46, height: 46, borderRadius: 23, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  rankInitial: { fontSize: 18 },
  rankName: { fontSize: 14, marginBottom: 3 },
  rankSub: { fontSize: 12 },
  rankNum: { fontSize: 22, letterSpacing: -0.5 },
  rankLabel: { fontSize: 11 },
});
