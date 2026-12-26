import { useAppColors } from "@/hooks/use-app-colors";
import {
  Check,
  Leaf,
  MessageCircle,
  Plus,
  Store,
  Ticket,
} from "lucide-react-native";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import type { ShopProfile } from "@/features/marketplace/hooks/use-shop-profile";
import { useShopFollow } from "@/features/marketplace/hooks/use-shop-follow";
import { ShopPhoto } from "@/features/marketplace/components/shop/ShopPhoto";

export function ShopHero({
  profile,
  onSupport,
  onVoucher,
  onReviews,
}: {
  profile: ShopProfile;
  onSupport: () => void;
  onVoucher: () => void;
  onReviews: () => void;
}) {
  const colors = useAppColors();
  const shop = profile.shop!;
  const { following, toggle } = useShopFollow(shop.id);
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 360 || fontScale > 1.15;
  const AvatarIcon = shop.id === "dalat" ? Leaf : Store;
  return (
    <View className="bg-surface">
      {profile.artwork?.banner ? (
        <View className="h-28 overflow-hidden bg-secondary-container">
          <ShopPhoto source={profile.artwork.banner} label={shop.name} />
        </View>
      ) : (
        <View className="h-28 bg-secondary-container" />
      )}
      <View className="px-4 pb-3">
        <View className="-mt-8 h-16 w-16 items-center justify-center rounded-full border-4 border-surface bg-secondary-container">
          <AvatarIcon size={34} color={colors.onSecondaryContainer} />
        </View>
        <Text
          accessibilityRole="header"
          className="mt-2 font-vietnam text-body-emphasis text-ink"
        >
          {shop.name}
        </Text>
        <Text className="mt-1 font-vietnam text-body-sm text-muted">
          Gian hàng ADIGO · {shop.location}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Xem tất cả đánh giá gian hàng"
          onPress={onReviews}
          className="min-h-12 flex-row flex-wrap items-center gap-1"
        >
          <Text className="font-vietnam text-body-sm text-ink">
            {(
              (profile.artwork?.followers ?? 0) + (following ? 1 : 0)
            ).toLocaleString("vi-VN")}{" "}
            người theo dõi
          </Text>
          <Text className="font-vietnam text-body-sm text-muted">
            ·{" "}
            {profile.summary.total
              ? `${profile.summary.rating.toFixed(1)}/5 ★ (${profile.summary.total} đánh giá)`
              : "Chưa có đánh giá"}
          </Text>
        </Pressable>
        <View className="flex-row flex-wrap gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: following }}
            aria-pressed={following}
            onPress={toggle}
            className={
              following
                ? "min-h-12 flex-1 flex-row items-center justify-center gap-1 rounded border border-card-border bg-secondary-container px-2"
                : "min-h-12 flex-1 flex-row items-center justify-center gap-1 rounded bg-primary px-2"
            }
          >
            {!compact ? (
              following ? (
                <Check size={14} color={colors.onSecondaryContainer} />
              ) : (
                <Plus size={14} color={colors.onPrimary} />
              )
            ) : null}
            <Text
              className={
                following
                  ? "font-vietnam text-label-sm text-on-secondary-container"
                  : "font-vietnam text-label-sm text-on-primary"
              }
            >
              {following
                ? compact
                  ? "Đã theo dõi"
                  : "Đang theo dõi"
                : "Theo dõi"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onSupport}
            className="min-h-12 flex-1 flex-row items-center justify-center gap-1 rounded border border-primary px-2"
          >
            {!compact ? (
              <MessageCircle size={14} color={colors.primary} />
            ) : null}
            <Text className="font-vietnam text-label-sm text-primary">
              Chat ngay
            </Text>
          </Pressable>
          {profile.vouchers.length ? (
            <Pressable
              accessibilityRole="button"
              onPress={onVoucher}
              className="min-h-12 flex-1 flex-row items-center justify-center gap-1 rounded border border-card-border bg-secondary-container px-2"
            >
              {!compact ? (
                <Ticket size={14} color={colors.onSecondaryContainer} />
              ) : null}
              <Text className="font-vietnam text-label-sm text-on-secondary-container">
                Nhận mã
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}
