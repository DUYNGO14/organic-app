import { IosGlassTabBar } from "@/components/layout/BottomBar/ios-glass-tab-bar";
import { MainTabsShell } from "@/components/layout/navigation/MainTabsShell";
import { Tabs } from "expo-router/js-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function LegacyIosTabs() {
  const insets = useSafeAreaInsets();
  return (
    <MainTabsShell>
      <Tabs activityEnabled backBehavior="history"
        screenOptions={{ headerShown: false, animation: "none", sceneStyle: { paddingBottom: insets.bottom } }}
        tabBar={(props) => <IosGlassTabBar {...props} />}>
        <Tabs.Screen name="home" />
        <Tabs.Screen name="categories" />
        <Tabs.Screen name="cart" options={{ sceneStyle: { paddingBottom: 76 } }} />
        <Tabs.Screen name="orders" />
        <Tabs.Screen name="profile" />
      </Tabs>
    </MainTabsShell>
  );
}
