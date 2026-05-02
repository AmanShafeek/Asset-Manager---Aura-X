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
import { fonts } from "@/constants/typography";
import { useColors } from "@/hooks/useColors";

type Mode = "menu" | "breathing" | "grounding" | "affirmations";

const AFFIRMATIONS = [
  "You are more capable than you think",
  "Every social situation makes you stronger",
  "You belong in every room you enter",
  "Your voice deserves to be heard",
  "Confidence is a skill — you are training it",
  "You have handled hard moments before",
  "You are becoming the person you want to be",
];

const GROUNDING = [
  { num: 5, sense: "things you can SEE", icon: "eye-outline" as const, color: "#7C3AED" },
  { num: 4, sense: "things you can TOUCH", icon: "hand-left-outline" as const, color: "#06B6D4" },
  { num: 3, sense: "things you can HEAR", icon: "ear-outline" as const, color: "#22C55E" },
  { num: 2, sense: "things you can SMELL", icon: "flower-outline" as const, color: "#EC4899" },
  { num: 1, sense: "thing you can TASTE", icon: "cafe-outline" as const, color: "#F59E0B" },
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
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: fonts.bold }]}>Reset Mode</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {mode === "menu" && (
          <>
            <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
              Take a{"\n"}moment.
            </Text>
            <Text style={[styles.pageSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Before that situation — reset your system.
            </Text>
            {OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.mode}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setMode(opt.mode); }}
                style={[styles.optionRow, { borderBottomColor: colors.border }]}
                activeOpacity={0.7}
              >
                <View style={[styles.optIcon, { backgroundColor: opt.color + "14" }]}>
                  <Ionicons name={opt.icon} size={22} color={opt.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optTitle, { color: colors.foreground, fontFamily: fonts.bold }]}>{opt.title}</Text>
                  <Text style={[styles.optSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>{opt.sub}</Text>
                </View>
                <Ionicons name="chevron-forward" size={15} color={colors.mutedForeground + "50"} />
              </TouchableOpacity>
            ))}
          </>
        )}

        {mode === "breathing" && (
          <View style={styles.centeredView}>
            <Text style={[styles.modeTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Box Breathing</Text>
            <Text style={[styles.modeSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Follow the rhythm. Let your body settle.
            </Text>
            <View style={styles.breathingWrap}>
              <BreathingCircle active />
            </View>
          </View>
        )}

        {mode === "grounding" && (
          <View style={styles.centeredView}>
            <Text style={[styles.modeTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>5-4-3-2-1</Text>
            <Text style={[styles.modeSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Get out of your head — into your senses
            </Text>

            <View style={[styles.groundCard, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: colors.radius, backgroundColor: colors.card }]}>
              <Text style={[styles.groundNum, { color: GROUNDING[groundStep].color, fontFamily: fonts.extraBold }]}>
                {GROUNDING[groundStep].num}
              </Text>
              <Ionicons name={GROUNDING[groundStep].icon} size={32} color={GROUNDING[groundStep].color} />
              <Text style={[styles.groundSense, { color: colors.foreground, fontFamily: fonts.bold }]}>
                Name {GROUNDING[groundStep].num} {GROUNDING[groundStep].sense}
              </Text>
            </View>

            <View style={styles.dots}>
              {GROUNDING.map((g, i) => (
                <View key={i} style={[styles.dot, { backgroundColor: i <= groundStep ? g.color : colors.border, width: i === groundStep ? 20 : 8 }]} />
              ))}
            </View>

            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                if (groundStep < GROUNDING.length - 1) {
                  setGroundStep((s) => s + 1);
                } else {
                  back();
                }
              }}
              style={[styles.actionBtn, { backgroundColor: GROUNDING[groundStep].color, borderRadius: colors.radius }]}
            >
              <Text style={[styles.actionBtnText, { fontFamily: fonts.bold }]}>
                {groundStep < GROUNDING.length - 1 ? "Next" : "I'm grounded"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {mode === "affirmations" && (
          <View style={styles.centeredView}>
            <Text style={[styles.modeTitle, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Power Up</Text>
            <Text style={[styles.modeSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>
              Read it. Feel it. Believe it.
            </Text>

            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setAffIdx((i) => (i + 1) % AFFIRMATIONS.length);
              }}
              activeOpacity={0.85}
              style={[styles.affCard, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: colors.radius, backgroundColor: colors.card }]}
            >
              <Text style={[styles.affText, { color: colors.foreground, fontFamily: fonts.extraBold }]}>
                "{AFFIRMATIONS[affIdx]}"
              </Text>
              <Text style={[styles.tapHint, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>
                Tap for next
              </Text>
            </TouchableOpacity>

            <View style={styles.dots}>
              {AFFIRMATIONS.map((_, i) => (
                <View key={i} style={[styles.dot, { backgroundColor: i === affIdx ? colors.primary : colors.border, width: i === affIdx ? 20 : 8 }]} />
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
  headerTitle: { fontSize: 16 },
  scroll: { paddingHorizontal: 24, paddingTop: 28 },
  pageTitle: { fontSize: 34, letterSpacing: -1, lineHeight: 40, marginBottom: 12 },
  pageSub: { fontSize: 14, lineHeight: 20, marginBottom: 28 },
  optionRow: { flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 18, borderBottomWidth: StyleSheet.hairlineWidth },
  optIcon: { width: 46, height: 46, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  optTitle: { fontSize: 15, marginBottom: 3 },
  optSub: { fontSize: 13 },
  centeredView: { alignItems: "center", gap: 20, paddingTop: 8 },
  modeTitle: { fontSize: 28, letterSpacing: -0.5 },
  modeSub: { fontSize: 14, textAlign: "center" },
  breathingWrap: { paddingVertical: 16 },
  groundCard: { alignItems: "center", padding: 40, gap: 16, width: "100%" },
  groundNum: { fontSize: 60, letterSpacing: -2, lineHeight: 64 },
  groundSense: { fontSize: 17, textAlign: "center", lineHeight: 24 },
  dots: { flexDirection: "row", gap: 6 },
  dot: { height: 8, borderRadius: 4 },
  actionBtn: { paddingHorizontal: 40, paddingVertical: 14 },
  actionBtnText: { fontSize: 15, color: "#fff" },
  affCard: { padding: 36, width: "100%", alignItems: "center", gap: 16 },
  affText: { fontSize: 22, textAlign: "center", lineHeight: 32 },
  tapHint: { fontSize: 12 },
});
