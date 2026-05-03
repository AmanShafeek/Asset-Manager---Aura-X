import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fonts } from "@/constants/typography";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_W } = Dimensions.get("window");

interface Archetype {
  id: string;
  name: string;
  tagline: string;
  emoji: string;
  color: string;
  traits: string[];
}

const ARCHETYPES: Archetype[] = [
  { id: "magnetist",  name: "The Magnetist",  tagline: "Everyone remembers you", emoji: "⚡", color: "#9061F9", traits: ["Charismatic", "Memorable", "Bold"] },
  { id: "charmer",    name: "The Charmer",    tagline: "Warm & instantly liked",  emoji: "🌸", color: "#F472B6", traits: ["Warm", "Funny", "Effortless"] },
  { id: "authority",  name: "The Authority",  tagline: "People trust your words", emoji: "🎯", color: "#22D3EE", traits: ["Calm", "Sharp", "Commanding"] },
  { id: "connector",  name: "The Connector",  tagline: "Builds real relationships", emoji: "🤝", color: "#34D399", traits: ["Empathetic", "Genuine", "Loyal"] },
];

const GOALS = [
  { id: "interviews",  label: "Job interviews",   icon: "briefcase-outline"     as const, color: "#9061F9" },
  { id: "dates",       label: "First dates",       icon: "heart-outline"         as const, color: "#F472B6" },
  { id: "speaking",   label: "Public speaking",   icon: "megaphone-outline"     as const, color: "#FBBF24" },
  { id: "friends",    label: "Making friends",    icon: "people-outline"        as const, color: "#34D399" },
];

const ANXIETY_LABELS = ["Very calm", "A little nervous", "Moderate", "Pretty anxious", "Extremely anxious"];

