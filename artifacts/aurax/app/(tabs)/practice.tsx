import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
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

import { useColors } from "@/hooks/useColors";

type PracticeState = "idle" | "recording" | "analyzing" | "results";

interface SpeechResult {
  fillerWords: number;
  speed: "too slow" | "good" | "too fast";
  confidence: number;
  pauses: number;
  feedback: string[];
  score: number;
}

const MOCK_RESULTS: SpeechResult[] = [
  {
    fillerWords: 3,
    speed: "too fast",
    confidence: 62,
    pauses: 1,
    feedback: [
      "Slow down — speak 20% slower for authority",
      "3 filler words detected (um, uh). Try pausing instead",
      "Add 2-second pauses after key points",
    ],
    score: 68,
  },
  {
    fillerWords: 1,
    speed: "good",
    confidence: 78,
    pauses: 4,
    feedback: [
      "Great pacing — you sound natural and controlled",
      "1 filler word caught. Almost filler-free!",
      "Your pauses add authority — keep that up",
    ],
    score: 82,
  },
  {
    fillerWords: 0,
    speed: "good",
    confidence: 91,
    pauses: 5,
    feedback: [
      "Zero filler words — elite level clarity",
      "Perfect pacing with confident delivery",
      "Your pauses command attention",
    ],
    score: 94,
  },
];

const TIPS = [
  { icon: "timer-outline", tip: "Speak 130–150 words per minute for authority", color: "#7C3AED" },
  { icon: "pause-circle-outline", tip: "Pause 2 seconds after key points", color: "#06B6D4" },
  { icon: "mic-outline", tip: "Record yourself daily for 30 days", color: "#EC4899" },
  { icon: "eye-outline", tip: "Maintain eye contact while speaking", color: "#10B981" },
];

