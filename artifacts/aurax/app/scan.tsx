import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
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

import { StatBar } from "@/components/StatBar";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { PersonalityScore } from "@/context/AppContext";

type ScanState = "input" | "scanning" | "results";

const MOCK_ANALYSES: PersonalityScore[] = [
  { confidence: 65, expressiveness: 40, presence: 55, communication: 72 },
  { confidence: 78, expressiveness: 61, presence: 70, communication: 83 },
  { confidence: 45, expressiveness: 82, presence: 60, communication: 55 },
  { confidence: 88, expressiveness: 75, presence: 91, communication: 79 },
];

const SCAN_STEPS = [
  "Reading your input...",
  "Detecting confidence markers...",
  "Analyzing communication style...",
  "Measuring emotional expression...",
  "Generating your profile...",
];

const SUGGESTIONS: Record<string, string[]> = {
  low_confidence: [
    "You hesitate under pressure — try power posing before hard moments",
    "Filler words reduce perceived authority. Replace them with silence",
  ],
  high_confidence: [
    "Your confidence reads clearly — keep leading from that place",
    "Channel your assertiveness into active listening",
  ],
  low_expressiveness: [
    "You tend to understate — try speaking with slightly more emotion",
    "Adding vocal variety makes you 3x more memorable",
  ],
  high_expressiveness: [
    "Your expressiveness is magnetic — use it intentionally",
    "Balance energy with calm presence for maximum impact",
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

  const scanAnim = useRef(new Animated.Value(0)).current;
  const resultsAnim = useRef(new Animated.Value(0)).current;
  const dotAnim = useRef(new Animated.Value(0)).current;

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  useEffect(() => {
    if (state === "scanning") {
      let idx = 0;
      setStepIndex(0);

      const interval = setInterval(() => {
        idx += 1;
        if (idx < SCAN_STEPS.length) {
          setStepIndex(idx);
        } else {
          clearInterval(interval);
          const mock = MOCK_ANALYSES[Math.floor(Math.random() * MOCK_ANALYSES.length)];
          updatePersonality(mock);
          setResults(mock);
          setState("results");
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Animated.spring(resultsAnim, {
            toValue: 1,
            useNativeDriver: true,
            damping: 14,
            stiffness: 100,
          }).start();
        }
      }, 700);

      Animated.loop(
        Animated.sequence([
          Animated.timing(dotAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
          Animated.timing(dotAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
        ])
      ).start();

      return () => clearInterval(interval);
    }
  }, [state]);

  const startScan = () => {
    if (!journal.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setState("scanning");
  };

  const getSuggestions = (score: PersonalityScore) => {
    const tips: string[] = [];
    if (score.confidence < 60) tips.push(...SUGGESTIONS.low_confidence);
    else tips.push(...SUGGESTIONS.high_confidence);
    if (score.expressiveness < 60) tips.push(...SUGGESTIONS.low_expressiveness);
    else tips.push(...SUGGESTIONS.high_expressiveness);
    return tips.slice(0, 3);
  };

  const charismScore = results
    ? Math.round(
        (results.confidence + results.expressiveness + results.presence + results.communication) / 4
      )
    : 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 8,
            borderBottomColor: colors.border,
            borderBottomWidth: 1,
            backgroundColor: colors.background,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          AI Personality Scan
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: bottomPad + 40 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {state === "input" && (
          <Animated.View style={{ opacity: 1 }}>
            <LinearGradient
              colors={["#7C3AED30", "#06B6D430"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.promptCard, { borderRadius: colors.radius }]}
            >
              <MaterialCommunityIcons name="brain" size={32} color={colors.primary} />
              <Text style={[styles.promptTitle, { color: colors.foreground }]}>
                Journal your thoughts
              </Text>
              <Text style={[styles.promptSubtext, { color: colors.mutedForeground }]}>
                Write freely about a recent social situation, how you felt, or what's on your mind. The AI will analyze your personality patterns.
              </Text>
            </LinearGradient>

            <TextInput
              value={journal}
              onChangeText={setJournal}
              placeholder="I was in a situation where I had to speak in front of people..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              style={[
                styles.textarea,
                {
                  color: colors.foreground,
                  backgroundColor: colors.card,
                  borderColor: journal.length > 10 ? colors.primary + "60" : colors.border,
                  borderRadius: colors.radius,
                  borderWidth: 1,
                },
              ]}
            />
            <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
              {journal.length} characters
            </Text>

            <TouchableOpacity
              onPress={startScan}
              disabled={journal.trim().length < 10}
              style={{ opacity: journal.trim().length < 10 ? 0.4 : 1 }}
            >
              <LinearGradient
                colors={["#7C3AED", "#06B6D4"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.scanBtn, { borderRadius: colors.radius }]}
              >
                <Ionicons name="scan-outline" size={20} color="#fff" />
                <Text style={styles.scanBtnText}>Start AI Scan</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}

        {state === "scanning" && (
          <View style={styles.scanningView}>
            <Animated.View
              style={[
                styles.scanRing,
                {
                  borderColor: colors.primary,
                  opacity: Animated.add(0.3, Animated.multiply(dotAnim, 0.7)),
                  transform: [
                    {
                      scale: Animated.add(0.9, Animated.multiply(dotAnim, 0.2)),
                    },
                  ],
                },
              ]}
            />
            <MaterialCommunityIcons name="brain" size={48} color={colors.primary} />
            <Text style={[styles.scanningTitle, { color: colors.foreground }]}>
              Analyzing your mind
            </Text>
            {SCAN_STEPS.map((step, i) => (
              <View key={i} style={styles.stepRow}>
                {i < stepIndex ? (
                  <Ionicons name="checkmark-circle" size={16} color={colors.neonGreen} />
                ) : i === stepIndex ? (
                  <Animated.View style={{ opacity: dotAnim }}>
                    <Ionicons name="radio-button-on" size={16} color={colors.primary} />
                  </Animated.View>
                ) : (
                  <Ionicons name="ellipse-outline" size={16} color={colors.border} />
                )}
                <Text
                  style={[
                    styles.stepText,
                    {
                      color: i <= stepIndex ? colors.foreground : colors.mutedForeground,
                      fontWeight: i === stepIndex ? "600" : "400",
                    },
                  ]}
                >
                  {step}
                </Text>
              </View>
            ))}
          </View>
        )}

        {state === "results" && results && (
          <Animated.View
            style={{
              opacity: resultsAnim,
              transform: [{ scale: Animated.add(0.95, Animated.multiply(resultsAnim, 0.05)) }],
            }}
          >
            <LinearGradient
              colors={["#7C3AED", "#06B6D4"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.scoreCard, { borderRadius: colors.radius }]}
            >
              <Text style={styles.scoreLabelSmall}>CHARISMA SCORE</Text>
              <Text style={styles.scoreNum}>{charismScore}</Text>
              <Text style={styles.scoreDesc}>
                {charismScore >= 75 ? "Strong social presence" : charismScore >= 55 ? "Growing confidence" : "Lots of room to level up"}
              </Text>
            </LinearGradient>

            <View
              style={[
                styles.barsCard,
                {
                  backgroundColor: colors.card,
                  borderRadius: colors.radius,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
              ]}
            >
              <StatBar label="Confidence" value={results.confidence} color={colors.primary} delay={0} />
              <StatBar label="Expressiveness" value={results.expressiveness} color={colors.neonPink} delay={100} />
              <StatBar label="Presence" value={results.presence} color={colors.accent} delay={200} />
              <StatBar label="Communication" value={results.communication} color={colors.neonGreen} delay={300} />
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Insights
            </Text>

            {getSuggestions(results).map((s, i) => (
              <View
                key={i}
                style={[
                  styles.insightRow,
                  {
                    backgroundColor: colors.card,
                    borderRadius: colors.radius,
                    borderColor: colors.border,
                    borderWidth: 1,
                    marginBottom: 10,
                  },
                ]}
              >
                <Ionicons name="bulb" size={18} color={colors.neonYellow} />
                <Text style={[styles.insightText, { color: colors.foreground }]}>
                  {s}
                </Text>
              </View>
            ))}

            <TouchableOpacity
              onPress={() => router.back()}
              style={[styles.doneBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            >
              <Text style={styles.doneBtnText}>Save & Continue</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 17, fontWeight: "700" },
  scroll: { paddingHorizontal: 20, paddingTop: 24 },
  promptCard: { padding: 24, alignItems: "center", gap: 10, marginBottom: 20 },
  promptTitle: { fontSize: 20, fontWeight: "700", textAlign: "center" },
  promptSubtext: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  textarea: {
    minHeight: 140,
    padding: 16,
    fontSize: 15,
    lineHeight: 22,
    textAlignVertical: "top",
    marginBottom: 8,
  },
  charCount: { fontSize: 12, marginBottom: 20, textAlign: "right" },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  scanBtnText: { fontSize: 17, fontWeight: "700", color: "#fff" },
  scanningView: { alignItems: "center", paddingVertical: 40, gap: 16 },
  scanRing: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    top: 20,
  },
  scanningTitle: { fontSize: 22, fontWeight: "700", marginTop: 8 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 10, width: "100%", paddingHorizontal: 20 },
  stepText: { fontSize: 14, lineHeight: 22 },
  scoreCard: { alignItems: "center", padding: 28, marginBottom: 16, gap: 6 },
  scoreLabelSmall: { fontSize: 11, fontWeight: "700", color: "rgba(255,255,255,0.7)", letterSpacing: 2, textTransform: "uppercase" },
  scoreNum: { fontSize: 72, fontWeight: "800", color: "#fff" },
  scoreDesc: { fontSize: 14, color: "rgba(255,255,255,0.8)" },
  barsCard: { padding: 20, marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  insightRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 14 },
  insightText: { flex: 1, fontSize: 14, lineHeight: 20 },
  doneBtn: { alignItems: "center", padding: 16, marginTop: 8 },
  doneBtnText: { fontSize: 17, fontWeight: "700", color: "#fff" },
});
