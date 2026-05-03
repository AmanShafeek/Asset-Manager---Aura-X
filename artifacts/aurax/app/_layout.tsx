import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/nunito";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { Platform, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AppProvider } from "@/context/AppContext";

SplashScreen.preventAutoHideAsync();
const queryClient = new QueryClient();

if (Platform.OS === "web") {
  const style = document.createElement("style");
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap');
    * { font-family: 'Nunito', -apple-system, BlinkMacSystemFont, sans-serif !important; box-sizing: border-box; }
    html, body, #root { height: 100%; background: #06060A; }
  `;
  document.head.appendChild(style);
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  useEffect(() => { if (fontsLoaded || fontError) SplashScreen.hideAsync(); }, [fontsLoaded, fontError]);
  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={styles.root}>
            <KeyboardProvider>
              <AppProvider>
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="onboarding" options={{ headerShown: false, animation: "fade" }} />
                  <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                  <Stack.Screen name="scan"     options={{ headerShown: false, presentation: "modal", animation: "slide_from_bottom" }} />
                  <Stack.Screen name="versions" options={{ headerShown: false, presentation: "modal", animation: "slide_from_bottom" }} />
                  <Stack.Screen name="anxiety"  options={{ headerShown: false, presentation: "modal", animation: "slide_from_bottom" }} />
                  <Stack.Screen name="camera"   options={{ headerShown: false, presentation: "modal", animation: "slide_from_bottom" }} />
                  <Stack.Screen name="paywall"  options={{ headerShown: false, presentation: "modal", animation: "slide_from_bottom" }} />
                </Stack>
              </AppProvider>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: "#06060A" } });
