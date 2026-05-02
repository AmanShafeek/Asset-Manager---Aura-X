import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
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
  { id: "c1", title: "7-Day Streak",        desc: "Complete missions every day this week",   xp: 300, progress: 2, total: 7, color: "#FBBF24", icon: "flame"           as const },
  { id: "c2", title: "Conversation Starter", desc: "Start 5 conversations this week",         xp: 200, progress: 1, total: 5, color: "#9061F9", icon: "chatbubble-outline" as const },
  { id: "c3", title: "Filler-Free Speaker",  desc: "Zero filler words in 3 practice sessions", xp: 400, progress: 0, total: 3, color: "#34D399", icon: "mic-outline"      as const },
  { id: "c4", title: "Presence Master",      desc: "Score 75%+ on Camera AI twice",           xp: 350, progress: 1, total: 2, color: "#22D3EE", icon: "eye-outline"      as const },
];

const FEED = [
  { id: "f1", name: "Zara K.",    action: "completed", detail: "Hold Eye Contact",   xp: 50,  time: "2m ago",  color: "#FBBF24" },
  { id: "f2", name: "Marcus T.",  action: "scored",    detail: "82% on practice",    xp: 0,   time: "14m ago", color: "#9061F9" },
  { id: "f3", name: "Priya S.",   action: "hit a",     detail: "21-day streak 🔥",   xp: 0,   time: "1h ago",  color: "#F472B6" },
  { id: "f4", name: "Alex M.",    action: "completed", detail: "7-Day Challenge",    xp: 300, time: "3h ago",  color: "#34D399" },
];

const TIPS = [
  "Pause before answering — silence signals confidence",
  "Hold eye contact for 3 seconds, look away briefly",
  "Use people's names — instant rapport",
  "Speak 10% slower than feels natural for authority",
];

function ChallengeCard({ ch, index }: { ch: typeof CHALLENGES[0]; index: number }) {
  const colors = useColors();
  const anim = useRef(new Animated.Value(0)).current;
  const pct  = ch.progress / ch.total;

  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 360, delay: index * 75, useNativeDriver: true }).start();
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
      <LinearGradient
        colors={[ch.color + "08", "transparent"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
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
          <LinearGradient
            colors={[ch.color, ch.color + "70"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.chFill, { width: `${pct * 100}%` }]}
          />
        </View>
        <Text style={[styles.chProg, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>
          {ch.progress}/{ch.total}
        </Text>
      </View>
    </Animated.View>
  );
}

export default function SocialScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb  = Platform.OS === "web";
  const { user } = useApp();
  const topPad    = isWeb ? 60 : insets.top;
  const bottomPad = isWeb ? 34 : 0;
  const headerAnim = useRef(new Animated.Value(0)).current;
  const tipIndex   = useRef(Math.floor(Math.random() * TIPS.length)).current;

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
          <View style={{ flex: 1 }}>
            <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Community</Text>
            <Text style={[styles.pageSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Compete, grow, share
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            style={styles.shareBtn}
          >
            <LinearGradient
              colors={[colors.primary, colors.neonPink]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.shareGrad}
            >
              <Ionicons name="share-social-outline" size={15} color="#fff" />
              <Text style={[styles.shareTxt, { fontFamily: fonts.bold }]}>Share</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Tip banner */}
        <View style={[styles.tipBanner, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="bulb-outline" size={15} color={colors.neonYellow} />
          <Text style={[styles.tipText, { color: colors.foreground, fontFamily: fonts.semiBold }]}>
            {TIPS[tipIndex]}
          </Text>
        </View>

        {/* My rank */}
        <View style={[styles.rankCard, { backgroundColor: colors.card, borderColor: colors.primary + "28" }]}>
          <LinearGradient
            colors={[colors.primary + "0E", "transparent"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={[colors.primary, colors.neonPink]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.rankAvatarGrad}
          >
            <View style={[styles.rankAvatarInner, { backgroundColor: colors.card }]}>
              <Text style={[styles.rankInitial, { color: colors.primary, fontFamily: fonts.extraBold }]}>
                {user.name.charAt(0)}
              </Text>
            </View>
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={[styles.rankName, { color: colors.foreground, fontFamily: fonts.extraBold }]}>{user.name}</Text>
            <Text style={[styles.rankSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Lvl {user.level} · {user.xp} XP · {user.streak}d streak
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[styles.rankNum, { color: colors.primary, fontFamily: fonts.extraBold }]}>#7</Text>
            <Text style={[styles.rankWeek, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>this week</Text>
          </View>
        </View>

        {/* Challenges */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Weekly Challenges
            </Text>
            <View style={[styles.liveChip, { backgroundColor: colors.primary + "16" }]}>
              <View style={[styles.liveDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.liveText, { color: colors.primary, fontFamily: fonts.bold }]}>Active</Text>
            </View>
          </View>
          {CHALLENGES.map((ch, i) => <ChallengeCard key={ch.id} ch={ch} index={i} />)}
        </View>

        {/* Feed */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
            Activity Feed
          </Text>
          <View style={[styles.feedCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {FEED.map((item, i) => (
              <View
                key={item.id}
                style={[
                  styles.feedRow,
                  { borderBottomColor: colors.border, borderBottomWidth: i < FEED.length - 1 ? StyleSheet.hairlineWidth : 0 },
                ]}
              >
                <View style={[styles.feedAvatar, { backgroundColor: item.color + "16", borderColor: item.color + "30" }]}>
                  <Text style={[styles.feedInitial, { color: item.color, fontFamily: fonts.extraBold }]}>
                    {item.name.charAt(0)}
                  </Text>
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
  tipBanner: { flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 14, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, marginBottom: 16 },
  tipText: { flex: 1, fontSize: 13, lineHeight: 18 },
  rankCard: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, borderRadius: 18, borderWidth: 1, marginBottom: 28, overflow: "hidden" },
  rankAvatarGrad: { width: 50, height: 50, borderRadius: 25, alignItems: "center", justifyContent: "center" },
  rankAvatarInner: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  rankInitial: { fontSize: 18 },
  rankName: { fontSize: 14, marginBottom: 3 },
  rankSub: { fontSize: 12 },
  rankNum: { fontSize: 24, letterSpacing: -0.5 },
  rankWeek: { fontSize: 11 },
  section: { marginBottom: 28 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  sectionTitle: { fontSize: 20, letterSpacing: -0.4 },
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
  feedCard: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  feedRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13, paddingHorizontal: 16 },
  feedAvatar: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  feedInitial: { fontSize: 14 },
  feedLine: { fontSize: 13, lineHeight: 18, marginBottom: 3 },
  feedTime: { fontSize: 11 },
});
