import { PrimaryBtn } from "@/components/common";
import { StartupSplash } from "@/components/layout/StartupSplash";
import {
  resumePendingMemberAction,
  useAuthStore,
  useSessionBootstrap,
} from "@/features/auth";
import { getErrorMessage } from "@/lib/api-error";
import { i18n } from "@/localization";
import { useLanguageBootstrap } from "@/localization/use-language-bootstrap";
import { AppProviders } from "@/providers/app-providers";
import { useAppStore } from "@/stores/app-store";
import { useFonts } from "expo-font";
import { router, Stack, usePathname, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useColorScheme } from "nativewind";
import "../../global.css";

void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ fade: false, duration: 0 });

const shouldShowStartupSplash = __DEV__;

export default function RootLayout() {
  return (
    <AppProviders>
      <AppStartup />
    </AppProviders>
  );
}

function AppStartup() {
  const { t } = useTranslation(undefined, { i18n, useSuspense: false });
  const pathname = usePathname();
  const isLanguageReady = useLanguageBootstrap();
  const {
    isLoading,
    error,
    retry,
    discard,
    isRetrying,
    loginRequired,
    acknowledgeLogin,
  } = useSessionBootstrap();
  const isThemeHydrated = useAppStore((state) => state.isThemeHydrated);
  const nativeSplashHidden = useRef(false);
  const [splashComplete, setSplashComplete] = useState(false);
  const [startupComplete, setStartupComplete] = useState(false);
  const [fontsLoaded, fontError] = useFonts([
    {
      fontFamily: "BeVietnamPro",
      fontDefinitions: [
        {
          path: require("../../assets/fonts/BeVietnamPro-Regular.ttf"),
          weight: 400,
        },
        {
          path: require("../../assets/fonts/BeVietnamPro-Medium.ttf"),
          weight: 500,
        },
        {
          path: require("../../assets/fonts/BeVietnamPro-SemiBold.ttf"),
          weight: 600,
        },
        {
          path: require("../../assets/fonts/BeVietnamPro-Bold.ttf"),
          weight: 700,
        },
      ],
    },
  ]);

  const fontsReady = fontsLoaded || Boolean(fontError);

  useEffect(() => {
    if (
      startupComplete ||
      !fontsReady ||
      !isLanguageReady ||
      isLoading ||
      !isThemeHydrated ||
      (pathname === "/" && !error)
    )
      return;

    if (!shouldShowStartupSplash) {
      handOffSplash();
      return;
    }

    if (!splashComplete) return;
    const frame = requestAnimationFrame(() => setStartupComplete(true));
    return () => cancelAnimationFrame(frame);
  }, [
    startupComplete,
    splashComplete,
    fontsReady,
    isLanguageReady,
    isLoading,
    isThemeHydrated,
    pathname,
    error,
  ]);

  function handOffSplash() {
    if (nativeSplashHidden.current) return;
    SplashScreen.hide();
    nativeSplashHidden.current = true;
  }

  const completeSplash = useCallback(() => setSplashComplete(true), []);

  return (
    <View className="flex-1 bg-canvas" collapsable={false}>
      {fontsReady && isLanguageReady && !isLoading ? (
        error ? (
          <SafeAreaView className="flex-1 justify-center gap-4 bg-canvas px-6">
            <Text
              accessibilityRole="alert"
              className="font-vietnam text-body-md text-ink"
            >
              {getErrorMessage(error)}
            </Text>
            <PrimaryBtn
              title={t("auth.retrySession")}
              onPress={retry}
              loading={isRetrying}
            />
            <PrimaryBtn
              title={t("auth.continueAsGuest")}
              onPress={() => void discard()}
              variant="ghost"
            />
          </SafeAreaView>
        ) : (
          <AuthNavigator
            loginRequired={loginRequired}
            acknowledgeLogin={acknowledgeLogin}
          />
        )
      ) : null}
      {shouldShowStartupSplash && !startupComplete ? (
        <StartupSplash
          fontsReady={fontsReady}
          onReady={handOffSplash}
          onComplete={completeSplash}
        />
      ) : null}
    </View>
  );
}

function AuthNavigator({
  loginRequired,
  acknowledgeLogin,
}: {
  loginRequired: boolean;
  acknowledgeLogin: () => void;
}) {
  const { colorScheme } = useColorScheme();
  const session = useAuthStore((state) => state.session);
  const segments = useSegments();
  const hasCompletedOnboarding = useAuthStore(
    (state) => state.hasCompletedOnboarding,
  );

  const inAuthFlow = segments[0] === "(auth)";
  useEffect(() => {
    if (!loginRequired || session) return;
    router.replace("/(auth)/login");
    acknowledgeLogin();
  }, [acknowledgeLogin, loginRequired, session]);
  useEffect(() => {
    if (session && !inAuthFlow) resumePendingMemberAction();
  }, [session, inAuthFlow]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(product)" />
      <Stack.Screen name="legal" />
      <Stack.Screen name="scan-qr" />
      <Stack.Screen name="search" />
      <Stack.Screen name="cart" />
      <Stack.Screen
        name="address-book"
        options={{
          presentation: "transparentModal",
          animation: "none",
          gestureEnabled: false,
          contentStyle: { backgroundColor: "transparent" },
        }}
      />
      <Stack.Screen name="notifications" />
      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={!session && !hasCompletedOnboarding}>
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>
      <Stack.Screen name="index" />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}
