import { selectCartQuantity, useCartStore } from "@/features/cart/public";
import { useAppColors } from "@/hooks/use-app-colors";
import { BlurView } from "expo-blur";
import type { BottomTabBarProps } from "@/components/layout/BottomBar";
import { useAndroidTabBlur } from "@/components/layout/BottomBar/AndroidTabBlurContext";
import {
  ClipboardList, Grid2X2, House, ShoppingCart, UserRound,
  type LucideIcon,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const tabs: { key: string; label: string; Icon: LucideIcon }[] = [
  { key: "home", label: "common.home", Icon: House },
  { key: "categories", label: "common.categories", Icon: Grid2X2 },
  { key: "cart", label: "common.cart", Icon: ShoppingCart },
  { key: "orders", label: "common.orders", Icon: ClipboardList },
  { key: "profile", label: "common.me", Icon: UserRound },
];

const TAB_PADDING = 4;
const TAB_HEIGHT = 60;
const MAX_PILL_WIDTH = 88;
const SLIDE_SPRING = {
  damping: 18,
  stiffness: 150,
  mass: 0.8,
  reduceMotion: ReduceMotion.System,
} as const;

export function AndroidBottomTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const cartQuantity = useCartStore(selectCartQuantity);
  const blurTarget = useAndroidTabBlur()?.target;
  const activeKey = state.routes[state.index]?.name;
  const activeIndex = Math.max(0, tabs.findIndex((tab) => tab.key === activeKey));
  const rowWidth = useSharedValue(0);

  const slidingPillStyle = useAnimatedStyle(() => {
    const itemWidth = Math.max(0, (rowWidth.value - TAB_PADDING * 2) / tabs.length);
    const pillWidth = Math.max(0, Math.min(MAX_PILL_WIDTH, itemWidth));
    const pillHeight = 48;
    return {
      opacity: rowWidth.value > 0 ? 1 : 0,
      width: pillWidth,
      height: pillHeight,
      borderRadius: pillHeight / 2,
      top: TAB_PADDING + (TAB_HEIGHT - pillHeight) / 2,
      left: TAB_PADDING + (itemWidth - pillWidth) / 2,
      transform: [{ translateX: withSpring(itemWidth * activeIndex, SLIDE_SPRING) }],
    };
  }, [activeIndex]);

  return (
    <SafeAreaView
      edges={["bottom", "left", "right"]}
      pointerEvents="box-none"
      style={{ position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 1 }}
    >
      <View
        className="mx-3 mb-2 overflow-hidden rounded-full"
        style={{
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.isDark ? `${colors.onPhoto}38` : `${colors.muted}30`,
        }}
      >
        <BlurView
          pointerEvents="none"
          blurTarget={blurTarget ?? undefined}
          blurMethod="dimezisBlurViewSdk31Plus"
          intensity={34}
          tint={colors.isDark ? "dark" : "light"}
          style={StyleSheet.absoluteFill}
        />
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: `${colors.surface}40` }]}
        />
        <View
          className="relative flex-row items-stretch"
          style={{ padding: TAB_PADDING }}
          onLayout={({ nativeEvent }) => {
            rowWidth.value = nativeEvent.layout.width;
          }}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: "absolute",
                backgroundColor: colors.isDark ? `${colors.onPhoto}24` : `${colors.primary}24`,
              },
              slidingPillStyle,
            ]}
          />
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
              className="flex-1 items-center justify-center gap-0.5"
              style={{ height: TAB_HEIGHT }}
              onPress={() => {
                const event = emitter.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!active && !event.defaultPrevented) navigateToTab(route.key);
              }}
            >
              <View className="relative h-6 w-11 items-center justify-center">
                <Icon
                  color={active ? colors.primary : colors.muted}
                  fill={active && key === "home" ? colors.primary : "none"}
                  size={22}
                  strokeWidth={active ? 2.2 : 1.8}
                />
                {key === "cart" && cartQuantity > 0 && (
                  <View
                    className="absolute min-h-5 min-w-5 items-center justify-center rounded-full border-2 border-surface bg-primary px-1"
                    style={{ right: 2, top: -3, zIndex: 10, elevation: 10 }}
                  >
                    <Text className="font-vietnam text-label-sm font-bold text-on-primary">
                      {cartQuantity > 99 ? "99+" : cartQuantity}
                    </Text>
                  </View>
                )}
              </View>
              <Text
                adjustsFontSizeToFit
                minimumFontScale={0.85}
                numberOfLines={1}
                className={`w-full text-center font-vietnam text-label-sm ${active ? "text-primary" : "text-muted"}`}
              >
                {t(label)}
              </Text>
            </Pressable>
          );
        })}
        </View>
      </View>
    </SafeAreaView>
  );
}
