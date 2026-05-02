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
import { useApp } from "@/context/AppContext";
import { PersonalityScore } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type ScanState = "input" | "scanning" | "results";

const MOCK: PersonalityScore[] = [
  { confidence: 65, expressiveness: 40, presence: 55, communication: 72 },
  { confidence: 78, expressiveness: 61, presence: 70, communication: 83 },
  { confidence: 45, expressiveness: 82, presence: 60, communication: 55 },
  { confidence: 88, expressiveness: 75, presence: 91, communication: 79 },
];

const STEPS = [
  "Reading your input...",
  "Detecting confidence markers...",
  "Analyzing communication style...",
  "Measuring emotional expression...",
  "Building your profile...",
];

const SUGGESTIONS: Record<string, string[]> = {
  low_confidence: ["You hesitate under pressure — power pose before hard moments", "Replace filler words with silence — it reads as confidence"],
  high_confidence: ["Your confidence reads clearly — lead from that place", "Channel your assertiveness into active listening for more impact"],
  low_expressiveness: ["You tend to understate — add 10% more emotion to your delivery", "Vocal variety makes you 3x more memorable"],
  high_expressiveness: ["Your expressiveness is magnetic — deploy it intentionally", "Balance energy with stillness for maximum presence"],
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
        Animated.timing(dotAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(dotAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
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
    if (r.confidence < 60) tips.push(...SUGGESTIONS.low_confidence);
    else tips.push(...SUGGESTIONS.high_confidence);
    if (r.expressiveness < 60) tips.push(...SUGGESTIONS.low_expressiveness);
    else tips.push(...SUGGESTIONS.high_expressiveness);
    return tips.slice(0, 3);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>AI Scan</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {state === "input" && (
          <>
            <Text style={[styles.inputTitle, { color: colors.foreground }]}>
              What's on your mind?
            </Text>
            <Text style={[styles.inputSub, { color: colors.mutedForeground }]}>
              Write freely about a recent social situation. The AI will analyze your personality patterns from how you express yourself.
            </Text>
            <TextInput
              value={journal}
              onChangeText={setJournal}
              placeholder="I was in a situation where I had to speak up..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              style={[
                styles.textarea,
                {
                  color: colors.foreground,
                  backgroundColor: colors.card,
                  borderColor: journal.length > 10 ? colors.primary + "50" : colors.border,
                  borderRadius: colors.radius,
                  borderWidth: StyleSheet.hairlineWidth,
                },
              ]}
            />
            <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
              {journal.length} chars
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
              <Ionicons name="scan-outline" size={18} color="#fff" />
              <Text style={styles.scanBtnText}>Start scan</Text>
            </TouchableOpacity>
          </>
        )}

        {state === "scanning" && (
          <View style={styles.scanningView}>
            <Ionicons name="hardware-chip-outline" size={44} color={colors.primary} />
            <Text style={[styles.scanningTitle, { color: colors.foreground }]}>Analyzing</Text>
            {STEPS.map((step, i) => (
              <View key={i} style={styles.stepRow}>
                {i < stepIndex ? (
                  <Ionicons name="checkmark" size={15} color={colors.neonGreen} />
                ) : i === stepIndex ? (
                  <Animated.View style={{ opacity: dotAnim }}>
                    <View style={[styles.activeDot, { backgroundColor: colors.primary }]} />
                  </Animated.View>
                ) : (
                  <View style={[styles.inactiveDot, { backgroundColor: colors.border }]} />
                )}
                <Text style={[styles.stepText, { color: i <= stepIndex ? colors.foreground : colors.mutedForeground, fontWeight: i === stepIndex ? "600" : "400" }]}>
                  {step}
                </Text>
              </View>
            ))}
          </View>
        )}

        {state === "results" && results && (
          <Animated.View style={{ opacity: resultsAnim }}>
            <View style={styles.ringCenter}>
              <ScoreRing
                score={charism}
                size={180}
                strokeWidth={8}
                label="CHARISMA"
                sublabel={charism >= 75 ? "Strong presence" : charism >= 55 ? "Growing confidence" : "Room to level up"}
                color={colors.primary}
              />
            </View>

            <View style={[styles.barsCard, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: colors.radius, backgroundColor: colors.card }]}>
              <StatBar label="Confidence" value={results.confidence} color={colors.primary} delay={0} />
              <StatBar label="Expressiveness" value={results.expressiveness} color={colors.neonPink} delay={80} />
              <StatBar label="Presence" value={results.presence} color="#06B6D4" delay={160} />
              <StatBar label="Communication" value={results.communication} color={colors.neonGreen} delay={240} />
            </View>

            <Text style={[styles.insightsTitle, { color: colors.foreground }]}>Insights</Text>
            {getSuggestions(results).map((s, i) => (
              <View key={i} style={[styles.insightRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.insightDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.insightText, { color: colors.foreground }]}>{s}</Text>
              </View>
            ))}

            <TouchableOpacity
              onPress={() => router.back()}
              style={[styles.doneBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            >
              <Text style={styles.doneBtnText}>Save & continue</Text>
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
  headerTitle: { fontSize: 16, fontWeight: "700" },
  scroll: { paddingHorizontal: 24, paddingTop: 28 },
  inputTitle: { fontSize: 26, fontWeight: "800", letterSpacing: -0.5, marginBottom: 10 },
  inputSub: { fontSize: 14, lineHeight: 20, marginBottom: 24 },
  textarea: { minHeight: 140, padding: 16, fontSize: 15, lineHeight: 22, textAlignVertical: "top", marginBottom: 8 },
  charCount: { fontSize: 12, textAlign: "right", marginBottom: 20 },
  scanBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 15 },
  scanBtnText: { fontSize: 16, fontWeight: "700", color: "#fff" },
  scanningView: { alignItems: "center", paddingVertical: 40, gap: 16 },
  scanningTitle: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5, marginBottom: 8 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 12, width: "100%", paddingHorizontal: 20 },
  activeDot: { width: 7, height: 7, borderRadius: 4 },
  inactiveDot: { width: 7, height: 7, borderRadius: 4 },
  stepText: { fontSize: 14, lineHeight: 22 },
  ringCenter: { alignItems: "center", marginBottom: 28 },
  barsCard: { padding: 20, marginBottom: 28 },
  insightsTitle: { fontSize: 18, fontWeight: "700", letterSpacing: -0.3, marginBottom: 8 },
  insightRow: { flexDirection: "row", alignItems: "flex-start", gap: 14, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  insightDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  insightText: { flex: 1, fontSize: 14, lineHeight: 20 },
  doneBtn: { alignItems: "center", paddingVertical: 15, marginTop: 24 },
  doneBtnText: { fontSize: 16, fontWeight: "700", color: "#fff" },
});
