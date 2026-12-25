import { resumePendingMemberAction, useAuthStore } from "@/features/auth";
import { router, Stack, useSegments } from "expo-router";
import * as SystemUI from "expo-system-ui";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useAppColors } from "@/hooks/use-app-colors";

export function RootNavigator({
  loginRequired,
  acknowledgeLogin,
}: {
  loginRequired: boolean;
  acknowledgeLogin: () => void;
}) {
  const colors = useAppColors();
  const session = useAuthStore((state) => state.session);
  const segments = useSegments();
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(
      colors.canvas,
    );
  }, [colors.canvas]);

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
    <>
      <StatusBar style={colors.isDark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(product)" />
      <Stack.Screen name="legal" />
      <Stack.Screen name="scan-qr" />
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
      <Stack.Screen name="support-center" />
      <Stack.Screen name="checkout" />
      <Stack.Screen name="orders/[orderId]" />
      <Stack.Protected guard={Boolean(session)}>
        <Stack.Screen name="(seller)" />
        <Stack.Screen name="voucher-collection" />
        <Stack.Screen name="voucher-wallet" />
        <Stack.Screen name="account-security" />
        <Stack.Screen name="notification-settings" />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={!session && !hasCompletedOnboarding}>
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>
      <Stack.Screen name="index" />
      <Stack.Screen name="+not-found" />
      </Stack>
    </>
  );
}
