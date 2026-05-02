import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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

import { ScoreRing } from "@/components/ScoreRing";
import { fonts } from "@/constants/typography";
import { useColors } from "@/hooks/useColors";

type State = "idle" | "recording" | "analyzing" | "results";

interface Result {
  fillerWords: number;
  speed: "too slow" | "good" | "too fast";
  confidence: number;
  score: number;
  feedback: string[];
}

const MOCK: Result[] = [
  { fillerWords: 3, speed: "too fast", confidence: 62, score: 68, feedback: ["Slow down 20% — speed kills authority", "3 filler words caught. Replace with 1-second pauses", "Pause after key points for gravity"] },
  { fillerWords: 1, speed: "good", confidence: 78, score: 82, feedback: ["Great pacing — natural and controlled", "Nearly filler-free. One more session and you're clean", "Your rhythm commands attention"] },
  { fillerWords: 0, speed: "good", confidence: 91, score: 94, feedback: ["Zero fillers — elite level clarity", "Perfect pacing with confident delivery", "Your silence speaks as loud as your words"] },
];

const TIPS = [
  { icon: "timer-outline" as const, text: "130–150 words/min is the authority zone", color: "#7C3AED" },
  { icon: "pause-circle-outline" as const, text: "2-second pauses after key points", color: "#06B6D4" },
  { icon: "mic-outline" as const, text: "Record yourself daily for 30 days", color: "#22C55E" },
];

