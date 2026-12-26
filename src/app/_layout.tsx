import { RootNavigator } from "@/components/layout/navigation/root-navigator";
import { SellerStatusBootstrap } from "@/features/seller";
import { SessionErrorScreen, useSessionBootstrap } from "@/features/auth";
import { getErrorMessage } from "@/lib/api-error";
import { useAppColors } from "@/hooks/use-app-colors";
import { VoucherReminderResponseListener } from "@/features/vouchers";
import { useLanguageBootstrap } from "@/localization/use-language-bootstrap";
import { AppProviders } from "@/providers/app-providers";
import { ServerErrorScreen } from "@/features/errors";
import { useAppStore } from "@/stores/app-store";
import { useFonts } from "expo-font";
import { usePathname, useSegments, type ErrorBoundaryProps } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef } from "react";
import { View } from "react-native";
import "../../global.css";

void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ fade: false, duration: 0 });

export default function RootLayout() {
  return (
    <AppProviders>
      <SellerStatusBootstrap />
      <VoucherReminderResponseListener />
      <AppStartup />
    </AppProviders>
  );
}

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <ServerErrorScreen onRetry={retry} />;
}

function AppStartup() {
  const pathname = usePathname();
  const segments = useSegments();
  const colors = useAppColors();
  const backgroundColor = segments[0] === "(auth)"
    ? colors.authBackgroundColors[5]
    : colors.canvas;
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
      !fontsReady ||
      !isLanguageReady ||
      isLoading ||
      !isThemeHydrated ||
      (pathname === "/" && !error)
    )
      return;

    const frame = requestAnimationFrame(() => {
      if (nativeSplashHidden.current) return;
      SplashScreen.hide();
      nativeSplashHidden.current = true;
    });
    return () => cancelAnimationFrame(frame);
  }, [
    fontsReady,
    isLanguageReady,
    isLoading,
    isThemeHydrated,
    pathname,
    error,
  ]);

  return (
    <View style={{ flex: 1, backgroundColor }} collapsable={false}>
      {fontsReady && isLanguageReady && !isLoading ? (
        error ? (
          <SessionErrorScreen
            message={getErrorMessage(error)}
            onRetry={retry}
            isRetrying={isRetrying}
            onContinueAsGuest={() => void discard()}
          />
        ) : (
          <RootNavigator
            loginRequired={loginRequired}
            acknowledgeLogin={acknowledgeLogin}
          />
        )
      ) : null}
    </View>
  );
}
