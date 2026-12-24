import { selectCartQuantity, useCartStore } from "@/features/cart";
import { useAppColors } from "@/hooks/use-app-colors";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import type { BottomTabBarProps } from "./BottomBar";
import { useAndroidTabBlur } from "./AndroidTabBlurContext";
import {
  ClipboardList, Home, LayoutGrid, ShoppingBag, UserRound,
  type LucideIcon,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const tabs: { key: string; label: string; Icon: LucideIcon }[] = [
  { key: "home", label: "common.home", Icon: Home },
  { key: "categories", label: "common.categories", Icon: LayoutGrid },
  { key: "cart", label: "common.cart", Icon: ShoppingBag },
  { key: "orders", label: "common.orders", Icon: ClipboardList },
  { key: "profile", label: "common.me", Icon: UserRound },
];

export function AndroidBottomTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const cartQuantity = useCartStore(selectCartQuantity);
  const blurTarget = useAndroidTabBlur()?.target;
  const activeKey = state.routes[state.index]?.name;

  return (
    <SafeAreaView
      edges={["bottom", "left", "right"]}
      pointerEvents="box-none"
      style={{ position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 1 }}
    >
      <View className="mx-3 mb-2 overflow-hidden rounded-xl border border-border/70 bg-surface/70">
        <BlurView
          pointerEvents="none"
          blurTarget={blurTarget ?? undefined}
          blurMethod="dimezisBlurViewSdk31Plus"
          intensity={60}
          tint={colors.isDark ? "dark" : "light"}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          pointerEvents="none"
          colors={[`${colors.surface}99`, `${colors.surface}33`]}
          style={StyleSheet.absoluteFill}
        />
        <View className="absolute inset-x-3 top-0 h-px bg-on-photo/50 dark:bg-on-photo/20" pointerEvents="none" />
        <View className="flex-row px-1 py-1">
        {tabs.map(({ key, label, Icon }) => {
          const route = state.routes.find((item) => item.name === key);
          if (!route) return null;
          const active = activeKey === key;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={t(label)}
              accessibilityState={{ selected: active }}
              className="min-h-[60px] flex-1 items-center justify-center gap-0.5 px-0.5"
              onPress={() => {
                const event = emitter.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!active && !event.defaultPrevented) navigateToTab(route.key);
              }}
            >
              {({ pressed }) => (
                <>
                  <View
                    className="h-8 w-12 items-center justify-center overflow-hidden rounded-full"
                    style={{
                      borderRadius: 999,
                      backgroundColor: active || pressed ? colors.surfaceContainer : "transparent",
                    }}
                  >
                    <Icon
                      color={active ? colors.primary : colors.muted}
                      fill={active && key === "home" ? colors.primary : "none"}
                      size={21}
                      strokeWidth={active ? 2.2 : 1.8}
                    />
                    {key === "cart" && cartQuantity > 0 && <View className="absolute right-0 top-0 min-w-4 items-center rounded-full bg-primary px-1"><Text className="font-vietnam text-label-sm text-on-primary">{cartQuantity > 99 ? "99+" : cartQuantity}</Text></View>}
                  </View>
                  <Text numberOfLines={1} className={`text-center font-vietnam text-label-sm ${active ? "text-primary" : "text-muted"}`}>
                    {t(label)}
                  </Text>
                </>
              )}
            </Pressable>
          );
        })}
        </View>
      </View>
    </SafeAreaView>
  );
}
