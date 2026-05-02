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

import { AvatarCard } from "@/components/AvatarCard";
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
  const activeVersion = versions.find((v) => v.id === activeVersionId);

  const handleActivate = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setActiveVersion(id);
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
          Versions of You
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
        <Text style={[styles.intro, { color: colors.mutedForeground }]}>
          Choose which version of yourself to channel today. Each version activates a different mindset and mission set.
        </Text>

        {activeVersion && (
          <View
            style={[
              styles.activeBanner,
              {
                backgroundColor: colors.primary + "15",
                borderRadius: colors.radius,
                borderColor: colors.primary + "40",
                borderWidth: 1,
              },
            ]}
          >
            <Ionicons name="flash" size={18} color={colors.primary} />
            <Text style={[styles.activeBannerText, { color: colors.primary }]}>
              {activeVersion.name} is active today
            </Text>
          </View>
        )}

        {versions.map((version) => (
          <AvatarCard
            key={version.id}
            version={version}
            active={activeVersionId === version.id}
            onPress={() => handleActivate(version.id)}
          />
        ))}

        <Text style={[styles.note, { color: colors.mutedForeground }]}>
          Tap a version to activate it. You can switch versions daily.
        </Text>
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
  scroll: { paddingHorizontal: 20, paddingTop: 20 },
  intro: { fontSize: 14, lineHeight: 20, marginBottom: 20 },
  activeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    marginBottom: 16,
  },
  activeBannerText: { fontSize: 14, fontWeight: "600" },
  note: { fontSize: 13, textAlign: "center", marginTop: 8, lineHeight: 18 },
});
