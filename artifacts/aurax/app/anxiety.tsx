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

const AFFIRMATIONS = [
  "You are more capable than you think",
  "Every social situation makes you stronger",
  "You belong in every room you enter",
  "Your voice deserves to be heard",
  "Confidence is a skill, and you are training it",
  "You have handled hard moments before — this one too",
];

const GROUNDING_STEPS = [
  { num: 5, sense: "things you can SEE", icon: "eye-outline" },
  { num: 4, sense: "things you can TOUCH", icon: "hand-left-outline" },
  { num: 3, sense: "things you can HEAR", icon: "ear-outline" },
  { num: 2, sense: "things you can SMELL", icon: "flower-outline" },
  { num: 1, sense: "thing you can TASTE", icon: "cafe-outline" },
];

type Mode = "menu" | "breathing" | "grounding" | "affirmations";

export default function AnxietyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("menu");
  const [affIndex, setAffIndex] = useState(0);
  const [groundStep, setGroundStep] = useState(0);
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const nextAffirmation = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAffIndex((i) => (i + 1) % AFFIRMATIONS.length);
  };

  const resetMode = () => {
    setMode("menu");
    setGroundStep(0);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
        {mode !== "menu" ? (
          <TouchableOpacity onPress={resetMode} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.foreground} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="close" size={24} color={colors.foreground} />
          </TouchableOpacity>
        )}
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Anxiety Reset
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
        {mode === "menu" && (
          <>
            <Text style={[styles.introTitle, { color: colors.foreground }]}>
              Take a moment
            </Text>
            <Text style={[styles.introText, { color: colors.mutedForeground }]}>
              Before you step into that situation, reset your nervous system. Choose what you need right now.
            </Text>

            {[
              {
                mode: "breathing" as Mode,
                icon: "leaf-outline",
                title: "Breathing Exercise",
                desc: "4-4-6-2 breathing pattern to calm your body",
                color: "#06B6D4",
              },
              {
                mode: "grounding" as Mode,
                icon: "earth-outline",
                title: "Grounding Technique",
                desc: "5-4-3-2-1 sensory grounding to get present",
                color: "#10B981",
              },
              {
                mode: "affirmations" as Mode,
                icon: "flash-outline",
                title: "Power Affirmations",
                desc: "Words that rewire your confidence in real time",
                color: "#7C3AED",
              },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.mode}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  setMode(opt.mode);
                }}
                style={[
                  styles.optionCard,
                  {
                    backgroundColor: colors.card,
                    borderRadius: colors.radius,
                    borderColor: opt.color + "40",
                    borderWidth: 1,
                    marginBottom: 12,
                  },
                ]}
              >
                <View
                  style={[
                    styles.optionIcon,
                    { backgroundColor: opt.color + "20" },
                  ]}
                >
                  <Ionicons name={opt.icon as any} size={24} color={opt.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optionTitle, { color: colors.foreground }]}>
                    {opt.title}
                  </Text>
                  <Text style={[styles.optionDesc, { color: colors.mutedForeground }]}>
                    {opt.desc}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={colors.mutedForeground}
                />
              </TouchableOpacity>
            ))}
          </>
        )}

        {mode === "breathing" && (
          <View style={styles.breathingView}>
            <Text style={[styles.modeTitle, { color: colors.foreground }]}>
              Box Breathing
            </Text>
            <Text style={[styles.modeSubtext, { color: colors.mutedForeground }]}>
              Follow the rhythm. Let your body calm down.
            </Text>
            <BreathingCircle active={true} />
            <View
              style={[
                styles.breathingTip,
                {
                  backgroundColor: colors.card,
                  borderRadius: colors.radius,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
              ]}
            >
              <Text style={[styles.breathingTipText, { color: colors.mutedForeground }]}>
                Do 4 cycles for best results. Takes about 1 minute.
              </Text>
            </View>
          </View>
        )}

        {mode === "grounding" && (
          <View style={styles.groundingView}>
            <Text style={[styles.modeTitle, { color: colors.foreground }]}>
              5-4-3-2-1 Grounding
            </Text>
            <Text style={[styles.modeSubtext, { color: colors.mutedForeground }]}>
              Focus your senses to get out of your head
            </Text>

            <View
              style={[
                styles.groundCard,
                {
                  backgroundColor: colors.card,
                  borderRadius: colors.radius,
                  borderColor: colors.neonGreen + "40",
                  borderWidth: 1,
                },
              ]}
            >
              <View style={[styles.groundNum, { backgroundColor: colors.neonGreen + "20" }]}>
                <Text style={[styles.groundNumText, { color: colors.neonGreen }]}>
                  {GROUNDING_STEPS[groundStep].num}
                </Text>
              </View>
              <Ionicons
                name={GROUNDING_STEPS[groundStep].icon as any}
                size={32}
                color={colors.neonGreen}
              />
              <Text style={[styles.groundSense, { color: colors.foreground }]}>
                Name {GROUNDING_STEPS[groundStep].num}{" "}
                {GROUNDING_STEPS[groundStep].sense}
              </Text>
            </View>

            <View style={styles.groundDots}>
              {GROUNDING_STEPS.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    {
                      backgroundColor:
                        i <= groundStep ? colors.neonGreen : colors.border,
                    },
                  ]}
                />
              ))}
            </View>

            {groundStep < GROUNDING_STEPS.length - 1 ? (
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setGroundStep((s) => s + 1);
                }}
                style={[
                  styles.nextBtn,
                  { backgroundColor: colors.neonGreen, borderRadius: colors.radius },
                ]}
              >
                <Text style={styles.nextBtnText}>Next</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={resetMode}
                style={[
                  styles.nextBtn,
                  { backgroundColor: colors.neonGreen, borderRadius: colors.radius },
                ]}
              >
                <Text style={styles.nextBtnText}>Done — I'm grounded</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {mode === "affirmations" && (
          <View style={styles.affView}>
            <Text style={[styles.modeTitle, { color: colors.foreground }]}>
              Power Up
            </Text>
            <Text style={[styles.modeSubtext, { color: colors.mutedForeground }]}>
              Read it. Feel it. Believe it.
            </Text>

            <TouchableOpacity onPress={nextAffirmation} activeOpacity={0.85}>
              <View
                style={[
                  styles.affCard,
                  {
                    backgroundColor: colors.card,
                    borderRadius: colors.radius,
                    borderColor: colors.primary + "40",
                    borderWidth: 1,
                    shadowColor: colors.primary,
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.2,
                    shadowRadius: 20,
                  },
                ]}
              >
                <Ionicons name="flash" size={28} color={colors.primary} />
                <Text style={[styles.affText, { color: colors.foreground }]}>
                  {AFFIRMATIONS[affIndex]}
                </Text>
              </View>
            </TouchableOpacity>

            <Text style={[styles.tapHint, { color: colors.mutedForeground }]}>
              Tap card for next affirmation
            </Text>

            <View style={styles.affDots}>
              {AFFIRMATIONS.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    {
                      backgroundColor:
                        i === affIndex ? colors.primary : colors.border,
                    },
                  ]}
                />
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
  introTitle: { fontSize: 28, fontWeight: "800", marginBottom: 10 },
  introText: { fontSize: 14, lineHeight: 20, marginBottom: 28 },
  optionCard: { flexDirection: "row", alignItems: "center", padding: 16, gap: 14 },
  optionIcon: { width: 48, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  optionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 3 },
  optionDesc: { fontSize: 13, lineHeight: 18 },
  breathingView: { alignItems: "center", paddingTop: 20, gap: 20 },
  modeTitle: { fontSize: 26, fontWeight: "800" },
  modeSubtext: { fontSize: 14, textAlign: "center" },
  breathingTip: { padding: 14, width: "100%", marginTop: 20 },
  breathingTipText: { fontSize: 13, textAlign: "center", lineHeight: 18 },
  groundingView: { alignItems: "center", gap: 24, paddingTop: 20 },
  groundCard: { alignItems: "center", padding: 40, gap: 16, width: "100%" },
  groundNum: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
  groundNumText: { fontSize: 28, fontWeight: "800" },
  groundSense: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  groundDots: { flexDirection: "row", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  nextBtn: { paddingHorizontal: 32, paddingVertical: 14, alignItems: "center" },
  nextBtnText: { fontSize: 16, fontWeight: "700", color: "#fff" },
  affView: { alignItems: "center", gap: 20, paddingTop: 20 },
  affCard: { padding: 32, alignItems: "center", gap: 16, width: "100%" },
  affText: { fontSize: 22, fontWeight: "700", textAlign: "center", lineHeight: 30 },
  tapHint: { fontSize: 13 },
  affDots: { flexDirection: "row", gap: 8 },
});
