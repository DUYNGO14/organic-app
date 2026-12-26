import { useAppColors } from "@/hooks/use-app-colors";
import { MainTabsShell } from "@/components/layout/navigation/MainTabsShell";
import { LegacyIosTabs } from "@/components/layout/navigation/legacy-ios-tabs";
import { selectCartQuantity, useCartStore } from "@/features/cart/public";
import { NativeTabs } from "expo-router/native-tabs";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";

export default function MainLayout() {
  const { t } = useTranslation();
  const colors = useAppColors();
  const quantity = useCartStore(selectCartQuantity);
  const usesLiquidGlass = Number.parseInt(String(Platform.Version), 10) >= 26;

  if (Platform.OS === "ios" && !usesLiquidGlass) return <LegacyIosTabs />;

  return (
    <MainTabsShell>
      <NativeTabs
        activityEnabled
        backBehavior="history"
        backgroundColor={colors.surface}
        blurEffect={usesLiquidGlass ? undefined : "systemMaterial"}
        shadowColor={usesLiquidGlass ? undefined : colors.border}
        disableTransparentOnScrollEdge
        labelStyle={{ fontFamily: "BeVietnamPro" }}
        labelVisibilityMode="labeled"
        tintColor={colors.primary}
        iconColor={{ default: colors.muted, selected: colors.primary }}
      >
        <NativeTabs.Trigger
          name="home"
          disablePopToTop
          disableScrollToTop
          testID="tab-home"
          accessibilityLabel={t("common.home")}
        >
          <NativeTabs.Trigger.Label>{t("common.home")}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: "house", selected: "house.fill" }}
            md={{ default: "home", selected: "home_filled" }}
          />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger
          name="categories"
          disablePopToTop
          disableScrollToTop
          testID="tab-categories"
          accessibilityLabel={t("common.categories")}
        >
          <NativeTabs.Trigger.Label>
            {t("common.categories")}
          </NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: "square.grid.2x2", selected: "square.grid.2x2.fill" }}
            md={{ default: "grid_view", selected: "grid_view" }}
          />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger
          name="cart"
          disablePopToTop
          disableScrollToTop
          testID="tab-cart"
          accessibilityLabel={t("common.cart")}
        >
          <NativeTabs.Trigger.Label>{t("common.cart")}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: "cart", selected: "cart.fill" }}
            md={{ default: "shopping_cart", selected: "shopping_cart" }}
          />
          <NativeTabs.Trigger.Badge hidden={quantity === 0}>
            {quantity > 0 ? (quantity > 99 ? "99+" : String(quantity)) : undefined}
          </NativeTabs.Trigger.Badge>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger
          name="orders"
          disablePopToTop
          disableScrollToTop
          testID="tab-orders"
          accessibilityLabel={t("common.orders")}
        >
          <NativeTabs.Trigger.Label>{t("common.orders")}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: "list.clipboard", selected: "list.clipboard.fill" }}
            md={{ default: "receipt_long", selected: "receipt_long" }}
          />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger
          name="profile"
          disablePopToTop
          disableScrollToTop
          testID="tab-profile"
          accessibilityLabel={t("common.me")}
        >
          <NativeTabs.Trigger.Label>{t("common.me")}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: "person.crop.circle", selected: "person.crop.circle.fill" }}
            md={{ default: "person", selected: "person" }}
          />
        </NativeTabs.Trigger>
      </NativeTabs>
    </MainTabsShell>
  );
}
