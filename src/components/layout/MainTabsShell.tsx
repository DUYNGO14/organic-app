import {
  formatDeliveryAddress,
  selectCartQuantity,
  selectDeliveryAddress,
  useCartStore,
} from "@/features/cart/store/cart.store";
import { useAuthStore } from "@/features/auth/auth.store";
import { MiniCampaignPlacement } from "@/features/home/components/MiniCampaignPlacement";
import { requestSignIn } from "@/features/auth/store/member-access";
import {
  selectUnreadNotificationCount,
  useNotificationStore,
} from "@/features/notifications/store/notifications.store";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { PropsWithChildren } from "react";
import { useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MainHeader } from "./AppHeader";

export function MainTabsShell({ children }: PropsWithChildren) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const session = useAuthStore((state) => state.session);
  const cartItemsCount = useCartStore(selectCartQuantity);
  const address = useCartStore(selectDeliveryAddress);
  const unreadNotificationsCount = useNotificationStore(
    selectUnreadNotificationCount,
  );
  const frameStyle = { paddingHorizontal: width >= 640 ? 8 : 0 };

  return (
    <View className="flex-1 bg-canvas">
      <SafeAreaView className="bg-surface" edges={["top", "left", "right"]}>
        <View className="w-full max-w-[1000px] self-center" style={frameStyle}>
          <MainHeader
            userName={
              session
                ? session.userData?.name?.trim() || t("account.adigoMember")
                : undefined
            }
            cartItemsCount={session ? cartItemsCount : 0}
            currentAddress={
              session && address
                ? formatDeliveryAddress(address)
                : t("common.noDeliveryAddress")
            }
            onAddressClick={() =>
              requestSignIn(() => router.navigate("/address-book"))
            }
            onCartClick={() => requestSignIn(() => router.push("/cart"))}
            unreadNotificationsCount={
              session ? unreadNotificationsCount : 0
            }
            onNotificationClick={() =>
              requestSignIn(() => router.push("/notifications"))
            }
            onProfileClick={() => router.navigate("/(tabs)/profile")}
          />
        </View>
      </SafeAreaView>
      <SafeAreaView className="flex-1" edges={["left", "right"]}>
        <View
          className="w-full max-w-[1000px] flex-1 self-center"
          style={frameStyle}
        >
          {children}
        </View>
      </SafeAreaView>
      <MiniCampaignPlacement />
    </View>
  );
}
