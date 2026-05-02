import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function VersionsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const { versions, activeVersionId, setActiveVersion } = useApp();
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;
  const active = versions.find((v) => v.id === activeVersionId);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Versions</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>
          Who are you{"\n"}today?
        </Text>
        <Text style={[styles.pageSub, { color: colors.mutedForeground }]}>
          Choose a version to channel. Each activates a different mindset.
        </Text>

        {active && (
          <View style={[styles.activeBanner, { backgroundColor: colors.primary + "12", borderColor: colors.primary + "30", borderWidth: StyleSheet.hairlineWidth, borderRadius: colors.radius }]}>
            <View style={[styles.activeDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.activeBannerText, { color: colors.primary }]}>
              {active.name} is active
            </Text>
          </View>
        )}

        {versions.map((v) => {
          const isActive = activeVersionId === v.id;
          return (
            <TouchableOpacity
              key={v.id}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setActiveVersion(v.id);
              }}
              activeOpacity={0.75}
              style={[
                styles.versionRow,
                {
                  borderBottomColor: colors.border,
                  backgroundColor: isActive ? colors.primary + "08" : "transparent",
                },
              ]}
            >
              <View style={[styles.versionAvatar, { backgroundColor: v.gradientColors[0] + "20", borderColor: v.gradientColors[0] + (isActive ? "80" : "30"), borderWidth: isActive ? 1.5 : 1 }]}>
                <Text style={[styles.versionInitial, { color: v.gradientColors[0] }]}>
                  {v.name.charAt(0)}
                </Text>
              </View>
              <View style={styles.versionText}>
                <Text style={[styles.versionName, { color: isActive ? colors.primary : colors.foreground }]}>
                  {v.name}
                </Text>
                <Text style={[styles.versionTagline, { color: colors.mutedForeground }]}>
                  {v.tagline}
                </Text>
                <View style={styles.traitRow}>
                  {v.traits.slice(0, 3).map((t) => (
                    <Text key={t} style={[styles.trait, { color: v.gradientColors[0], borderColor: v.gradientColors[0] + "40", borderWidth: StyleSheet.hairlineWidth, borderRadius: 6 }]}>
                      {t}
                    </Text>
                  ))}
                </View>
              </View>
              {isActive ? (
                <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
              ) : (
                <View style={[styles.emptyCheck, { borderColor: colors.border }]} />
              )}
            </TouchableOpacity>
          );
        })}

        <Text style={[styles.note, { color: colors.mutedForeground }]}>
          Switch versions daily to train different aspects of your personality.
        </Text>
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
  pageTitle: { fontSize: 30, fontWeight: "800", letterSpacing: -0.8, lineHeight: 36, marginBottom: 10 },
  pageSub: { fontSize: 14, lineHeight: 20, marginBottom: 24 },
  activeBanner: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, marginBottom: 20 },
  activeDot: { width: 7, height: 7, borderRadius: 4 },
  activeBannerText: { fontSize: 13, fontWeight: "600" },
  versionRow: { flexDirection: "row", alignItems: "center", paddingVertical: 18, gap: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  versionAvatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  versionInitial: { fontSize: 20, fontWeight: "700" },
  versionText: { flex: 1, gap: 4 },
  versionName: { fontSize: 15, fontWeight: "700" },
  versionTagline: { fontSize: 13 },
  traitRow: { flexDirection: "row", gap: 6, marginTop: 4 },
  trait: { fontSize: 11, fontWeight: "600", paddingHorizontal: 7, paddingVertical: 2 },
  emptyCheck: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5 },
  note: { fontSize: 12, textAlign: "center", marginTop: 24, lineHeight: 18 },
});
