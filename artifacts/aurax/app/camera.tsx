import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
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

type AnalysisState = "idle" | "analyzing" | "results";

const MOCK_FEEDBACK = [
  { label: "Posture", value: 72, note: "Stand slightly straighter — shoulders back", color: "#7C3AED" },
  { label: "Eye Contact", value: 85, note: "Great eye contact. Keep it up", color: "#06B6D4" },
  { label: "Smile", value: 60, note: "Smile more naturally — let it reach your eyes", color: "#EC4899" },
  { label: "Energy", value: 78, note: "Your energy is engaging. Strong presence", color: "#10B981" },
];

export default function CameraScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const [state, setState] = useState<AnalysisState>("idle");
  const dotAnim = React.useRef(new Animated.Value(0)).current;
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const runAnalysis = () => {
    setState("analyzing");
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(dotAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ])
    );
    anim.start();
    setTimeout(() => {
      anim.stop();
      setState("results");
    }, 3000);
  };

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
          Camera AI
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
      >
        {state === "idle" && (
          <>
            <View
              style={[
                styles.cameraPreview,
                {
                  backgroundColor: colors.card,
                  borderRadius: colors.radius,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
              ]}
            >
              <Ionicons name="camera-outline" size={48} color={colors.mutedForeground} />
              <Text style={[styles.cameraPlaceholder, { color: colors.mutedForeground }]}>
                Camera preview
              </Text>
              <Text style={[styles.cameraNote, { color: colors.mutedForeground + "80" }]}>
                Point camera at yourself
              </Text>
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              What we analyze
            </Text>

            {[
              { icon: "body-outline", label: "Posture", desc: "Spine alignment and shoulder positioning", color: "#7C3AED" },
              { icon: "eye-outline", label: "Eye Contact", desc: "Gaze direction and confidence", color: "#06B6D4" },
              { icon: "happy-outline", label: "Facial Expression", desc: "Smile authenticity and openness", color: "#EC4899" },
              { icon: "flash-outline", label: "Energy Level", desc: "Overall presence and engagement", color: "#10B981" },
            ].map((item) => (
              <View
                key={item.label}
                style={[
                  styles.featureRow,
                  { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border, borderWidth: 1, marginBottom: 10 },
                ]}
              >
                <View style={[styles.featureIcon, { backgroundColor: item.color + "20" }]}>
                  <Ionicons name={item.icon as any} size={20} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureLabel, { color: colors.foreground }]}>{item.label}</Text>
                  <Text style={[styles.featureDesc, { color: colors.mutedForeground }]}>{item.desc}</Text>
                </View>
              </View>
            ))}

            <TouchableOpacity onPress={runAnalysis}>
              <LinearGradient
                colors={["#10B981", "#06B6D4"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.analyzeBtn, { borderRadius: colors.radius }]}
              >
                <Ionicons name="camera" size={20} color="#fff" />
                <Text style={styles.analyzeBtnText}>Analyze My Presence</Text>
              </LinearGradient>
            </TouchableOpacity>
          </>
        )}

        {state === "analyzing" && (
          <View style={styles.analyzingView}>
            <Animated.View
              style={{
                opacity: Animated.add(0.4, Animated.multiply(dotAnim, 0.6)),
              }}
            >
              <Ionicons name="camera" size={52} color={colors.neonGreen} />
            </Animated.View>
            <Text style={[styles.analyzingTitle, { color: colors.foreground }]}>
              Analyzing your presence...
            </Text>
            <Text style={[styles.analyzingSubtext, { color: colors.mutedForeground }]}>
              Reading posture, expression, and energy
            </Text>
          </View>
        )}

        {state === "results" && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Presence Analysis
            </Text>
            {MOCK_FEEDBACK.map((item) => (
              <View
                key={item.label}
                style={[
                  styles.resultCard,
                  {
                    backgroundColor: colors.card,
                    borderRadius: colors.radius,
                    borderColor: item.color + "30",
                    borderWidth: 1,
                    marginBottom: 12,
                  },
                ]}
              >
                <View style={styles.resultTop}>
                  <Text style={[styles.resultLabel, { color: colors.foreground }]}>{item.label}</Text>
                  <Text style={[styles.resultValue, { color: item.color }]}>{item.value}%</Text>
                </View>
                <View style={[styles.resultTrack, { backgroundColor: colors.secondary }]}>
                  <View style={[styles.resultFill, { width: `${item.value}%`, backgroundColor: item.color }]} />
                </View>
                <Text style={[styles.resultNote, { color: colors.mutedForeground }]}>{item.note}</Text>
              </View>
            ))}
            <TouchableOpacity
              onPress={() => setState("idle")}
              style={[styles.retryBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            >
              <Ionicons name="refresh" size={18} color="#fff" />
              <Text style={styles.retryText}>Analyze Again</Text>
            </TouchableOpacity>
          </>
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
  cameraPreview: {
    height: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 28,
  },
  cameraPlaceholder: { fontSize: 16, fontWeight: "600" },
  cameraNote: { fontSize: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  featureIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  featureLabel: { fontSize: 15, fontWeight: "600", marginBottom: 2 },
  featureDesc: { fontSize: 12 },
  analyzeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    marginTop: 8,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  analyzeBtnText: { fontSize: 17, fontWeight: "700", color: "#fff" },
  analyzingView: { alignItems: "center", paddingVertical: 80, gap: 16 },
  analyzingTitle: { fontSize: 22, fontWeight: "700" },
  analyzingSubtext: { fontSize: 14 },
  resultCard: { padding: 16, gap: 10 },
  resultTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  resultLabel: { fontSize: 15, fontWeight: "700" },
  resultValue: { fontSize: 18, fontWeight: "800" },
  resultTrack: { height: 8, borderRadius: 4, overflow: "hidden" },
  resultFill: { height: "100%", borderRadius: 4 },
  resultNote: { fontSize: 13, lineHeight: 18 },
  retryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 16, marginTop: 8 },
  retryText: { fontSize: 16, fontWeight: "700", color: "#fff" },
});
