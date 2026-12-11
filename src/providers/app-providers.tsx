// Gom QueryClient, SafeArea, Gesture...
import { AppToast } from "@/components/common/AppToast";
import { posthog } from "@/config/posthog";
import { queryClient } from "@/lib/query-client";
import { ThemeProvider } from "@/providers/theme-provider";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { QueryClientProvider } from "@tanstack/react-query";
import { PostHogProvider } from "posthog-react-native";
import type { PropsWithChildren } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export function AppProviders({ children }: PropsWithChildren) {
  const appTree = (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <BottomSheetModalProvider>{children}</BottomSheetModalProvider>
        <AppToast />
      </ThemeProvider>
    </QueryClientProvider>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {posthog ? (
        // Screens are tracked manually (Expo Router), so screen autocapture is off.
        <PostHogProvider client={posthog} autocapture={{ captureScreens: false }}>
          {appTree}
        </PostHogProvider>
      ) : (
        appTree
      )}
    </GestureHandlerRootView>
  );
}
