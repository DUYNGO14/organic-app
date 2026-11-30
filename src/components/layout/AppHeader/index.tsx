import { IconButton } from "@/components/common";
import { ProductSearchBar } from "@/components/product/ProductSearchBar";
import { useProductSearchVisibility } from "@/components/product/product-search-visibility";
import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Bell, ChevronDown, MapPin, Search, ShoppingBag, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

export type MainHeaderProps = {
  userName?: string;
  currentAddress?: string;
  unreadNotificationsCount?: number;
  cartItemsCount?: number;
  userAvatarUrl?: string;
  onAddressClick?: () => void;
  onNotificationClick?: () => void;
  onCartClick?: () => void;
  onProfileClick?: () => void;
};

function CountBadge({ count }: { count: number }) {
  if (count < 1) return null;

  return (
    <View
      pointerEvents="none"
      className="absolute -right-0.5 -top-0.5 min-h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-surface bg-primary px-1"
    >
      <Text className="font-vietnam text-label-sm font-bold text-on-primary">
        {count > 99 ? "99+" : count}
      </Text>
    </View>
  );
}

function HeaderProductSearch({ onClose }: { onClose: () => void }) {
  const [search, setSearch] = useState("");

  return (
    <ProductSearchBar
      autoFocus
      value={search}
      onChangeText={setSearch}
      onScanPress={() => {
        onClose();
        router.push("/scan-qr");
      }}
      onSubmitSearch={(text) => {
        const query = text.trim();
        if (!query) return;
        onClose();
        router.push({
          pathname: "/(tabs)/categories",
          params: { query, resetId: String(Date.now()) },
        });
      }}
    />
  );
}

export function MainHeader({
  userName,
  currentAddress: suppliedAddress,
  unreadNotificationsCount = 0,
  cartItemsCount = 0,
  userAvatarUrl,
  onAddressClick,
  onNotificationClick,
  onCartClick,
  onProfileClick,
}: MainHeaderProps) {
  const { t } = useTranslation();
  const currentAddress = suppliedAddress ?? t("common.district1HoChiMinhCity");
  const greeting = userName ? t("common.hello", { userName }) : "ADIGO";
  const addressLabel = t("common.deliveryAddress", { currentAddress });
  const colors = useAppColors();
  const productSearch = useProductSearchVisibility();

  return (
    <>
      <View className="min-h-[76px] flex-row items-center justify-between gap-2 rounded-b-lg border-b border-border bg-surface px-4 py-2">
        <View className="min-w-0 flex-1 flex-row items-center gap-2">
          <View className="h-12 w-12 shrink-0 items-center justify-center rounded-md bg-surface-container">
            <Image
              accessible
              accessibilityLabel="ADIGO"
              contentFit="contain"
              source={require("@/assets/images/logo-adigo/logo-adigo.png")}
              style={{ width: 36, height: 32 }}
            />
          </View>

          <Pressable
            accessibilityHint={t("common.chooseADeliveryAddress")}
            accessibilityLabel={
              userName ? `${greeting}. ${addressLabel}` : addressLabel
            }
            accessibilityRole="button"
            className="min-h-12 min-w-0 flex-1 justify-center rounded px-1 active:bg-surface-soft"
            onPress={onAddressClick}
          >
            <Text
              numberOfLines={2}
              className="font-vietnam text-body-emphasis text-ink"
            >
              {greeting}
            </Text>
            <View className="min-w-0 flex-row items-center gap-1">
              <MapPin color={colors.primary} size={14} />
              <Text
                numberOfLines={1}
                className="shrink font-vietnam text-body-sm text-muted"
              >
                {t("common.deliverTo", { currentAddress })}
              </Text>
              <ChevronDown color={colors.muted} size={12} />
            </View>
          </Pressable>
        </View>

        <View className="shrink-0 flex-row items-center gap-0.5">
          {productSearch ? (
            <IconButton
              accessibilityState={{ expanded: productSearch.visible }}
              icon={productSearch.visible ? <X color={colors.primary} size={20} /> : <Search color={colors.ink} size={20} />}
              label={t(productSearch.visible ? "common.close" : "products.searchProduce")}
              onPress={productSearch.toggle}
              size="lg"
            />
          ) : null}
          <View className="relative">
            <IconButton
              icon={<Bell color={colors.ink} size={20} />}
              label={
                unreadNotificationsCount > 0
                  ? t("common.notificationsUnread", { unreadNotificationsCount })
                  : t("common.notifications")
              }
              onPress={onNotificationClick}
              size="sm"
            />
            {unreadNotificationsCount > 0 ? (
              <View
                pointerEvents="none"
                className="absolute right-2 top-2 h-2 w-2 rounded-full border border-surface bg-danger"
              />
            ) : null}
          </View>

          <View className="relative">
            <IconButton
              icon={<ShoppingBag color={colors.ink} size={20} />}
              label={
                cartItemsCount > 0
                  ? t("common.cartItems", { count: cartItemsCount })
                  : t("common.cart")
              }
              onPress={onCartClick}
              size="sm"
            />
            <CountBadge count={cartItemsCount} />
          </View>

          {/* <Pressable
            accessibilityLabel="Tài khoản"
            accessibilityRole="button"
            className="ml-1 h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary"
            onPress={onProfileClick}
          >
            {userAvatarUrl ? (
              <Image
                accessibilityLabel={`Ảnh đại diện ${userName}`}
                className="h-full w-full"
                source={{ uri: userAvatarUrl }}
              />
            ) : (
              <UserRound color="#ffffff" size={21} />
            )}
          </Pressable> */}
        </View>
      </View>
      {productSearch?.visible && !productSearch.isCatalog ? (
        <HeaderProductSearch onClose={productSearch.close} />
      ) : null}
    </>
  );
}
