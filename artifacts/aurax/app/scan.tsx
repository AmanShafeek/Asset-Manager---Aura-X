import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RadarChart } from "@/components/RadarChart";
import { ScoreRing } from "@/components/ScoreRing";
import { fonts } from "@/constants/typography";
import { PersonalityScore, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type ScanState = "input" | "scanning" | "results";

const MOCK: PersonalityScore[] = [
  { confidence: 65, expressiveness: 40, presence: 55, communication: 72 },
  { confidence: 78, expressiveness: 61, presence: 70, communication: 83 },
  { confidence: 45, expressiveness: 82, presence: 60, communication: 55 },
  { confidence: 88, expressiveness: 75, presence: 91, communication: 79 },
];

const STEPS = [
  "Reading your writing...",
  "Detecting confidence markers...",
  "Analyzing communication style...",
  "Measuring emotional expression...",
  "Building your profile...",
];

const SUGGESTIONS: Record<string, string[]> = {
  low_confidence:     ["You hesitate under pressure — power pose before hard moments", "Replace filler words with silence — it reads as confidence"],
  high_confidence:    ["Your confidence reads clearly — lead from that place", "Channel assertiveness into active listening for more impact"],
  low_expressiveness: ["You tend to understate — add 10% more emotion to your delivery", "Vocal variety makes you 3× more memorable"],
  high_expressiveness:["Your expressiveness is magnetic — deploy it intentionally", "Balance energy with stillness for maximum presence"],
};

const AXIS_LABELS = ["Confidence", "Clarity", "Warmth", "Authority", "Expressive", "Listening"];

function deriveRadarValues(r: PersonalityScore): number[] {
  return [
    Math.min(r.confidence, 100),
    Math.min(Math.round(r.communication * 0.92 + 4), 100),
    Math.min(Math.round(r.expressiveness * 0.85 + 8), 100),
    Math.min(Math.round(r.presence * 0.88 + 6), 100),
    Math.min(r.expressiveness, 100),
    Math.min(Math.round((r.confidence + r.communication) / 2 * 0.78 + 12), 100),
  ];
}

export default function ScanScreen() {
  const colors    = useColors();
  const insets    = useSafeAreaInsets();
  const isWeb     = Platform.OS === "web";
  const router    = useRouter();
  const { updatePersonality } = useApp();
  const topPad    = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const [state,    setState]   = useState<ScanState>("input");
  const [journal,  setJournal] = useState("");
  const [stepIdx,  setStepIdx] = useState(0);
  const [results,  setResults] = useState<PersonalityScore | null>(null);
  const resultsAnim = useRef(new Animated.Value(0)).current;
  const dotAnim     = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (state !== "scanning") return;
    let idx = 0;
    setStepIdx(0);

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, { toValue: 1,   duration: 480, useNativeDriver: true }),
        Animated.timing(dotAnim, { toValue: 0.3, duration: 480, useNativeDriver: true }),
      ])
    );
    loop.start();

    const interval = setInterval(() => {
      idx++;
      if (idx < STEPS.length) {
        setStepIdx(idx);
      } else {
        clearInterval(interval);
        loop.stop();
        const r = MOCK[Math.floor(Math.random() * MOCK.length)];
        updatePersonality(r);
        setResults(r);
        setState("results");
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Animated.spring(resultsAnim, { toValue: 1, useNativeDriver: true, damping: 14, stiffness: 100 }).start();
      }
    }, 700);

    return () => { clearInterval(interval); loop.stop(); };
  }, [state]);

  const start = () => {
    if (journal.trim().length < 10) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setState("scanning");
  };

  const charism = results
    ? Math.round((results.confidence + results.expressiveness + results.presence + results.communication) / 4)
    : 0;

  const getSuggestions = (r: PersonalityScore) => {
    const tips: string[] = [];
    tips.push(...(r.confidence    < 60 ? SUGGESTIONS.low_confidence     : SUGGESTIONS.high_confidence));
    tips.push(...(r.expressiveness < 60 ? SUGGESTIONS.low_expressiveness : SUGGESTIONS.high_expressiveness));
    return tips.slice(0, 3);
  };

  const scoreColor = charism >= 75 ? colors.neonGreen : charism >= 55 ? colors.primary : colors.neonPink;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="close" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: fonts.bold }]}>AI Scan</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Input ── */}
        {state === "input" && (
          <>
            <Text style={[styles.inputTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              What's on{"\n"}your mind?
            </Text>
            <Text style={[styles.inputSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Write freely about a recent social situation. The AI reads your patterns.
            </Text>
            <TextInput
              value={journal}
              onChangeText={setJournal}
              placeholder="I was in a situation where I had to speak up..."
              placeholderTextColor={colors.mutedForeground + "70"}
              multiline
              style={[
                styles.textarea,
                {
                  color: colors.foreground,
                  backgroundColor: colors.card,
                  borderColor: journal.length > 10 ? colors.primary + "50" : colors.border,
                  fontFamily: fonts.regular,
                },
              ]}
            />
            <View style={styles.inputFooter}>
              <Text style={[styles.charCount, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
                {journal.length} chars · min 10
              </Text>
              <View style={styles.tipRow}>
                <Ionicons name="information-circle-outline" size={13} color={colors.mutedForeground} />
                <Text style={[styles.tipText, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
                  More detail = more accurate results
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={start}
              disabled={journal.trim().length < 10}
              style={[styles.scanBtn, { overflow: "hidden", opacity: journal.trim().length < 10 ? 0.4 : 1 }]}
            >
              <LinearGradient colors={[colors.primary, colors.neonPink]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
              <Ionicons name="scan-outline" size={17} color="#fff" />
              <Text style={[styles.scanBtnText, { fontFamily: fonts.extraBold }]}>Scan my charisma</Text>
            </TouchableOpacity>
          </>
        )}

        {/* ── Scanning ── */}
        {state === "scanning" && (
          <View style={styles.scanningView}>
            <Animated.View style={[styles.scanIconWrap, { opacity: dotAnim }]}>
              <LinearGradient colors={[colors.primary + "30", colors.neonPink + "20"]} style={StyleSheet.absoluteFill} />
              <Ionicons name="hardware-chip-outline" size={40} color={colors.primary} />
            </Animated.View>
            <Text style={[styles.scanningTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Analyzing</Text>
            <Text style={[styles.scanningSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Building your 6-axis charisma profile...
            </Text>
            <View style={styles.stepsList}>
              {STEPS.map((step, i) => (
                <View key={i} style={styles.stepRow}>
                  {i < stepIdx ? (
                    <Ionicons name="checkmark-circle" size={16} color={colors.neonGreen} />
                  ) : i === stepIdx ? (
                    <Animated.View style={[styles.activeDot, { backgroundColor: colors.primary, opacity: dotAnim }]} />
                  ) : (
                    <View style={[styles.inactiveDot, { backgroundColor: colors.border }]} />
                  )}
                  <Text style={[styles.stepText, { color: i <= stepIdx ? colors.foreground : colors.mutedForeground, fontFamily: i === stepIdx ? fonts.bold : fonts.regular }]}>
                    {step}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ── Results ── */}
        {state === "results" && results && (
          <Animated.View style={{ opacity: resultsAnim, transform: [{ scale: resultsAnim.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }}>
            {/* Score ring */}
            <View style={styles.ringCenter}>
              <ScoreRing
                score={charism}
                size={188}
                strokeWidth={9}
                label="CHARISMA"
                sublabel={charism >= 75 ? "Strong presence" : charism >= 55 ? "Growing confidence" : "Room to level up"}
                color={scoreColor}
              />
            </View>

            {/* Grade badge */}
            <View style={[styles.gradeBadge, { backgroundColor: scoreColor + "14", borderColor: scoreColor + "30" }]}>
              <View style={[styles.gradeDot, { backgroundColor: scoreColor }]} />
              <Text style={[styles.gradeText, { color: scoreColor, fontFamily: fonts.extraBold }]}>
                {charism >= 80 ? "Elite Tier" : charism >= 65 ? "Strong Presence" : charism >= 50 ? "Rising Fast" : "Just Getting Started"}
              </Text>
            </View>

            {/* 6-axis Radar */}
            <View style={[styles.radarCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <LinearGradient colors={[colors.primary + "08", "transparent"]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={StyleSheet.absoluteFill} />
              <Text style={[styles.radarTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
                Charisma DNA
              </Text>
              <Text style={[styles.radarSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
                Your 6-axis personality breakdown
              </Text>
              <View style={styles.radarWrap}>
                <RadarChart
                  values={deriveRadarValues(results)}
                  labels={AXIS_LABELS}
                  size={260}
                  color={colors.primary}
                />
              </View>
            </View>

            {/* Axis quick stats */}
            <View style={[styles.axisGrid, { borderColor: colors.border }]}>
              {AXIS_LABELS.map((lbl, i) => {
                const v = deriveRadarValues(results)[i];
                const color = v >= 75 ? colors.neonGreen : v >= 55 ? colors.primary : colors.neonPink;
                return (
                  <View key={lbl} style={[styles.axisCell, { borderColor: colors.border }, i % 3 !== 2 && { borderRightWidth: StyleSheet.hairlineWidth }, i < 3 && { borderBottomWidth: StyleSheet.hairlineWidth }]}>
                    <Text style={[styles.axisVal, { color, fontFamily: fonts.extraBold }]}>{v}</Text>
                    <Text style={[styles.axisLabel, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>{lbl.toUpperCase()}</Text>
                  </View>
                );
              })}
            </View>

            {/* Insights */}
            <Text style={[styles.insightsTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Coaching Insights</Text>
            {getSuggestions(results).map((s, i) => (
              <View key={i} style={[styles.insightRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.insightDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.insightText, { color: colors.foreground, fontFamily: fonts.semiBold }]}>{s}</Text>
              </View>
            ))}

            <TouchableOpacity
              onPress={() => router.back()}
              style={[styles.doneBtn, { overflow: "hidden" }]}
            >
              <LinearGradient colors={[colors.primary, colors.neonPink]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
              <Ionicons name="checkmark" size={17} color="#fff" />
              <Text style={[styles.doneBtnText, { fontFamily: fonts.extraBold }]}>Save & continue</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  headerBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 16 },
  scroll: { paddingHorizontal: 24, paddingTop: 28 },

  // Input
  inputTitle: { fontSize: 30, letterSpacing: -0.8, lineHeight: 36, marginBottom: 10 },
  inputSub: { fontSize: 14, lineHeight: 20, marginBottom: 24 },
  textarea: { minHeight: 150, padding: 16, fontSize: 15, lineHeight: 22, textAlignVertical: "top", borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, marginBottom: 8 },
  inputFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  charCount: { fontSize: 12 },
  tipRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  tipText: { fontSize: 11 },
  scanBtn: { height: 54, borderRadius: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  scanBtnText: { fontSize: 15, color: "#fff" },

  // Scanning
  scanningView: { alignItems: "center", paddingTop: 28, gap: 18 },
  scanIconWrap: { width: 80, height: 80, borderRadius: 24, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  scanningTitle: { fontSize: 26, letterSpacing: -0.5 },
  scanningSub: { fontSize: 13, textAlign: "center" },
  stepsList: { width: "100%", gap: 14, paddingHorizontal: 8 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  activeDot: { width: 9, height: 9, borderRadius: 5 },
  inactiveDot: { width: 9, height: 9, borderRadius: 5 },
  stepText: { fontSize: 14, lineHeight: 20 },

  // Results
  ringCenter: { alignItems: "center", marginBottom: 16 },
  gradeBadge: { flexDirection: "row", alignItems: "center", gap: 7, alignSelf: "center", paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, marginBottom: 24 },
  gradeDot: { width: 6, height: 6, borderRadius: 3 },
  gradeText: { fontSize: 13 },
  radarCard: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 18, overflow: "hidden", marginBottom: 14, gap: 4 },
  radarTitle: { fontSize: 17 },
  radarSub: { fontSize: 12 },
  radarWrap: { alignItems: "center", marginTop: 8 },
  axisGrid: { flexDirection: "row", flexWrap: "wrap", borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, overflow: "hidden", marginBottom: 28 },
  axisCell: { width: "33.33%", alignItems: "center", paddingVertical: 14, gap: 3 },
  axisVal: { fontSize: 20, letterSpacing: -0.4 },
  axisLabel: { fontSize: 8.5, letterSpacing: 1, textTransform: "uppercase" },
  insightsTitle: { fontSize: 19, letterSpacing: -0.3, marginBottom: 8 },
  insightRow: { flexDirection: "row", alignItems: "flex-start", gap: 14, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  insightDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  insightText: { flex: 1, fontSize: 14, lineHeight: 20 },
  doneBtn: { height: 54, borderRadius: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 24 },
  doneBtnText: { fontSize: 15, color: "#fff" },
});