const PLAN_MAP: Record<string, Record<string, string>> = {
  interviews: { magnetist: "Executive Presence Plan", charmer: "Likability Advantage Plan", authority: "Interview Domination Plan", connector: "Rapport-First Plan" },
  dates: { magnetist: "Magnetic Attraction Plan", charmer: "Charm & Chemistry Plan", authority: "Confident Dating Plan", connector: "Deep Connection Plan" },
  speaking: { magnetist: "Stage Presence Plan", charmer: "Engaging Speaker Plan", authority: "Authority Speaker Plan", connector: "Storytelling Mastery Plan" },
  friends: { magnetist: "Social Magnet Plan", charmer: "Instant Bond Plan", authority: "Respected Social Plan", connector: "Genuine Connection Plan" },
};

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 32 : insets.top + 16;
  const bottomPad = isWeb ? 32 : insets.bottom + 16;

  const [step, setStep] = useState(0);
  const [archetype, setArchetype] = useState<string>("magnetist");
  const [goal, setGoal] = useState<string>("speaking");
  const [anxiety, setAnxiety] = useState(2);

  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim  = useRef(new Animated.Value(1)).current;

  const goNext = () => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 0, duration: 160, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: -30, duration: 180, useNativeDriver: true }),
    ]).start(() => {
      setStep((s) => s + 1);
      slideAnim.setValue(30);
      Animated.parallel([
        Animated.timing(fadeAnim,  { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 240, useNativeDriver: true }),
      ]).start();
    });
  };

  const goBack = () => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 0, duration: 140, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 30, duration: 160, useNativeDriver: true }),
    ]).start(() => {
      setStep((s) => s - 1);
      slideAnim.setValue(-30);
      Animated.parallel([
        Animated.timing(fadeAnim,  { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    });
  };

  const finish = () => {
    const goalId = GOALS.find((g) => g.id === goal)?.id ?? goal;
    const plan = PLAN_MAP[goalId]?.[archetype] ?? "30-Day Charisma Plan";
    completeOnboarding({ name: ARCHETYPES.find((a) => a.id === archetype)?.name.split(" ")[1] ?? "Legend", goals: [goal], anxietyLevel: anxiety, archetype });
    router.replace("/");
  };

  const arc = ARCHETYPES.find((a) => a.id === archetype)!;
  const goalItem = GOALS.find((g) => g.id === goal)!;
  const planName = PLAN_MAP[goal]?.[archetype] ?? "30-Day Charisma Plan";

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      {/* Progress dots */}
      <View style={[styles.topBar, { paddingTop: topPad }]}>
        {step > 0 && (
          <TouchableOpacity onPress={goBack} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
        <View style={[styles.dotRow, step === 0 && { marginLeft: "auto", marginRight: "auto" }]}>
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i <= step ? colors.primary : colors.border,
                  width: i === step ? 22 : 7,
                },
              ]}
            />
          ))}
        </View>
      </View>

      <Animated.View
        style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
      >
        {/* ── Step 0: Archetype ── */}
        {step === 0 && (
          <View style={styles.stepWrap}>
            <Text style={[styles.stepQ, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Who do you want{"\n"}to become?
            </Text>
            <Text style={[styles.stepSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Pick the version of yourself you're chasing.
            </Text>
            <View style={styles.arcGrid}>
              {ARCHETYPES.map((a) => (
                <TouchableOpacity
                  key={a.id}
                  activeOpacity={0.82}
                  onPress={() => setArchetype(a.id)}
                  style={[
                    styles.arcCard,
                    {
                      backgroundColor: archetype === a.id ? a.color + "14" : colors.card,
                      borderColor: archetype === a.id ? a.color : colors.border,
                    },
                  ]}
                >
                  {archetype === a.id && (
                    <LinearGradient
                      colors={[a.color + "10", "transparent"]}
                      style={StyleSheet.absoluteFill}
                    />
                  )}
                  <Text style={styles.arcEmoji}>{a.emoji}</Text>
                  <Text style={[styles.arcName, { color: archetype === a.id ? a.color : colors.foreground, fontFamily: fonts.extraBold }]}>
                    {a.name}
                  </Text>
                  <Text style={[styles.arcTagline, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
                    {a.tagline}
                  </Text>
                  <View style={styles.traitRow}>
                    {a.traits.map((t) => (
                      <View key={t} style={[styles.traitChip, { backgroundColor: a.color + "16" }]}>
                        <Text style={[styles.traitText, { color: a.color, fontFamily: fonts.bold }]}>{t}</Text>
                      </View>
                    ))}
                  </View>
                  {archetype === a.id && (
                    <View style={[styles.checkBadge, { backgroundColor: a.color }]}>
                      <Ionicons name="checkmark" size={11} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* ── Step 1: Goal ── */}
        {step === 1 && (
          <View style={styles.stepWrap}>
            <Text style={[styles.stepQ, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              What's your{"\n"}main goal?
            </Text>
            <Text style={[styles.stepSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              We'll build missions and coaching around this.
            </Text>
            <View style={styles.goalList}>
              {GOALS.map((g) => (
                <TouchableOpacity
                  key={g.id}
                  activeOpacity={0.82}
                  onPress={() => setGoal(g.id)}
                  style={[
                    styles.goalCard,
                    {
                      backgroundColor: goal === g.id ? g.color + "10" : colors.card,
                      borderColor: goal === g.id ? g.color : colors.border,
                    },
                  ]}
                >
                  <View style={[styles.goalIcon, { backgroundColor: g.color + "18" }]}>
                    <Ionicons name={g.icon} size={22} color={g.color} />
                  </View>
                  <Text style={[styles.goalLabel, { color: colors.foreground, fontFamily: fonts.bold }]}>
                    {g.label}
                  </Text>
                  {goal === g.id && <Ionicons name="checkmark-circle" size={20} color={g.color} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* ── Step 2: Anxiety ── */}
        {step === 2 && (
          <View style={styles.stepWrap}>
            <Text style={[styles.stepQ, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              How nervous do you{"\n"}get socially?
            </Text>
            <Text style={[styles.stepSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              No judgment — this shapes the pace of your plan.
            </Text>
            <View style={styles.anxietyGrid}>
              {[1, 2, 3, 4, 5].map((n) => (
                <TouchableOpacity
                  key={n}
                  onPress={() => setAnxiety(n)}
                  style={[
                    styles.anxietyBtn,
                    {
                      backgroundColor: anxiety === n ? colors.primary + "18" : colors.card,
                      borderColor: anxiety === n ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.anxietyNum, { color: anxiety === n ? colors.primary : colors.mutedForeground, fontFamily: fonts.extraBold }]}>
                    {n}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={[styles.anxietyLabelCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.anxietyLabel, { color: colors.foreground, fontFamily: fonts.bold }]}>
                {ANXIETY_LABELS[anxiety - 1]}
              </Text>
              <Text style={[styles.anxietySub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
                {anxiety <= 2
                  ? "Great. We'll push you with bold challenges."
                  : anxiety === 3
                  ? "We'll balance comfort and growth."
                  : "We'll start gentle and build up systematically."}
              </Text>
            </View>
          </View>
        )}

        {/* ── Step 3: Plan Reveal ── */}
        {step === 3 && (
          <View style={styles.stepWrap}>
            <Text style={[styles.stepQ, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Your plan{"\n"}is ready ✨
            </Text>
            <View style={[styles.planReveal, { borderColor: arc.color + "30" }]}>
              <LinearGradient
                colors={[arc.color + "18", colors.neonPink + "08"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Text style={styles.planEmoji}>{arc.emoji}</Text>
              <Text style={[styles.planArchType, { color: arc.color, fontFamily: fonts.extraBold }]}>
                {arc.name} × {goalItem.label}
              </Text>
              <Text style={[styles.planName, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
                {planName}
              </Text>
              <View style={[styles.planDivider, { backgroundColor: colors.border }]} />
              <View style={styles.planDetails}>
                {[
                  { icon: "today-outline" as const,       text: "Daily AI-tailored missions" },
                  { icon: "mic-outline"   as const,       text: "Personalized speaking practice" },
                  { icon: "trending-up-outline" as const, text: "Progress tracked weekly" },
                ].map((d, i) => (
                  <View key={i} style={styles.planDetailRow}>
                    <Ionicons name={d.icon} size={15} color={arc.color} />
                    <Text style={[styles.planDetailText, { color: colors.foreground, fontFamily: fonts.semiBold }]}>{d.text}</Text>
                  </View>
                ))}
              </View>
            </View>
            <View style={[styles.anxietyLabelCard, { backgroundColor: colors.card, borderColor: colors.border, marginTop: 12 }]}>
              <Text style={[styles.anxietyLabel, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
                Anxiety level: <Text style={{ color: colors.foreground }}>{ANXIETY_LABELS[anxiety - 1]}</Text>
              </Text>
              <Text style={[styles.anxietySub, { color: colors.mutedForeground, fontFamily: fonts.regular, marginTop: 4 }]}>
                {anxiety >= 4 ? "We'll start calm. One small win at a time." : "Expect a challenge. You're ready for it."}
              </Text>
            </View>
          </View>
        )}
      </Animated.View>

      {/* CTA */}
      <View style={[styles.ctaArea, { paddingBottom: bottomPad }]}>
        {step < 3 ? (
          <TouchableOpacity onPress={goNext} style={[styles.ctaBtn, { overflow: "hidden" }]} activeOpacity={0.88}>
            <LinearGradient
              colors={[arc.color, colors.neonPink]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={[styles.ctaText, { fontFamily: fonts.extraBold }]}>Continue</Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={finish} style={[styles.ctaBtn, { overflow: "hidden" }]} activeOpacity={0.88}>
            <LinearGradient
              colors={[arc.color, colors.neonPink]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={[styles.ctaText, { fontFamily: fonts.extraBold }]}>Build my plan</Text>
            <Ionicons name="flash" size={16} color="#fff" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 22, paddingBottom: 12, gap: 14 },
  backBtn: { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
  dotRow: { flexDirection: "row", gap: 6, alignItems: "center" },
  dot: { height: 7, borderRadius: 4 },
  content: { flex: 1, paddingHorizontal: 22 },
  stepWrap: { flex: 1 },
  stepQ: { fontSize: 32, letterSpacing: -1, lineHeight: 38, marginBottom: 8 },
  stepSub: { fontSize: 14, lineHeight: 20, marginBottom: 26 },

  // Archetype
  arcGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  arcCard: { width: "48%", borderWidth: 1, borderRadius: 18, padding: 16, gap: 8, overflow: "hidden", position: "relative" },
  arcEmoji: { fontSize: 26, marginBottom: 2 },
  arcName: { fontSize: 14, lineHeight: 18 },
  arcTagline: { fontSize: 11, lineHeight: 15 },
  traitRow: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 4 },
  traitChip: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 7 },
  traitText: { fontSize: 10 },
  checkBadge: { position: "absolute", top: 10, right: 10, width: 20, height: 20, borderRadius: 10, alignItems: "center", justifyContent: "center" },

  // Goal
  goalList: { gap: 10 },
  goalCard: { flexDirection: "row", alignItems: "center", gap: 14, borderWidth: 1, borderRadius: 16, padding: 16 },
  goalIcon: { width: 44, height: 44, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  goalLabel: { flex: 1, fontSize: 15 },

  // Anxiety
  anxietyGrid: { flexDirection: "row", gap: 10, marginBottom: 20 },
  anxietyBtn: { flex: 1, height: 56, borderWidth: 1, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  anxietyNum: { fontSize: 22 },
  anxietyLabelCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, padding: 16, gap: 6 },
  anxietyLabel: { fontSize: 15 },
  anxietySub: { fontSize: 13, lineHeight: 18 },

  // Plan reveal
  planReveal: { borderWidth: 1, borderRadius: 22, padding: 22, gap: 8, overflow: "hidden" },
  planEmoji: { fontSize: 36, marginBottom: 4 },
  planArchType: { fontSize: 12, letterSpacing: 0.5 },
  planName: { fontSize: 22, letterSpacing: -0.5, lineHeight: 28 },
  planDivider: { height: StyleSheet.hairlineWidth, marginVertical: 8 },
  planDetails: { gap: 10 },
  planDetailRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  planDetailText: { fontSize: 14 },

  // CTA
  ctaArea: { paddingHorizontal: 22, paddingTop: 12 },
  ctaBtn: { height: 56, borderRadius: 18, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  ctaText: { color: "#fff", fontSize: 16 },
});
