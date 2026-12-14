import { useAppColors } from "@/hooks/use-app-colors";
import { MainTabsShell } from "@/components/layout/MainTabsShell";
import { NativeTabs } from "expo-router/native-tabs";
import { useTranslation } from "react-i18next";

export default function MainLayout() {
  const { t } = useTranslation();
  const colors = useAppColors();

  return (
    <MainTabsShell>
      <NativeTabs
        backBehavior="history"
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
          name="farm"
          disablePopToTop
          disableScrollToTop
          testID="tab-farm"
          accessibilityLabel={t("common.farms")}
        >
          <NativeTabs.Trigger.Label>{t("common.farms")}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: "leaf", selected: "leaf.fill" }}
            md={{ default: "eco", selected: "eco" }}
          />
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
          accessibilityLabel={t("common.account")}
        >
          <NativeTabs.Trigger.Label>{t("common.account")}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: "person.crop.circle", selected: "person.crop.circle.fill" }}
            md={{ default: "person", selected: "person" }}
          />
        </NativeTabs.Trigger>
      </NativeTabs>
    </MainTabsShell>
  );
}
