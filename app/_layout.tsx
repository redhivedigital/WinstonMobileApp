import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFrameworkReady } from "@/hooks/useFrameworkReady";
import * as ExpoSplashScreen from "expo-splash-screen"; // Fixed: Namespace import
import { ThemeProvider } from "@/contexts/ThemeContext";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { UIManager } from "react-native"; // For inspector disable
import { SafeAreaProvider } from "react-native-safe-area-context";
// import { SplashScreen } from '@/components/SplashScreen'; // Uncomment if you want custom splash over native

// Prevent native splash from auto-hiding (must be called early)
ExpoSplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useFrameworkReady();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Disable inspector on startup (dev-only, safe type cast)
    if (__DEV__ && (UIManager as any).setElementInspectorEnabled) {
      (UIManager as any).setElementInspectorEnabled(false);
    }

    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!showSplash) {
      // Hide native splash once JS app is ready to render
      ExpoSplashScreen.hideAsync();
    }
  }, [showSplash]);

  if (showSplash) {
    // Show only native splash (JS UI blocked)
    return null;
    // Or: return <SplashScreen />; // If you want custom JS splash over native
  }

  return (

    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
