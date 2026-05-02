import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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

import { ScoreRing } from "@/components/ScoreRing";
import { StatBar } from "@/components/StatBar";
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
  low_confidence: [
    "You hesitate under pressure — power pose before hard moments",
    "Replace filler words with silence — it reads as confidence",
  ],
  high_confidence: [
    "Your confidence reads clearly — lead from that place",
    "Channel your assertiveness into active listening for more impact",
  ],
  low_expressiveness: [
    "You tend to understate — add 10% more emotion to your delivery",
    "Vocal variety makes you 3x more memorable",
  ],
  high_expressiveness: [
    "Your expressiveness is magnetic — deploy it intentionally",
    "Balance energy with stillness for maximum presence",
  ],
};

export default function ScanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const { updatePersonality } = useApp();

  const [state, setState] = useState<ScanState>("input");
  const [journal, setJournal] = useState("");
  const [stepIndex, setStepIndex] = useState(0);
  const [results, setResults] = useState<PersonalityScore | null>(null);
  const resultsAnim = useRef(new Animated.Value(0)).current;
  const dotAnim = useRef(new Animated.Value(0)).current;
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  useEffect(() => {
    if (state !== "scanning") return;
    let idx = 0;
    setStepIndex(0);

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(dotAnim, { toValue: 0.3, duration: 500, useNativeDriver: true }),
      ])
    );
    loop.start();

    const interval = setInterval(() => {
      idx += 1;
      if (idx < STEPS.length) {
        setStepIndex(idx);
      } else {
        clearInterval(interval);
        loop.stop();
        const r = MOCK[Math.floor(Math.random() * MOCK.length)];
        updatePersonality(r);
        setResults(r);
        setState("results");
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Animated.spring(resultsAnim, {
          toValue: 1,
          useNativeDriver: true,
          damping: 14,
          stiffness: 100,
        }).start();
      }
    }, 680);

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
    tips.push(...(r.confidence < 60 ? SUGGESTIONS.low_confidence : SUGGESTIONS.high_confidence));
    tips.push(...(r.expressiveness < 60 ? SUGGESTIONS.low_expressiveness : SUGGESTIONS.high_expressiveness));
    return tips.slice(0, 3);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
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
                  borderRadius: colors.radius,
                  borderWidth: StyleSheet.hairlineWidth,
                  fontFamily: fonts.regular,
                },
              ]}
            />
            <Text style={[styles.charCount, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
              {journal.length} chars · min 10
            </Text>
            <TouchableOpacity
              onPress={start}
              disabled={journal.trim().length < 10}
              style={[
                styles.scanBtn,
                {
                  backgroundColor: journal.trim().length >= 10 ? colors.primary : colors.secondary,
                  borderRadius: colors.radius,
                  opacity: journal.trim().length < 10 ? 0.5 : 1,
                },
              ]}
            >
              <Ionicons name="scan-outline" size={17} color="#fff" />
              <Text style={[styles.scanBtnText, { fontFamily: fonts.bold }]}>Start scan</Text>
            </TouchableOpacity>
          </>
        )}

        {state === "scanning" && (
          <View style={styles.scanningView}>
            <Animated.View style={{ opacity: dotAnim }}>
              <Ionicons name="hardware-chip-outline" size={44} color={colors.primary} />
            </Animated.View>
            <Text style={[styles.scanningTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Analyzing
            </Text>
            <View style={styles.stepsList}>
              {STEPS.map((step, i) => (
                <View key={i} style={styles.stepRow}>
                  {i < stepIndex ? (
                    <Ionicons name="checkmark" size={15} color={colors.neonGreen} />
                  ) : i === stepIndex ? (
                    <Animated.View style={[styles.activeDot, { backgroundColor: colors.primary, opacity: dotAnim }]} />
                  ) : (
                    <View style={[styles.inactiveDot, { backgroundColor: colors.border }]} />
                  )}
                  <Text
                    style={[
                      styles.stepText,
                      {
                        color: i <= stepIndex ? colors.foreground : colors.mutedForeground,
                        fontFamily: i === stepIndex ? fonts.bold : fonts.regular,
                      },
                    ]}
                  >
                    {step}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {state === "results" && results && (
          <Animated.View
            style={{
              opacity: resultsAnim,
              transform: [{ scale: resultsAnim.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }],
            }}
          >
            <View style={styles.ringCenter}>
              <ScoreRing
                score={charism}
                size={188}
                strokeWidth={9}
                label="CHARISMA"
                sublabel={
                  charism >= 75 ? "Strong presence" : charism >= 55 ? "Growing confidence" : "Room to level up"
                }
                color={colors.primary}
              />
            </View>

            <View style={[styles.barsCard, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: colors.radius, backgroundColor: colors.card }]}>
              <StatBar label="Confidence" value={results.confidence} color={colors.primary} delay={0} />
              <StatBar label="Expressiveness" value={results.expressiveness} color={colors.neonPink} delay={80} />
              <StatBar label="Presence" value={results.presence} color="#06B6D4" delay={160} />
              <StatBar label="Communication" value={results.communication} color={colors.neonGreen} delay={240} />
            </View>

            <Text style={[styles.insightsTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Insights
            </Text>
            {getSuggestions(results).map((s, i) => (
              <View key={i} style={[styles.insightRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.insightDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.insightText, { color: colors.foreground, fontFamily: fonts.semiBold }]}>{s}</Text>
              </View>
            ))}

            <TouchableOpacity
              onPress={() => router.back()}
              style={[styles.doneBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            >
              <Text style={[styles.doneBtnText, { fontFamily: fonts.bold }]}>Save & continue</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 14 },
  closeBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 16 },
  scroll: { paddingHorizontal: 24, paddingTop: 28 },
  inputTitle: { fontSize: 30, letterSpacing: -0.8, lineHeight: 36, marginBottom: 10 },
  inputSub: { fontSize: 14, lineHeight: 20, marginBottom: 24 },
  textarea: { minHeight: 140, padding: 16, fontSize: 15, lineHeight: 22, textAlignVertical: "top", marginBottom: 8 },
  charCount: { fontSize: 12, textAlign: "right", marginBottom: 20 },
  scanBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 15 },
  scanBtnText: { fontSize: 15, color: "#fff" },
  scanningView: { alignItems: "center", paddingTop: 40, gap: 20 },
  scanningTitle: { fontSize: 26, letterSpacing: -0.5 },
  stepsList: { width: "100%", gap: 12, paddingHorizontal: 8 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  activeDot: { width: 8, height: 8, borderRadius: 4 },
  inactiveDot: { width: 8, height: 8, borderRadius: 4 },
  stepText: { fontSize: 14, lineHeight: 20 },
  ringCenter: { alignItems: "center", marginBottom: 28 },
  barsCard: { padding: 20, marginBottom: 28 },
  insightsTitle: { fontSize: 19, letterSpacing: -0.3, marginBottom: 8 },
  insightRow: { flexDirection: "row", alignItems: "flex-start", gap: 14, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  insightDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  insightText: { flex: 1, fontSize: 14, lineHeight: 20 },
  doneBtn: { alignItems: "center", paddingVertical: 15, marginTop: 24 },
  doneBtnText: { fontSize: 15, color: "#fff" },
});
