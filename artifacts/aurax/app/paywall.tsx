import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fonts } from "@/constants/typography";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const FEATURES = [
  "Unlimited practice sessions",
  "Full charisma breakdown",
  "Personalized 30/60/90-day plan",
  "Advanced AI coaching",
];

export default function PaywallScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, togglePro } = useApp();

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 16 }]}> 
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: fonts.extraBold }]}>Go Pro</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>Unlock the app people obsess over.</Text>

        <View style={[styles.hero, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <LinearGradient colors={[colors.primary + '20', colors.neonPink + '10']} style={StyleSheet.absoluteFill} />
          <Text style={[styles.price, { color: colors.foreground, fontFamily: fonts.extraBold }]}>$19.99/mo</Text>
          <Text style={[styles.heroSub, { color: colors.mutedForeground, fontFamily: fonts.regular }]}>Built for serious confidence upgrades.</Text>
        </View>

        {FEATURES.map((f) => (
          <View key={f} style={[styles.feature, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <Ionicons name="checkmark-circle" size={18} color={colors.neonGreen} />
            <Text style={[styles.featureText, { color: colors.foreground, fontFamily: fonts.semiBold }]}>{f}</Text>
          </View>
        ))}

        <TouchableOpacity onPress={() => { togglePro(); router.back(); }} style={styles.cta}>
          <LinearGradient colors={[colors.primary, colors.neonPink]} style={StyleSheet.absoluteFill} />
          <Text style={[styles.ctaText, { fontFamily: fonts.extraBold }]}>{user.pro ? 'Manage Pro' : 'Start Pro trial'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 22, paddingBottom: 60, gap: 12 },
  title: { fontSize: 34, letterSpacing: -1 },
  sub: { fontSize: 14, marginBottom: 10 },
  hero: { borderWidth: 1, borderRadius: 20, padding: 20, overflow: 'hidden', gap: 6 },
  price: { fontSize: 30, letterSpacing: -1 },
  heroSub: { fontSize: 13 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderWidth: 1, borderRadius: 14 },
  featureText: { fontSize: 14 },
  cta: { height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginTop: 8 },
  ctaText: { color: '#fff', fontSize: 15 },
});
