import { IconButton } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import { ArrowLeft, MessageCircle, MoreHorizontal, Search, Share2 } from "lucide-react-native";
import { Pressable, Share, Text, View } from "react-native";
import type { MarketplaceShop } from "@/types/marketplace";

export function ShopTopBar({ shop, onSupport, onMore }: { shop: MarketplaceShop; onSupport: () => void; onMore: () => void }) {
  const colors = useAppColors();
  return <View testID="shop-top-bar" className="flex-row items-center gap-1 border-b border-card-border bg-surface px-1 py-1">
    <IconButton label="Quay lại" size="lg" hitSlop={0} icon={<ArrowLeft size={20} color={colors.ink} />}
      onPress={() => router.canGoBack() ? router.back() : router.replace("/shops")} />
    <Pressable accessibilityRole="button" accessibilityLabel="Tìm trong gian hàng" onPress={() => router.push({ pathname: "/search", params: { shopId: shop.id } })}
      className="min-h-12 min-w-0 flex-1 flex-row items-center gap-1 rounded border border-card-border bg-surface-soft px-2">
      <Search size={14} color={colors.muted} /><Text numberOfLines={1} className="min-w-0 flex-1 font-vietnam text-body-sm text-muted">Tìm tại gian hàng...</Text>
    </Pressable>
    <IconButton label="Chia sẻ gian hàng" size="lg" hitSlop={0} icon={<Share2 size={18} color={colors.ink} />}
      onPress={() => void Share.share({ message: `${shop.name} · ${shop.location}\n${shop.description}` })} />
    <IconButton label="Chat với gian hàng" size="lg" hitSlop={0} icon={<MessageCircle size={18} color={colors.ink} />} onPress={onSupport} />
    <IconButton label="Thông tin gian hàng" size="lg" hitSlop={0} icon={<MoreHorizontal size={20} color={colors.ink} />} onPress={onMore} />
  </View>;
}
