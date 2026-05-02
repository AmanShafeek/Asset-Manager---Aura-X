import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";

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
  const phaseLabel = useRef(new Animated.Value(0)).current;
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

      let toScale = 0.6;
      let toOpacity = 0.3;
      if (phase.phase === "inhale") { toScale = 1.0; toOpacity = 0.9; }
      else if (phase.phase === "hold") { toScale = 1.0; toOpacity = 0.9; }
      else if (phase.phase === "exhale") { toScale = 0.6; toOpacity = 0.3; }
      else { toScale = 0.6; toOpacity = 0.3; }

      const anim = Animated.parallel([
        Animated.timing(scale, {
          toValue: toScale,
          duration: phase.duration,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(opacity, {
          toValue: toOpacity,
          duration: phase.duration,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
      ]);
      animRef.current = anim;
      anim.start(({ finished }) => {
        if (finished && !cancelled) {
          phaseIndex.current += 1;
          runCycle();
        }
      });
    };

    runCycle();
    return () => { cancelled = true; animRef.current?.stop(); };
  }, [active]);

  return (
    <View style={styles.container}>
      <View style={styles.outerRing}>
        <Animated.View
          style={[
            styles.ring2,
            {
              transform: [{ scale }],
              opacity: Animated.multiply(opacity, 0.4),
              backgroundColor: colors.primary + "30",
              borderColor: colors.primary + "40",
            },
          ]}
        />
        <Animated.View
          style={[
            styles.ring1,
            {
              transform: [{ scale }],
              opacity: Animated.multiply(opacity, 0.6),
              backgroundColor: colors.primary + "20",
              borderColor: colors.primary + "60",
            },
          ]}
        />
        <Animated.View
          style={[
            styles.circle,
            {
              transform: [{ scale }],
              opacity,
              backgroundColor: colors.primary,
              shadowColor: colors.primary,
            },
          ]}
        />
      </View>
      <Text style={[styles.label, { color: colors.foreground }]}>
        {currentLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 32,
  },
  outerRing: {
    width: 200,
    height: 200,
    alignItems: "center",
    justifyContent: "center",
  },
  ring2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
  },
  ring1: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
  },
  circle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  label: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
});
