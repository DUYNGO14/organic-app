import { useAuthStore } from "@/features/auth/public";
import { Stack } from "expo-router";

export default function Layout() {
  const session = useAuthStore((state) => state.session);
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="support-center" />
      <Stack.Protected guard={Boolean(session)} redirectTo="/(tabs)/home">
        <Stack.Screen name="account-security" />
      </Stack.Protected>
    </Stack>
  );
}
