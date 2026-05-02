import { Ionicons } from "@expo/vector-icons";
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
  { fillerWords: 3, speed: "too fast",  confidence: 62, score: 68, feedback: ["Slow down 20% — speed kills authority", "3 fillers caught — replace with 1-sec pauses", "Pause after key points for gravity"] },
  { fillerWords: 1, speed: "good",      confidence: 78, score: 82, feedback: ["Great pacing — natural and controlled", "Nearly filler-free. One more session = clean", "Your rhythm commands attention"] },
  { fillerWords: 0, speed: "good",      confidence: 91, score: 94, feedback: ["Zero fillers — elite level clarity", "Perfect pacing with confident delivery", "Your silence speaks as loud as your words"] },
];

const TIPS = [
  { icon: "timer-outline"        as const, text: "130–150 words/min is the authority zone", color: "#9061F9" },
  { icon: "pause-circle-outline" as const, text: "2-second pauses after key points",         color: "#22D3EE" },
  { icon: "mic-outline"          as const, text: "Record yourself daily for 30 days",         color: "#34D399" },
];

export default function PracticeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb  = Platform.OS === "web";
  const [state,  setState]  = useState<State>("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [timer,  setTimer]  = useState(0);
  const timerRef  = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseAnim  = useRef(new Animated.Value(1)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;
  const pageAnim   = useRef(new Animated.Value(0)).current;
  const pulseRef   = useRef<Animated.CompositeAnimation | null>(null);
  const topPad     = isWeb ? 60 : insets.top;
  const bottomPad  = isWeb ? 34 : 0;

  useEffect(() => {
    Animated.timing(pageAnim, { toValue: 1, duration: 280, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    if (state === "recording") {
      timerRef.current = setInterval(() => setTimer((t) => t + 1), 1000);
      pulseRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.18, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1,    duration: 900, useNativeDriver: true }),
        ])
      );
      pulseRef.current.start();
      return () => { clearInterval(timerRef.current!); pulseRef.current?.stop(); };
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      pulseRef.current?.stop();
      pulseAnim.setValue(1);
      if (state !== "results") setTimer(0);
    }
  }, [state]);

  const start = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); setState("recording"); };
  const stop  = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setState("analyzing");
    setTimeout(() => {
      const r = MOCK[Math.floor(Math.random() * MOCK.length)];
      setResult(r); setState("results");
      Animated.spring(resultAnim, { toValue: 1, useNativeDriver: true, damping: 16, stiffness: 110 }).start();
    }, 2600);
  };
  const reset = () => { setState("idle"); setResult(null); resultAnim.setValue(0); setTimer(0); };
  const fmt   = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const scoreColor = (s: number) => s >= 85 ? colors.neonGreen : s >= 65 ? colors.neonYellow : colors.neonPink;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <Animated.ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: bottomPad + 108 }]}
        showsVerticalScrollIndicator={false}
        style={{ opacity: pageAnim }}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Practice</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
          Record yourself. Get instant AI feedback.
        </Text>

        {state === "idle" && (
          <>
            <TouchableOpacity onPress={start} style={styles.micArea} activeOpacity={0.88}>
              {/* Outer ring */}
              <Animated.View style={[styles.ringOuter, { borderColor: colors.primary + "14", transform: [{ scale: pulseAnim }] }]} />
              <Animated.View style={[styles.ringMid,   { borderColor: colors.primary + "28", transform: [{ scale: Animated.multiply(pulseAnim, 0.88) }] }]} />
              {/* Gradient button */}
              <LinearGradient
                colors={[colors.primary, colors.neonPink]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.micBtn}
              >
                <Ionicons name="mic" size={34} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
            <Text style={[styles.tapHint, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
              Tap to start recording
            </Text>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Text style={[styles.tipsTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Speaking Tips</Text>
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
            <Animated.View style={[styles.recRingOuter, { borderColor: "#F472B6" + "18", transform: [{ scale: pulseAnim }] }]} />
            <Animated.View style={[styles.recRingMid,   { borderColor: "#F472B6" + "30", transform: [{ scale: Animated.multiply(pulseAnim, 0.85) }] }]} />
            <TouchableOpacity onPress={stop} style={styles.stopBtn}>
              <LinearGradient
                colors={["#F472B6", "#9061F9"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.stopGradient}
              >
                <Ionicons name="stop" size={28} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
            <Text style={[styles.timer, { color: colors.foreground, fontFamily: fonts.extraBold }]}>{fmt(timer)}</Text>
            <Text style={[styles.recordingLabel, { color: "#F472B6", fontFamily: fonts.bold }]}>Recording</Text>
            <Text style={[styles.tapStop, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>Tap to stop</Text>
          </View>
        )}

        {state === "analyzing" && (
          <View style={styles.centeredView}>
            <Ionicons name="hardware-chip-outline" size={40} color={colors.primary} />
            <Text style={[styles.analysisTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Analyzing...</Text>
            <Text style={[styles.analysisSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Detecting filler words, speed, confidence
            </Text>
          </View>
        )}

        {state === "results" && result && (
          <Animated.View style={{ opacity: resultAnim, transform: [{ scale: resultAnim.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }}>
            <View style={styles.ringCenter}>
              <ScoreRing score={result.score} size={172} strokeWidth={8} label="SCORE" sublabel={result.score >= 85 ? "Elite" : result.score >= 65 ? "Strong" : "Keep going"} color={scoreColor(result.score)} />
            </View>

            <View style={[styles.metricRow, { borderColor: colors.border }]}>
              {[
                { label: "FILLERS",    value: String(result.fillerWords), color: result.fillerWords === 0 ? colors.neonGreen : colors.neonYellow },
                { label: "SPEED",      value: result.speed === "good" ? "Perfect" : result.speed, color: result.speed === "good" ? colors.neonGreen : colors.neonPink },
                { label: "CONFIDENCE", value: `${result.confidence}%`,  color: scoreColor(result.confidence) },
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

            <TouchableOpacity onPress={reset} style={[styles.retryBtn, { borderColor: colors.border, backgroundColor: colors.card }]}>
              <Ionicons name="refresh-outline" size={15} color={colors.foreground} />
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
  scroll: { paddingHorizontal: 22 },
  pageTitle: { fontSize: 34, letterSpacing: -1, marginBottom: 6 },
  subtitle: { fontSize: 14, marginBottom: 38 },
  micArea: { alignSelf: "center", width: 160, height: 160, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  ringOuter: { position: "absolute", width: 160, height: 160, borderRadius: 80,  borderWidth: 1.5 },
  ringMid:   { position: "absolute", width: 124, height: 124, borderRadius: 62,  borderWidth: 1 },
  micBtn:    { width: 96, height: 96, borderRadius: 48, alignItems: "center", justifyContent: "center" },
  tapHint:   { textAlign: "center", fontSize: 13, marginBottom: 36 },
  divider:   { height: StyleSheet.hairlineWidth, marginBottom: 24 },
  tipsTitle: { fontSize: 20, letterSpacing: -0.4, marginBottom: 8 },
  tipRow:    { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  tipDot:    { width: 7, height: 7, borderRadius: 4, flexShrink: 0 },
  tipText:   { flex: 1, fontSize: 14, lineHeight: 20 },
  recordingView: { alignItems: "center", paddingVertical: 32, gap: 16, position: "relative" },
  recRingOuter: { position: "absolute", width: 180, height: 180, borderRadius: 90, borderWidth: 2, top: 20 },
  recRingMid:   { position: "absolute", width: 140, height: 140, borderRadius: 70, borderWidth: 1.5, top: 40 },
  stopBtn:   { zIndex: 1 },
  stopGradient: { width: 104, height: 104, borderRadius: 52, alignItems: "center", justifyContent: "center" },
  timer:     { fontSize: 44, letterSpacing: -2 },
  recordingLabel: { fontSize: 13, letterSpacing: 0.5 },
  tapStop:   { fontSize: 13 },
  centeredView: { alignItems: "center", paddingVertical: 60, gap: 14 },
  analysisTitle: { fontSize: 22, letterSpacing: -0.5 },
  analysisSub:   { fontSize: 14 },
  ringCenter:    { alignItems: "center", marginBottom: 28 },
  metricRow: { flexDirection: "row", borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 28 },
  metric:    { flex: 1, alignItems: "center", paddingVertical: 16 },
  metricVal: { fontSize: 17, marginBottom: 3 },
  metricLabel: { fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase" },
  fbTitle: { fontSize: 20, letterSpacing: -0.4, marginBottom: 8 },
  fbRow:   { flexDirection: "row", alignItems: "flex-start", gap: 14, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  fbDot:   { width: 6, height: 6, borderRadius: 3, marginTop: 5 },
  fbText:  { flex: 1, fontSize: 14, lineHeight: 20 },
  retryBtn:  { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, marginTop: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 14 },
  retryText: { fontSize: 14 },
});
