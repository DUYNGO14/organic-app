import { resumePendingMemberAction, useAuthStore } from "@/features/auth/public";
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
  const inAuthFlow = segments[0] === "(auth)";
  const authBottom = colors.authBackgroundColors[5];
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(
      inAuthFlow ? authBottom : colors.canvas,
    );
  }, [authBottom, colors.canvas, inAuthFlow]);

  const hasCompletedOnboarding = useAuthStore(
    (state) => state.hasCompletedOnboarding,
  );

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
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(product)" />
        <Stack.Screen name="legal" />
        <Stack.Screen name="(marketplace)" />
        <Stack.Screen name="(campaigns)" />
        <Stack.Screen name="(account)" />
        <Stack.Screen name="(notifications)" />
        <Stack.Screen name="(orders)" />
        <Stack.Screen name="(cart)" />
        <Stack.Screen
          name="(cart-overlays)"
          options={{
            presentation: "transparentModal",
            animation: "none",
            gestureEnabled: false,
            contentStyle: { backgroundColor: "transparent" },
          }}
        />
        <Stack.Protected guard={Boolean(session)}>
          <Stack.Screen name="(seller)" />
          <Stack.Screen name="(vouchers)" />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen
            name="(auth)"
            options={{ contentStyle: { backgroundColor: authBottom } }}
          />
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
