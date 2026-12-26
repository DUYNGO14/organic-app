import { AndroidBottomTabBar } from "@/components/layout/BottomBar/AndroidBottomTabBar";
import { AndroidTabBlurProvider } from "@/components/layout/BottomBar/AndroidTabBlurContext";
import { MainTabsShell } from "@/components/layout/navigation/MainTabsShell";
import { Tabs } from "expo-router/js-tabs";
import { useReducedMotion } from "react-native-reanimated";

export default function MainAndroidLayout() {
  const reducedMotion = useReducedMotion();
  return (
    <AndroidTabBlurProvider>
      <MainTabsShell>
        <Tabs
          activityEnabled
          backBehavior="history"
          screenOptions={{ headerShown: false, animation: reducedMotion ? "none" : "fade" }}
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
