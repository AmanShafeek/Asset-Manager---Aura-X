import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";

import { fonts } from "@/constants/typography";
import { useColors } from "@/hooks/useColors";

type Phase = "inhale" | "hold" | "exhale" | "rest";

const PHASES: { phase: Phase; duration: number; label: string }[] = [
  { phase: "inhale", duration: 4000, label: "Breathe In" },
  { phase: "hold", duration: 4000, label: "Hold" },
  { phase: "exhale", duration: 6000, label: "Breathe Out" },
  { phase: "rest", duration: 2000, label: "Rest" },
];

interface BreathingCircleProps {
  active: boolean;
}

export function BreathingCircle({ active }: BreathingCircleProps) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0.3)).current;
  const phaseIndex = useRef(0);
  const [currentLabel, setCurrentLabel] = React.useState("Breathe In");
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (!active) {
      animRef.current?.stop();
      Animated.timing(scale, { toValue: 0.6, duration: 400, useNativeDriver: true, easing: Easing.out(Easing.ease) }).start();
      Animated.timing(opacity, { toValue: 0.3, duration: 400, useNativeDriver: true }).start();
      return;
    }

    let cancelled = false;

    const runCycle = () => {
      if (cancelled) return;
      const phase = PHASES[phaseIndex.current % PHASES.length];
      setCurrentLabel(phase.label);

      const toScale = (phase.phase === "inhale" || phase.phase === "hold") ? 1.0 : 0.6;
      const toOpacity = (phase.phase === "inhale" || phase.phase === "hold") ? 0.9 : 0.3;

      const anim = Animated.parallel([
        Animated.timing(scale, { toValue: toScale, duration: phase.duration, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        Animated.timing(opacity, { toValue: toOpacity, duration: phase.duration, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
      ]);
      animRef.current = anim;
      anim.start(({ finished }) => {
        if (finished && !cancelled) { phaseIndex.current += 1; runCycle(); }
      });
    };

    runCycle();
    return () => { cancelled = true; animRef.current?.stop(); };
  }, [active]);

  return (
    <View style={styles.container}>
      <View style={styles.outerRing}>
        <Animated.View style={[styles.ring2, { transform: [{ scale }], opacity: Animated.multiply(opacity, 0.35), backgroundColor: colors.neonGreen + "20", borderColor: colors.neonGreen + "30" }]} />
        <Animated.View style={[styles.ring1, { transform: [{ scale }], opacity: Animated.multiply(opacity, 0.55), backgroundColor: colors.neonGreen + "14", borderColor: colors.neonGreen + "50" }]} />
        <Animated.View style={[styles.circle, { transform: [{ scale }], opacity, backgroundColor: colors.neonGreen }]} />
      </View>
      <Text style={[styles.label, { color: colors.foreground, fontFamily: fonts.extraBold }]}>{currentLabel}</Text>
      <Text style={[styles.hint, { color: colors.mutedForeground, fontFamily: fonts.semiBold }]}>4 · 4 · 6 · 2 box breathing</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", gap: 24 },
  outerRing: { width: 200, height: 200, alignItems: "center", justifyContent: "center" },
  ring2: { position: "absolute", width: 200, height: 200, borderRadius: 100, borderWidth: 1 },
  ring1: { position: "absolute", width: 155, height: 155, borderRadius: 78, borderWidth: 1 },
  circle: { width: 96, height: 96, borderRadius: 48 },
  label: { fontSize: 24, letterSpacing: 1 },
  hint: { fontSize: 13 },
});
