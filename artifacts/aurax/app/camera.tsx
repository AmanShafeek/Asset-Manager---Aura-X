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
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScoreRing } from "@/components/ScoreRing";
import { StatBar } from "@/components/StatBar";
import { fonts } from "@/constants/typography";
import { useColors } from "@/hooks/useColors";

type State = "idle" | "analyzing" | "results";

const MOCK_FEEDBACK = [
  { label: "Posture", value: 72, note: "Stand slightly straighter — shoulders back", color: "#7C3AED" },
  { label: "Eye Contact", value: 85, note: "Great eye contact. Keep it up", color: "#06B6D4" },
  { label: "Expression", value: 60, note: "Smile more naturally — let it reach your eyes", color: "#EC4899" },
  { label: "Energy", value: 78, note: "Your energy is engaging. Strong presence", color: "#22C55E" },
];

const FEATURES = [
  { icon: "body-outline" as const, label: "Posture", desc: "Spine alignment and shoulder positioning", color: "#7C3AED" },
  { icon: "eye-outline" as const, label: "Eye Contact", desc: "Gaze direction and confidence", color: "#06B6D4" },
  { icon: "happy-outline" as const, label: "Expression", desc: "Smile authenticity and openness", color: "#EC4899" },
  { icon: "flash-outline" as const, label: "Energy", desc: "Overall presence and engagement", color: "#22C55E" },
];

export default function CameraScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const [state, setState] = useState<State>("idle");
  const dotAnim = useRef(new Animated.Value(0)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const runAnalysis = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setState("analyzing");
    animRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(dotAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
      ])
    );
    animRef.current.start();
    setTimeout(() => {
      animRef.current?.stop();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setState("results");
      Animated.spring(resultAnim, { toValue: 1, useNativeDriver: true, damping: 16, stiffness: 110 }).start();
    }, 3200);
  };

  const overallScore = Math.round(MOCK_FEEDBACK.reduce((s, f) => s + f.value, 0) / MOCK_FEEDBACK.length);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: fonts.bold }]}>Camera AI</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {state === "idle" && (
          <>
            {/* Camera preview box */}
            <View style={[styles.cameraBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.cameraCorner, styles.tl, { borderColor: colors.primary }]} />
              <View style={[styles.cameraCorner, styles.tr, { borderColor: colors.primary }]} />
              <View style={[styles.cameraCorner, styles.bl, { borderColor: colors.primary }]} />
              <View style={[styles.cameraCorner, styles.br, { borderColor: colors.primary }]} />
              <Ionicons name="person-outline" size={52} color={colors.mutedForeground + "60"} />
              <Text style={[styles.cameraHint, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
                Position yourself in frame
              </Text>
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              What we analyze
            </Text>

            {FEATURES.map((f) => (
              <View
                key={f.label}
                style={[styles.featureRow, { borderBottomColor: colors.border }]}
              >
                <View style={[styles.featureIcon, { backgroundColor: f.color + "14" }]}>
                  <Ionicons name={f.icon} size={19} color={f.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureLabel, { color: colors.foreground, fontFamily: fonts.bold }]}>{f.label}</Text>
                  <Text style={[styles.featureDesc, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>{f.desc}</Text>
                </View>
              </View>
            ))}

            <TouchableOpacity
              onPress={runAnalysis}
              style={[styles.analyzeBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            >
              <Ionicons name="camera" size={18} color="#fff" />
              <Text style={[styles.analyzeBtnText, { fontFamily: fonts.bold }]}>Analyze My Presence</Text>
            </TouchableOpacity>
          </>
        )}

        {state === "analyzing" && (
          <View style={styles.centeredView}>
            <Animated.View style={{ opacity: Animated.add(0.5, Animated.multiply(dotAnim, 0.5)) }}>
              <Ionicons name="scan-outline" size={44} color={colors.primary} />
            </Animated.View>
            <Text style={[styles.analysisTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Analyzing...
            </Text>
            <Text style={[styles.analysisSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Reading posture, expression, and energy
            </Text>
          </View>
        )}

        {state === "results" && (
          <Animated.View style={{ opacity: resultAnim, transform: [{ scale: resultAnim.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }}>
            <View style={styles.ringCenter}>
              <ScoreRing
                score={overallScore}
                size={168}
                strokeWidth={7}
                label="PRESENCE"
                sublabel={overallScore >= 80 ? "Elite energy" : overallScore >= 65 ? "Strong presence" : "Room to grow"}
                color={colors.primary}
              />
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Breakdown
            </Text>

            <View style={[styles.barsCard, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: colors.radius, backgroundColor: colors.card }]}>
              {MOCK_FEEDBACK.map((f, i) => (
                <StatBar key={f.label} label={f.label} value={f.value} color={f.color} delay={i * 80} />
              ))}
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Insights
            </Text>
            {MOCK_FEEDBACK.map((f, i) => (
              <View key={f.label} style={[styles.insightRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.insightDot, { backgroundColor: f.color }]} />
                <Text style={[styles.insightText, { color: colors.foreground, fontFamily: fonts.semiBold }]}>{f.note}</Text>
              </View>
            ))}

            <TouchableOpacity
              onPress={() => { setState("idle"); resultAnim.setValue(0); }}
              style={[styles.retryBtn, { borderColor: colors.border }]}
            >
              <Ionicons name="refresh-outline" size={16} color={colors.foreground} />
              <Text style={[styles.retryText, { color: colors.foreground, fontFamily: fonts.bold }]}>Analyze again</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const CORNER = 18;
const CORNER_W = 2.5;

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 14 },
  closeBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 16 },
  scroll: { paddingHorizontal: 24, paddingTop: 28 },
  cameraBox: {
    height: 220,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 32,
    position: "relative",
    overflow: "hidden",
  },
  cameraCorner: { position: "absolute", width: CORNER, height: CORNER, borderColor: "transparent" },
  tl: { top: 12, left: 12, borderTopWidth: CORNER_W, borderLeftWidth: CORNER_W, borderTopLeftRadius: 4 },
  tr: { top: 12, right: 12, borderTopWidth: CORNER_W, borderRightWidth: CORNER_W, borderTopRightRadius: 4 },
  bl: { bottom: 12, left: 12, borderBottomWidth: CORNER_W, borderLeftWidth: CORNER_W, borderBottomLeftRadius: 4 },
  br: { bottom: 12, right: 12, borderBottomWidth: CORNER_W, borderRightWidth: CORNER_W, borderBottomRightRadius: 4 },
  cameraHint: { fontSize: 13 },
  sectionTitle: { fontSize: 19, letterSpacing: -0.3, marginBottom: 14 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 15, borderBottomWidth: StyleSheet.hairlineWidth },
  featureIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  featureLabel: { fontSize: 14, marginBottom: 2 },
  featureDesc: { fontSize: 12, lineHeight: 16 },
  analyzeBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, paddingVertical: 15, marginTop: 20 },
  analyzeBtnText: { fontSize: 15, color: "#fff" },
  centeredView: { alignItems: "center", paddingVertical: 60, gap: 14 },
  analysisTitle: { fontSize: 22, letterSpacing: -0.5 },
  analysisSub: { fontSize: 14 },
  ringCenter: { alignItems: "center", marginBottom: 28 },
  barsCard: { padding: 20, marginBottom: 28 },
  insightRow: { flexDirection: "row", alignItems: "flex-start", gap: 14, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  insightDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  insightText: { flex: 1, fontSize: 14, lineHeight: 20 },
  retryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, marginTop: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12 },
  retryText: { fontSize: 14 },
});