export default function PracticeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [practiceState, setPracticeState] = useState<PracticeState>("idle");
  const [result, setResult] = useState<SpeechResult | null>(null);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  useEffect(() => {
    if (practiceState === "recording") {
      timerRef.current = setInterval(() => setTimer((t) => t + 1), 1000);
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => {
        clearInterval(timerRef.current!);
        pulse.stop();
      };
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      pulseAnim.setValue(1);
      setTimer(0);
    }
  }, [practiceState]);

  const startRecording = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPracticeState("recording");
  };

  const stopRecording = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setPracticeState("analyzing");
    setTimeout(() => {
      const mock = MOCK_RESULTS[Math.floor(Math.random() * MOCK_RESULTS.length)];
      setResult(mock);
      setPracticeState("results");
      Animated.spring(resultAnim, { toValue: 1, useNativeDriver: true, damping: 16, stiffness: 120 }).start();
    }, 2500);
  };

  const reset = () => {
    setPracticeState("idle");
    setResult(null);
    resultAnim.setValue(0);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const scoreColor = (s: number) => {
    if (s >= 85) return colors.neonGreen;
    if (s >= 65) return colors.neonYellow;
    return colors.neonPink;
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>
          Speaking Practice
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Record yourself and get AI feedback
        </Text>

        {practiceState === "idle" && (
          <>
            <TouchableOpacity onPress={startRecording}>
              <LinearGradient
                colors={["#7C3AED", "#EC4899"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.micBtnContainer, { borderRadius: 60 }]}
              >
                <Ionicons name="mic" size={40} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
            <Text style={[styles.tapPrompt, { color: colors.mutedForeground }]}>
              Tap to start recording
            </Text>

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Pro Tips
            </Text>
            {TIPS.map((t, i) => (
              <View
                key={i}
                style={[
                  styles.tipRow,
                  {
                    backgroundColor: colors.card,
                    borderRadius: colors.radius,
                    borderColor: colors.border,
                    borderWidth: 1,
                    marginBottom: 10,
                  },
                ]}
              >
                <View style={[styles.tipIcon, { backgroundColor: t.color + "20" }]}>
                  <Ionicons name={t.icon as any} size={20} color={t.color} />
                </View>
                <Text style={[styles.tipText, { color: colors.foreground }]} numberOfLines={2}>
                  {t.tip}
                </Text>
              </View>
            ))}
          </>
        )}

        {practiceState === "recording" && (
          <View style={styles.recordingView}>
            <Animated.View style={[styles.pulseRing, { transform: [{ scale: pulseAnim }], borderColor: "#EC4899" + "60", backgroundColor: "#EC4899" + "10" }]} />
            <TouchableOpacity
              onPress={stopRecording}
              style={[styles.stopBtn, { backgroundColor: "#EC4899" }]}
            >
              <Ionicons name="stop" size={32} color="#fff" />
            </TouchableOpacity>
            <Text style={[styles.timer, { color: colors.foreground }]}>
              {formatTime(timer)}
            </Text>
            <Text style={[styles.recordingLabel, { color: "#EC4899" }]}>
              Recording...
            </Text>
            <Text style={[styles.tapToStop, { color: colors.mutedForeground }]}>
              Tap to stop and analyze
            </Text>
          </View>
        )}

        {practiceState === "analyzing" && (
          <View style={styles.analyzingView}>
            <MaterialCommunityIcons name="brain" size={48} color={colors.primary} />
            <Text style={[styles.analyzingTitle, { color: colors.foreground }]}>
              Analyzing your speech...
            </Text>
            <Text style={[styles.analyzingSubtext, { color: colors.mutedForeground }]}>
              Detecting filler words, speed, confidence
            </Text>
          </View>
        )}

        {practiceState === "results" && result && (
          <Animated.View
            style={{ opacity: resultAnim, transform: [{ scale: resultAnim }] }}
          >
            <View style={[styles.scoreCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border, borderWidth: 1 }]}>
              <Text style={[styles.scoreLabel, { color: colors.mutedForeground }]}>
                SPEECH SCORE
              </Text>
              <Text style={[styles.score, { color: scoreColor(result.score) }]}>
                {result.score}
              </Text>
              <Text style={[styles.scoreSubtext, { color: colors.mutedForeground }]}>
                {result.score >= 85 ? "Elite communicator" : result.score >= 65 ? "Getting stronger" : "Room to grow"}
              </Text>
            </View>

            <View style={styles.metricsRow}>
              {[
                { label: "Filler Words", value: result.fillerWords.toString(), color: result.fillerWords === 0 ? colors.neonGreen : colors.neonYellow },
                { label: "Speed", value: result.speed === "good" ? "Perfect" : result.speed, color: result.speed === "good" ? colors.neonGreen : colors.neonPink },
                { label: "Confidence", value: `${result.confidence}%`, color: scoreColor(result.confidence) },
              ].map((m) => (
                <View key={m.label} style={[styles.metricBox, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border, borderWidth: 1 }]}>
                  <Text style={[styles.metricVal, { color: m.color }]}>{m.value}</Text>
                  <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>{m.label}</Text>
                </View>
              ))}
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Feedback
            </Text>
            {result.feedback.map((fb, i) => (
              <View key={i} style={[styles.fbRow, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border, borderWidth: 1, marginBottom: 10 }]}>
                <Ionicons name="bulb-outline" size={18} color={colors.primary} />
                <Text style={[styles.fbText, { color: colors.foreground }]} numberOfLines={3}>
                  {fb}
                </Text>
              </View>
            ))}

            <TouchableOpacity
              onPress={reset}
              style={[styles.retryBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            >
              <Ionicons name="refresh" size={18} color="#fff" />
              <Text style={styles.retryText}>Practice Again</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, alignItems: "stretch" },
  pageTitle: { fontSize: 32, fontWeight: "800", marginBottom: 6 },
  subtitle: { fontSize: 14, marginBottom: 32 },
  micBtnContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 16,
  },
  tapPrompt: { textAlign: "center", fontSize: 14, marginBottom: 36 },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  tipRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  tipIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  tipText: { flex: 1, fontSize: 14, lineHeight: 20 },
  recordingView: { alignItems: "center", paddingVertical: 40, gap: 16 },
  pulseRing: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    top: 24,
  },
  stopBtn: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#EC4899",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 8,
  },
  timer: { fontSize: 32, fontWeight: "700" },
  recordingLabel: { fontSize: 14, fontWeight: "600" },
  tapToStop: { fontSize: 13 },
  analyzingView: { alignItems: "center", paddingVertical: 60, gap: 16 },
  analyzingTitle: { fontSize: 22, fontWeight: "700" },
  analyzingSubtext: { fontSize: 14 },
  scoreCard: { alignItems: "center", padding: 28, marginBottom: 16, gap: 6 },
  scoreLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 2, textTransform: "uppercase" },
  score: { fontSize: 72, fontWeight: "800" },
  scoreSubtext: { fontSize: 14 },
  metricsRow: { flexDirection: "row", gap: 10, marginBottom: 24 },
  metricBox: { flex: 1, alignItems: "center", padding: 14, gap: 4 },
  metricVal: { fontSize: 16, fontWeight: "700" },
  metricLabel: { fontSize: 11, textAlign: "center" },
  fbRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 14 },
  fbText: { flex: 1, fontSize: 14, lineHeight: 20 },
  retryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 16, marginTop: 8 },
  retryText: { fontSize: 16, fontWeight: "700", color: "#fff" },
});
