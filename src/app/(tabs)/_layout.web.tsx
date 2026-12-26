import { BottomTabBar, type BottomTabBarProps } from "@/components/layout";
import { MainTabsShell } from "@/components/layout/navigation/MainTabsShell";
import { Tabs } from "expo-router/js-tabs";

function renderBottomTabBar(props: BottomTabBarProps) {
  return <BottomTabBar {...props} />;
}

export default function MainWebLayout() {
  return (
    <MainTabsShell>
      <Tabs
        backBehavior="history"
        screenOptions={{ headerShown: false, animation: "none" }}
        tabBar={renderBottomTabBar}
      >
        <Tabs.Screen name="home" />
        <Tabs.Screen name="categories" />
        <Tabs.Screen name="cart" />
        <Tabs.Screen name="orders" />
        <Tabs.Screen name="profile" />
      </Tabs>
    </MainTabsShell>
  );
}
