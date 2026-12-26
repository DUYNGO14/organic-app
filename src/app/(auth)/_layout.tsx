import { EmailVerificationProvider } from "@/features/auth";
import { useAuthStore, clearPendingMemberAction } from "@/features/auth/public";
import { useAppColors } from "@/hooks/use-app-colors";
import { Stack } from "expo-router";
import { useEffect } from "react";

export const unstable_settings = { anchor: "login" };

export default function AuthLayout() {
  const colors = useAppColors();
  useEffect(() => () => {
    if (!useAuthStore.getState().session) clearPendingMemberAction();
  }, []);

  return (
    <EmailVerificationProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.authBackgroundColors[5] },
        }}
      />
    </EmailVerificationProvider>
  );
}