export default function PracticeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [state, setState] = useState<State>("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;
  const pageAnim = useRef(new Animated.Value(0)).current;
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  useEffect(() => {
    Animated.spring(pageAnim, { toValue: 1, useNativeDriver: true, damping: 16, stiffness: 100 }).start();
  }, []);

  useEffect(() => {
    if (state === "recording") {
      timerRef.current = setInterval(() => setTimer((t) => t + 1), 1000);
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.14, duration: 750, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 750, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => { clearInterval(timerRef.current!); pulse.stop(); };
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      pulseAnim.setValue(1);
      setTimer(0);
    }
  }, [state]);

  const start = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setState("recording");
  };

  const stop = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setState("analyzing");
    setTimeout(() => {
      const r = MOCK[Math.floor(Math.random() * MOCK.length)];
      setResult(r);
      setState("results");
      Animated.spring(resultAnim, { toValue: 1, useNativeDriver: true, damping: 16, stiffness: 110 }).start();
    }, 2500);
  };

  const reset = () => { setState("idle"); setResult(null); resultAnim.setValue(0); };
  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const scoreColor = (s: number) => s >= 85 ? colors.neonGreen : s >= 65 ? colors.neonYellow : colors.neonPink;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <Animated.ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 20, paddingBottom: bottomPad + 110 }]}
        showsVerticalScrollIndicator={false}
        style={{ opacity: pageAnim, transform: [{ translateY: pageAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
          Practice
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
          Record yourself. Get instant feedback.
        </Text>

        {state === "idle" && (
          <>
            <TouchableOpacity onPress={start} style={styles.micArea} activeOpacity={0.9}>
              <Animated.View style={[styles.micRing, { borderColor: colors.primary + "28", transform: [{ scale: pulseAnim }] }]} />
              <View style={[styles.micBtn, { backgroundColor: colors.primary }]}>
                <Ionicons name="mic" size={32} color="#fff" />
              </View>
            </TouchableOpacity>
            <Text style={[styles.tapHint, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
              Tap to start recording
            </Text>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Text style={[styles.tipsTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Speaking Tips
            </Text>
            {TIPS.map((t, i) => (
              <View key={i} style={[styles.tipRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.tipDot, { backgroundColor: t.color }]} />
                <Text style={[styles.tipText, { color: colors.foreground, fontFamily: fonts.semiBold }]}>{t.text}</Text>
              </View>
            ))}
          </>
        )}

        {state === "recording" && (
          <View style={styles.recordingView}>
            <Animated.View style={[styles.pulseRing, { borderColor: "#EC4899" + "40", transform: [{ scale: pulseAnim }] }]} />
            <TouchableOpacity onPress={stop} style={[styles.stopBtn, { backgroundColor: "#EC4899" }]}>
              <Ionicons name="stop" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={[styles.timer, { color: colors.foreground, fontFamily: fonts.extraBold }]}>{fmt(timer)}</Text>
            <Text style={[styles.recordingLabel, { color: "#EC4899", fontFamily: fonts.bold }]}>Recording</Text>
            <Text style={[styles.tapStop, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>Tap to stop</Text>
          </View>
        )}

        {state === "analyzing" && (
          <View style={styles.centeredView}>
            <Ionicons name="hardware-chip-outline" size={40} color={colors.primary} />
            <Text style={[styles.analysisTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Analyzing...
            </Text>
            <Text style={[styles.analysisSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Detecting filler words, speed, confidence
            </Text>
          </View>
        )}

        {state === "results" && result && (
          <Animated.View style={{ opacity: resultAnim, transform: [{ scale: resultAnim.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }}>
            <View style={styles.ringCenter}>
              <ScoreRing score={result.score} size={168} strokeWidth={7} label="SCORE" sublabel={result.score >= 85 ? "Elite" : result.score >= 65 ? "Strong" : "Keep going"} color={scoreColor(result.score)} />
            </View>

            <View style={[styles.metricRow, { borderColor: colors.border }]}>
              {[
                { label: "FILLERS", value: String(result.fillerWords), color: result.fillerWords === 0 ? colors.neonGreen : colors.neonYellow },
                { label: "SPEED", value: result.speed === "good" ? "Perfect" : result.speed, color: result.speed === "good" ? colors.neonGreen : colors.neonPink },
                { label: "CONFIDENCE", value: `${result.confidence}%`, color: scoreColor(result.confidence) },
              ].map((m, i) => (
                <View key={m.label} style={[styles.metric, { borderColor: colors.border }, i < 2 && { borderRightWidth: StyleSheet.hairlineWidth }]}>
                  <Text style={[styles.metricVal, { color: m.color, fontFamily: fonts.extraBold }]}>{m.value}</Text>
                  <Text style={[styles.metricLabel, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>{m.label}</Text>
                </View>
              ))}
            </View>

            <Text style={[styles.fbTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Feedback</Text>
            {result.feedback.map((f, i) => (
              <View key={i} style={[styles.fbRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.fbDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.fbText, { color: colors.foreground, fontFamily: fonts.semiBold }]}>{f}</Text>
              </View>
            ))}

            <TouchableOpacity onPress={reset} style={[styles.retryBtn, { borderColor: colors.border }]}>
              <Ionicons name="refresh-outline" size={16} color={colors.foreground} />
              <Text style={[styles.retryText, { color: colors.foreground, fontFamily: fonts.bold }]}>Practice again</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 24 },
  pageTitle: { fontSize: 32, letterSpacing: -1, marginBottom: 6 },
  subtitle: { fontSize: 14, marginBottom: 36 },
  micArea: { alignSelf: "center", width: 120, height: 120, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  micRing: { position: "absolute", width: 120, height: 120, borderRadius: 60, borderWidth: 1.5 },
  micBtn: { width: 90, height: 90, borderRadius: 45, alignItems: "center", justifyContent: "center" },
  tapHint: { textAlign: "center", fontSize: 13, marginBottom: 32 },
  divider: { height: StyleSheet.hairlineWidth, marginBottom: 22 },
  tipsTitle: { fontSize: 19, letterSpacing: -0.3, marginBottom: 4 },
  tipRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  tipDot: { width: 7, height: 7, borderRadius: 4 },
  tipText: { flex: 1, fontSize: 14, lineHeight: 20 },
  recordingView: { alignItems: "center", paddingVertical: 40, gap: 16 },
  pulseRing: { position: "absolute", width: 140, height: 140, borderRadius: 70, borderWidth: 1.5, top: 12 },
  stopBtn: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center" },
  timer: { fontSize: 38, letterSpacing: -1 },
  recordingLabel: { fontSize: 13, letterSpacing: 0.5 },
  tapStop: { fontSize: 13 },
  centeredView: { alignItems: "center", paddingVertical: 60, gap: 14 },
  analysisTitle: { fontSize: 22, letterSpacing: -0.5 },
  analysisSub: { fontSize: 14 },
  ringCenter: { alignItems: "center", marginBottom: 28 },
  metricRow: { flexDirection: "row", borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 28 },
  metric: { flex: 1, alignItems: "center", paddingVertical: 16 },
  metricVal: { fontSize: 16, marginBottom: 3 },
  metricLabel: { fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase" },
  fbTitle: { fontSize: 19, letterSpacing: -0.3, marginBottom: 8 },
  fbRow: { flexDirection: "row", alignItems: "flex-start", gap: 14, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  fbDot: { width: 6, height: 6, borderRadius: 3, marginTop: 5 },
  fbText: { flex: 1, fontSize: 14, lineHeight: 20 },
  retryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, marginTop: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12 },
  retryText: { fontSize: 14 },
});
