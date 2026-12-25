import { AndroidBottomTabBar } from "@/components/layout/BottomBar/AndroidBottomTabBar";
import { AndroidTabBlurProvider } from "@/components/layout/BottomBar/AndroidTabBlurContext";
import { MainTabsShell } from "@/components/layout/MainTabsShell";
import { Tabs } from "expo-router/js-tabs";

export default function MainAndroidLayout() {
  return (
    <AndroidTabBlurProvider>
      <MainTabsShell>
        <Tabs
          backBehavior="history"
          screenOptions={{ headerShown: false, animation: "none" }}
          tabBar={(props) => <AndroidBottomTabBar {...props} />}
        >
          <Tabs.Screen name="home" />
          <Tabs.Screen name="categories" />
          <Tabs.Screen name="cart" />
          <Tabs.Screen name="orders" />
          <Tabs.Screen name="profile" />
        </Tabs>
      </MainTabsShell>
    </AndroidTabBlurProvider>
  );
}
