import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useRef, useState } from "react";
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

const FREE_FEATURES = [
  { label: "3 practice sessions/day",  pro: false },
  { label: "Basic charisma score",     pro: false },
  { label: "5 daily missions",         pro: false },
  { label: "Reset Mode (breathing)",   pro: false },
];

const PRO_FEATURES = [
  { icon: "mic"                  as const, label: "Unlimited practice sessions",         color: "#9061F9" },
  { icon: "analytics"            as const, label: "Full 6-axis Charisma DNA",             color: "#F472B6" },
  { icon: "calendar"             as const, label: "30/60/90-day personalised plans",      color: "#22D3EE" },
  { icon: "hardware-chip"        as const, label: "Advanced AI speech coaching",          color: "#34D399" },
  { icon: "shield-checkmark"     as const, label: "Streak protection & backup",          color: "#FBBF24" },
  { icon: "trophy"               as const, label: "Exclusive challenges & leaderboards",  color: "#9061F9" },
];

const TESTIMONIALS = [
  { name: "Jordan K.",   age: 22, text: "Got my dream internship 3 weeks after starting. My presence completely changed.", stars: 5 },
  { name: "Priya S.",    age: 19, text: "I used to freeze up at parties. Now I'm the one people remember.", stars: 5 },
  { name: "Marcus T.",   age: 21, text: "The vocal practice alone is worth it. I sound 10x more confident on calls.", stars: 5 },
];

