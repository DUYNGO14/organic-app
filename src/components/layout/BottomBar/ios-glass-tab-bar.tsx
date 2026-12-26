import type { BottomTabBarProps } from "@/components/layout/BottomBar";
import { IosGlassTabButton } from "@/components/layout/BottomBar/ios-glass-tab-button";
import { selectCartQuantity, useCartStore } from "@/features/cart/public";
import { useAppColors } from "@/hooks/use-app-colors";
import { BlurView } from "expo-blur";
import { ClipboardList, Grid2X2, House, ShoppingCart, UserRound } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const tabs = [
  { name: "home", label: "common.home", Icon: House },
  { name: "categories", label: "common.categories", Icon: Grid2X2 },
  { name: "cart", label: "common.cart", Icon: ShoppingCart },
  { name: "orders", label: "common.orders", Icon: ClipboardList },
  { name: "profile", label: "common.me", Icon: UserRound },
];

export function IosGlassTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const quantity = useCartStore(selectCartQuantity);
  const activeName = state.routes[state.index]?.name;
  return (
    <SafeAreaView edges={["bottom", "left", "right"]} pointerEvents="box-none"
      style={{ position: "absolute", bottom: 0, left: 0, right: 0 }}>
      <View className="mb-2 max-w-[600px] self-center overflow-hidden rounded-full"
        style={{ width: "94%", borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.isDark ? `${colors.onPhoto}38` : `${colors.onPhoto}CC` }}>
        <BlurView pointerEvents="none" intensity={70}
          tint={colors.isDark ? "systemThinMaterialDark" : "systemThinMaterialLight"}
          style={StyleSheet.absoluteFill} />
        <View pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: `${colors.surface}28` }]} />
        <View className="flex-row gap-0.5 p-1">
          {tabs.map(({ name, label, Icon }) => {
            const route = state.routes.find((item) => item.name === name);
            if (!route) return null;
            return <IosGlassTabButton key={route.key} name={name} Icon={Icon}
              label={t(label)} active={activeName === name} badge={name === "cart" ? quantity : undefined}
              onPress={() => {
                const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (activeName !== name && !event.defaultPrevented) navigateToTab(route.key);
              }} />;
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}
