import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fonts } from "@/constants/typography";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const GOALS = ["Job interviews", "First dates", "Public speaking", "Making friends"];
const ANXIETY = [1, 2, 3, 4, 5];

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();
  const [name, setName] = useState("Legend");
  const [goal, setGoal] = useState("Public speaking");
  const [anxiety, setAnxiety] = useState(2);

  const plan = useMemo(() => {
    if (anxiety >= 4) return "Calm-first plan";
    if (goal === "Job interviews") return "Interview domination plan";
    if (goal === "First dates") return "Charm & confidence plan";
    return "30-day charisma plan";
  }, [goal, anxiety]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 16 }]}> 
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Your plan starts here</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>3 questions. Instant personalized path.</Text>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>What should we call you?</Text>
          <View style={styles.chips}>
            {['Legend', 'Boss', 'Star'].map((n) => (
              <TouchableOpacity key={n} onPress={() => setName(n)} style={[styles.chip, { borderColor: name === n ? colors.primary : colors.border, backgroundColor: name === n ? colors.primary + '18' : 'transparent' }]}>
                <Text style={[styles.chipText, { color: colors.foreground, fontFamily: fonts.bold }]}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>Main goal</Text>
          <View style={styles.chips}>
            {GOALS.map((g) => (
              <TouchableOpacity key={g} onPress={() => setGoal(g)} style={[styles.chip, { borderColor: goal === g ? colors.neonPink : colors.border, backgroundColor: goal === g ? colors.neonPink + '16' : 'transparent' }]}>
                <Text style={[styles.chipText, { color: colors.foreground, fontFamily: fonts.bold }]}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: fonts.bold }]}>Social anxiety level</Text>
          <View style={styles.anxietyRow}>
            {ANXIETY.map((a) => (
              <TouchableOpacity key={a} onPress={() => setAnxiety(a)} style={[styles.num, { borderColor: anxiety === a ? colors.neonCyan : colors.border, backgroundColor: anxiety === a ? colors.neonCyan + '18' : 'transparent' }]}>
                <Text style={[styles.numText, { color: colors.foreground, fontFamily: fonts.extraBold }]}>{a}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.preview, { borderColor: colors.primary + '28' }]}>
          <LinearGradient colors={[colors.primary + '18', colors.neonPink + '10']} style={StyleSheet.absoluteFill} />
          <Text style={[styles.previewTop, { color: colors.primary, fontFamily: fonts.extraBold }]}>Personalized for {name}</Text>
          <Text style={[styles.previewMain, { color: colors.foreground, fontFamily: fonts.extraBold }]}>{plan}</Text>
          <Text style={[styles.previewSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>We’ll bias missions, coaching, and feedback toward your goal.</Text>
        </View>

        <TouchableOpacity onPress={() => { completeOnboarding({ name, goals: [goal], anxietyLevel: anxiety }); router.replace('/'); }} style={styles.button}>
          <LinearGradient colors={[colors.primary, colors.neonPink]} style={StyleSheet.absoluteFill} />
          <Text style={[styles.buttonText, { fontFamily: fonts.extraBold }]}>Build my plan</Text>
          <Ionicons name="arrow-forward" size={16} color="#fff" />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 22, paddingBottom: 60, gap: 14 },
  title: { fontSize: 34, letterSpacing: -1 },
  sub: { fontSize: 14, marginBottom: 10 },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 18, padding: 16, gap: 12 },
  label: { fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 14, borderWidth: 1 },
  chipText: { fontSize: 13 },
  anxietyRow: { flexDirection: 'row', gap: 10 },
  num: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  numText: { fontSize: 16 },
  preview: { borderWidth: 1, borderRadius: 20, padding: 18, gap: 8, overflow: 'hidden' },
  previewTop: { fontSize: 12 },
  previewMain: { fontSize: 20, letterSpacing: -0.4 },
  previewSub: { fontSize: 13, lineHeight: 18 },
  button: { height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, overflow: 'hidden', marginTop: 8 },
  buttonText: { color: '#fff', fontSize: 15 },
});