export default function PaywallScreen() {
  const colors  = useColors();
  const insets  = useSafeAreaInsets();
  const router  = useRouter();
  const isWeb   = Platform.OS === "web";
  const { user, togglePro } = useApp();
  const topPad  = isWeb ? 32 : insets.top + 8;
  const bottomPad = isWeb ? 32 : insets.bottom + 16;

  const [annual, setAnnual] = useState(true);
  const toggleAnim = useRef(new Animated.Value(annual ? 1 : 0)).current;

  const switchPlan = (isAnnual: boolean) => {
    setAnnual(isAnnual);
    Animated.spring(toggleAnim, { toValue: isAnnual ? 1 : 0, useNativeDriver: false, speed: 24, bounciness: 6 }).start();
  };

  const monthly = 9.99;
  const annualPerMonth = 4.99;
  const annualTotal    = 59.99;
  const savings        = Math.round(((monthly - annualPerMonth) / monthly) * 100);

  const displayPrice = annual ? annualPerMonth : monthly;
  const displaySub   = annual ? `$${annualTotal}/year` : "billed monthly";

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      {/* Close button */}
      <View style={[styles.topBar, { paddingTop: topPad }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color={colors.mutedForeground} />
        </TouchableOpacity>
        {user.pro && (
          <View style={[styles.proBadge, { backgroundColor: colors.neonYellow + "18", borderColor: colors.neonYellow + "30" }]}>
            <Ionicons name="star" size={11} color={colors.neonYellow} />
            <Text style={[styles.proText, { color: colors.neonYellow, fontFamily: fonts.extraBold }]}>Pro Active</Text>
          </View>
        )}
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ── */}
        <View style={styles.heroSection}>
          <View style={[styles.heroGlow, { backgroundColor: colors.primary + "18" }]} />
          <LinearGradient
            colors={[colors.primary, colors.neonPink]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroIcon}
          >
            <Ionicons name="flash" size={26} color="#fff" />
          </LinearGradient>
          <Text style={[styles.heroTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
            Unlock your full{"\n"}charisma.
          </Text>
          <Text style={[styles.heroSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
            Join 50,000+ people upgrading their confidence, presence, and social power.
          </Text>
        </View>

        {/* ── Billing toggle ── */}
        <View style={[styles.toggleWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity onPress={() => switchPlan(false)} style={[styles.toggleBtn, !annual && { backgroundColor: colors.secondary, borderRadius: 12 }]}>
            <Text style={[styles.toggleText, { color: !annual ? colors.foreground : colors.mutedForeground, fontFamily: !annual ? fonts.extraBold : fonts.semiBold }]}>
              Monthly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => switchPlan(true)} style={[styles.toggleBtn, annual && { backgroundColor: colors.secondary, borderRadius: 12 }]}>
            <Text style={[styles.toggleText, { color: annual ? colors.foreground : colors.mutedForeground, fontFamily: annual ? fonts.extraBold : fonts.semiBold }]}>
              Annual
            </Text>
            <View style={[styles.savingsChip, { backgroundColor: colors.neonGreen + "20", borderColor: colors.neonGreen + "30" }]}>
              <Text style={[styles.savingsText, { color: colors.neonGreen, fontFamily: fonts.extraBold }]}>SAVE {savings}%</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── Price ── */}
        <View style={[styles.priceCard, { backgroundColor: colors.card, borderColor: colors.primary + "30" }]}>
          <LinearGradient colors={[colors.primary + "10", "transparent"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <View style={styles.priceRow}>
            <Text style={[styles.priceDollar, { color: colors.primary, fontFamily: fonts.extraBold }]}>$</Text>
            <Text style={[styles.priceNum, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              {displayPrice.toFixed(2).split(".")[0]}
            </Text>
            <View style={styles.priceCents}>
              <Text style={[styles.priceCentNum, { color: colors.primary, fontFamily: fonts.extraBold }]}>
                .{displayPrice.toFixed(2).split(".")[1]}
              </Text>
              <Text style={[styles.pricePer, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>/mo</Text>
            </View>
          </View>
          <Text style={[styles.priceSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>{displaySub}</Text>
          {annual && (
            <View style={[styles.guaranteeRow]}>
              <Ionicons name="shield-checkmark-outline" size={13} color={colors.neonGreen} />
              <Text style={[styles.guaranteeText, { color: colors.neonGreen, fontFamily: fonts.semiBold }]}>
                14-day money-back guarantee
              </Text>
            </View>
          )}
        </View>

        {/* ── Pro Features ── */}
        <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Everything in Pro</Text>
        <View style={[styles.featuresCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {PRO_FEATURES.map((f, i) => (
            <View key={f.label} style={[styles.featureRow, { borderBottomColor: colors.border, borderBottomWidth: i < PRO_FEATURES.length - 1 ? StyleSheet.hairlineWidth : 0 }]}>
              <View style={[styles.featureIcon, { backgroundColor: f.color + "16" }]}>
                <Ionicons name={f.icon} size={16} color={f.color} />
              </View>
              <Text style={[styles.featureText, { color: colors.foreground, fontFamily: fonts.semiBold }]}>{f.label}</Text>
              <Ionicons name="checkmark-circle" size={17} color={colors.neonGreen} />
            </View>
          ))}
        </View>

        {/* ── Testimonials ── */}
        <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Real results</Text>
        {TESTIMONIALS.map((t) => (
          <View key={t.name} style={[styles.testimonialCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.testimonialHeader}>
              <View style={[styles.testimonialAvatar, { backgroundColor: colors.primary + "18" }]}>
                <Text style={[styles.testimonialInitial, { color: colors.primary, fontFamily: fonts.extraBold }]}>
                  {t.name.charAt(0)}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.testimonialName, { color: colors.foreground, fontFamily: fonts.bold }]}>{t.name}</Text>
                <Text style={[styles.testimonialAge, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>Age {t.age}</Text>
              </View>
              <View style={styles.starsRow}>
                {Array.from({ length: t.stars }).map((_, i) => (
                  <Ionicons key={i} name="star" size={11} color={colors.neonYellow} />
                ))}
              </View>
            </View>
            <Text style={[styles.testimonialText, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
              "{t.text}"
            </Text>
          </View>
        ))}

        {/* ── Social proof ── */}
        <View style={[styles.socialProof, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <LinearGradient colors={[colors.primary + "08", colors.neonPink + "06"]} style={StyleSheet.absoluteFill} />
          {[
            { num: "50K+",  label: "Active users" },
            { num: "4.9★",  label: "App rating" },
            { num: "89%",   label: "Hit their goal" },
          ].map((s, i) => (
            <View key={i} style={[styles.proofItem, i < 2 && { borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: colors.border }]}>
              <Text style={[styles.proofNum, { color: colors.foreground, fontFamily: fonts.extraBold }]}>{s.num}</Text>
              <Text style={[styles.proofLabel, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── CTA ── */}
        <TouchableOpacity
          onPress={() => { togglePro(); router.back(); }}
          style={[styles.ctaBtn, { overflow: "hidden" }]}
          activeOpacity={0.88}
        >
          <LinearGradient
            colors={[colors.primary, colors.neonPink]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
          <Ionicons name="flash" size={17} color="#fff" />
          <Text style={[styles.ctaText, { fontFamily: fonts.extraBold }]}>
            {user.pro ? "Manage subscription" : `Start ${annual ? "annual" : "monthly"} Pro`}
          </Text>
        </TouchableOpacity>

        <Text style={[styles.legalText, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
          Cancel anytime. No hidden fees. Your data stays private.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 4 },
  closeBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  proBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  proText: { fontSize: 11 },
  scroll: { paddingHorizontal: 22, gap: 16 },
  heroSection: { alignItems: "center", gap: 12, paddingVertical: 8, position: "relative" },
  heroGlow: { position: "absolute", width: 200, height: 200, borderRadius: 100, top: -20 },
  heroIcon: { width: 62, height: 62, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  heroTitle: { fontSize: 32, letterSpacing: -1, lineHeight: 38, textAlign: "center" },
  heroSub: { fontSize: 14, textAlign: "center", lineHeight: 20, paddingHorizontal: 12 },
  toggleWrap: { flexDirection: "row", borderRadius: 14, borderWidth: 1, padding: 4, gap: 4 },
  toggleBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 10, gap: 6 },
  toggleText: { fontSize: 14 },
  savingsChip: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, borderWidth: StyleSheet.hairlineWidth },
  savingsText: { fontSize: 9.5 },
  priceCard: { padding: 20, borderRadius: 20, borderWidth: 1, alignItems: "center", overflow: "hidden", gap: 4 },
  priceRow: { flexDirection: "row", alignItems: "flex-start" },
  priceDollar: { fontSize: 22, marginTop: 10 },
  priceNum: { fontSize: 60, letterSpacing: -3, lineHeight: 68 },
  priceCents: { marginTop: 12 },
  priceCentNum: { fontSize: 22 },
  pricePer: { fontSize: 13 },
  priceSub: { fontSize: 13 },
  guaranteeRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 },
  guaranteeText: { fontSize: 12 },
  sectionTitle: { fontSize: 18, letterSpacing: -0.3, marginBottom: -6 },
  featuresCard: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  featureIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  featureText: { flex: 1, fontSize: 13.5 },
  testimonialCard: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 10 },
  testimonialHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  testimonialAvatar: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  testimonialInitial: { fontSize: 15 },
  testimonialName: { fontSize: 13 },
  testimonialAge: { fontSize: 11 },
  starsRow: { flexDirection: "row", gap: 2 },
  testimonialText: { fontSize: 13, lineHeight: 19 },
  socialProof: { flexDirection: "row", borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  proofItem: { flex: 1, alignItems: "center", paddingVertical: 16, gap: 4 },
  proofNum: { fontSize: 20, letterSpacing: -0.5 },
  proofLabel: { fontSize: 11 },
  ctaBtn: { height: 58, borderRadius: 18, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  ctaText: { color: "#fff", fontSize: 16 },
  legalText: { fontSize: 11, textAlign: "center", lineHeight: 16, paddingHorizontal: 20, marginTop: -4, marginBottom: 8 },
});
