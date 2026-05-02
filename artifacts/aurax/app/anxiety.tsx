import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BreathingCircle } from "@/components/BreathingCircle";
import { useColors } from "@/hooks/useColors";

type Mode = "menu" | "breathing" | "grounding" | "affirmations";

const AFFIRMATIONS = [
  "You are more capable than you think",
  "Every social situation makes you stronger",
  "You belong in every room you enter",
  "Your voice deserves to be heard",
  "Confidence is a skill — you are training it",
  "You have handled hard moments before",
];

const GROUNDING = [
  { num: 5, sense: "things you can SEE", icon: "eye-outline" as const },
  { num: 4, sense: "things you can TOUCH", icon: "hand-left-outline" as const },
  { num: 3, sense: "things you can HEAR", icon: "ear-outline" as const },
  { num: 2, sense: "things you can SMELL", icon: "flower-outline" as const },
  { num: 1, sense: "thing you can TASTE", icon: "cafe-outline" as const },
];

const OPTIONS = [
  { mode: "breathing" as Mode, icon: "leaf-outline" as const, title: "Box Breathing", sub: "4-4-6-2 pattern to calm your body", color: "#22C55E" },
  { mode: "grounding" as Mode, icon: "earth-outline" as const, title: "Grounding", sub: "5-4-3-2-1 sensory technique", color: "#06B6D4" },
  { mode: "affirmations" as Mode, icon: "flash-outline" as const, title: "Affirmations", sub: "Power words to rewire your mindset", color: "#7C3AED" },
];

export default function AnxietyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("menu");
  const [affIdx, setAffIdx] = useState(0);
  const [groundStep, setGroundStep] = useState(0);
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const back = () => { setMode("menu"); setGroundStep(0); };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        {mode !== "menu" ? (
          <TouchableOpacity onPress={back} style={styles.closeBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.foreground} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={colors.foreground} />
          </TouchableOpacity>
        )}
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Reset Mode</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {mode === "menu" && (
          <>
            <Text style={[styles.pageTitle, { color: colors.foreground }]}>
              Take a{"\n"}moment.
            </Text>
            <Text style={[styles.pageSub, { color: colors.mutedForeground }]}>
              Before that situation — reset your system. Choose what you need.
            </Text>
            {OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.mode}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setMode(opt.mode); }}
                style={[styles.optionRow, { borderBottomColor: colors.border }]}
                activeOpacity={0.7}
              >
                <View style={[styles.optIcon, { backgroundColor: opt.color + "15" }]}>
                  <Ionicons name={opt.icon} size={22} color={opt.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optTitle, { color: colors.foreground }]}>{opt.title}</Text>
                  <Text style={[styles.optSub, { color: colors.mutedForeground }]}>{opt.sub}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground + "50"} />
              </TouchableOpacity>
            ))}
          </>
        )}

        {mode === "breathing" && (
          <View style={styles.centeredView}>
            <Text style={[styles.modeTitle, { color: colors.foreground }]}>Box Breathing</Text>
            <Text style={[styles.modeSub, { color: colors.mutedForeground }]}>
              Follow the rhythm. Let your body settle.
            </Text>
            <View style={styles.breathingWrap}>
              <BreathingCircle active />
            </View>
            <Text style={[styles.breathingTip, { color: colors.mutedForeground }]}>
              4 cycles takes about 1 minute
            </Text>
          </View>
        )}

        {mode === "grounding" && (
          <View style={styles.centeredView}>
            <Text style={[styles.modeTitle, { color: colors.foreground }]}>5-4-3-2-1</Text>
            <Text style={[styles.modeSub, { color: colors.mutedForeground }]}>
              Get out of your head — into your senses
            </Text>

            <View style={[styles.groundCard, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: colors.radius, backgroundColor: colors.card }]}>
              <Text style={[styles.groundNum, { color: colors.neonGreen }]}>
                {GROUNDING[groundStep].num}
              </Text>
              <Ionicons name={GROUNDING[groundStep].icon} size={32} color={colors.neonGreen} />
              <Text style={[styles.groundSense, { color: colors.foreground }]}>
                Name {GROUNDING[groundStep].num} {GROUNDING[groundStep].sense}
              </Text>
            </View>

            <View style={styles.dots}>
              {GROUNDING.map((_, i) => (
                <View key={i} style={[styles.dot, { backgroundColor: i <= groundStep ? colors.neonGreen : colors.border }]} />
              ))}
            </View>

            {groundStep < GROUNDING.length - 1 ? (
              <TouchableOpacity
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setGroundStep((s) => s + 1); }}
                style={[styles.actionBtn, { backgroundColor: colors.neonGreen, borderRadius: colors.radius }]}
              >
                <Text style={styles.actionBtnText}>Next</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={back}
                style={[styles.actionBtn, { backgroundColor: colors.neonGreen, borderRadius: colors.radius }]}
              >
                <Text style={styles.actionBtnText}>I'm grounded</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {mode === "affirmations" && (
          <View style={styles.centeredView}>
            <Text style={[styles.modeTitle, { color: colors.foreground }]}>Power Up</Text>
            <Text style={[styles.modeSub, { color: colors.mutedForeground }]}>
              Read it. Feel it. Believe it.
            </Text>

            <TouchableOpacity
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setAffIdx((i) => (i + 1) % AFFIRMATIONS.length); }}
              activeOpacity={0.85}
              style={[styles.affCard, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: colors.radius, backgroundColor: colors.card }]}
            >
              <Text style={[styles.affText, { color: colors.foreground }]}>
                "{AFFIRMATIONS[affIdx]}"
              </Text>
            </TouchableOpacity>

            <Text style={[styles.tapHint, { color: colors.mutedForeground }]}>Tap to cycle</Text>

            <View style={styles.dots}>
              {AFFIRMATIONS.map((_, i) => (
                <View key={i} style={[styles.dot, { backgroundColor: i === affIdx ? colors.primary : colors.border }]} />
              ))}
            </View>
          </View>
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
  pageTitle: { fontSize: 36, fontWeight: "800", letterSpacing: -1, lineHeight: 42, marginBottom: 12 },
  pageSub: { fontSize: 14, lineHeight: 20, marginBottom: 32 },
  optionRow: { flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 18, borderBottomWidth: StyleSheet.hairlineWidth },
  optIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  optTitle: { fontSize: 15, fontWeight: "700", marginBottom: 3 },
  optSub: { fontSize: 13 },
  centeredView: { alignItems: "center", gap: 20, paddingTop: 8 },
  modeTitle: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  modeSub: { fontSize: 14, textAlign: "center" },
  breathingWrap: { paddingVertical: 20 },
  breathingTip: { fontSize: 13 },
  groundCard: { alignItems: "center", padding: 40, gap: 16, width: "100%" },
  groundNum: { fontSize: 56, fontWeight: "800", letterSpacing: -2 },
  groundSense: { fontSize: 17, fontWeight: "700", textAlign: "center", lineHeight: 24 },
  dots: { flexDirection: "row", gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  actionBtn: { paddingHorizontal: 40, paddingVertical: 14 },
  actionBtnText: { fontSize: 16, fontWeight: "700", color: "#fff" },
  affCard: { padding: 36, width: "100%", alignItems: "center" },
  affText: { fontSize: 22, fontWeight: "700", textAlign: "center", lineHeight: 32 },
  tapHint: { fontSize: 13 },
});
