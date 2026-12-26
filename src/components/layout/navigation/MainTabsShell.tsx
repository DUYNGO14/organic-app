import { CampaignPlacement } from "@/features/campaigns";
import { usePathname } from "expo-router";
import type { PropsWithChildren } from "react";
import { useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppHeader } from "@/components/layout/AppHeader";
import { AppHeaderScope } from "@/components/layout/AppHeader/header-context";

export function MainTabsShell({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const frameStyle = { paddingHorizontal: width >= 640 ? 8 : 0 };
  return (
    <View className="flex-1 bg-canvas">
      <SafeAreaView className="bg-surface" edges={["top", "left", "right"]}>
        <View className="w-full max-w-[1000px] self-center" style={frameStyle}>
          <AppHeader />
        </View>
      </SafeAreaView>
      <AppHeaderScope value={true}>
        <SafeAreaView className="flex-1" edges={["left", "right"]}>
          <View className="w-full max-w-[1000px] flex-1 self-center" style={frameStyle}>
            {children}
          </View>
        </SafeAreaView>
      </AppHeaderScope>
      {pathname !== "/home" ? <CampaignPlacement /> : null}
    </View>
  );
}
