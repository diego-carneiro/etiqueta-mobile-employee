import { Stack, useRouter, useSegments } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState, useCallback } from "react";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  useFonts,
  Oxanium_600SemiBold,
  Oxanium_700Bold,
  Oxanium_800ExtraBold,
} from "@expo-google-fonts/oxanium";
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from "@expo-google-fonts/manrope";

import { queryClient } from "../src/api/queryClient";
import { authStorage } from "../src/api/authStorage";
import { useAppFocusRefetch } from "../src/api/appFocus";
import { endSession, onSessionEnded } from "../src/api/session";
import Splash from "./Splash";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const router = useRouter();
  const segments = useSegments();
  const [fontsLoaded, fontError] = useFonts({
    Oxanium_600SemiBold,
    Oxanium_700Bold,
    Oxanium_800ExtraBold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });
  // Se a fonte falhar, segue com a fonte do sistema em vez de travar no splash.
  const fontsReady = fontsLoaded || !!fontError;
  useAppFocusRefetch();

  // Sessão encerrada (401 da API ou "Sair"): volta para o login.
  useEffect(
    () => onSessionEnded(() => router.replace("/(auth)/login")),
    [router],
  );

  useEffect(() => {
    async function prepare() {
      try {
        await new Promise((resolve) => setTimeout(resolve, 800));
      } finally {
        setReady(true);
      }
    }

    prepare();
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }

    async function syncAuthWithRoute() {
      try {
        // Token vencido (sessionTimeout do login) conta como deslogado.
        const token = await authStorage.getValidToken();
        if (!token && (await authStorage.getToken())) {
          await endSession();
        }
        const isAuthenticated = !!token;
        const inAuthGroup = segments[0] === "(auth)";

        if (!isAuthenticated && !inAuthGroup) {
          router.replace("/(auth)/login");
          return;
        }

        if (isAuthenticated && inAuthGroup) {
          router.replace("/(tabs)/home");
          return;
        }
      } finally {
        setIsCheckingAuth(false);
      }
    }

    syncAuthWithRoute();
  }, [ready, segments, router]);

  const onLayoutRootView = useCallback(async () => {
    if (ready && !isCheckingAuth && fontsReady) {
      await SplashScreen.hideAsync();
    }
  }, [ready, isCheckingAuth, fontsReady]);

  if (!ready || isCheckingAuth || !fontsReady) {
    return <Splash />;
  }

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </QueryClientProvider>
    </View>
  );
}
