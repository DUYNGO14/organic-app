import { ShopAvatar } from "@/features/marketplace/components/shop/ShopAvatar";
import { ShopDirectoryMetrics } from "@/features/marketplace/components/shop/ShopDirectoryMetrics";
import { ShopPhoto } from "@/features/marketplace/components/shop/ShopPhoto";
import type { ShopDirectoryEntry } from "@/features/marketplace/hooks/use-shop-directory";
import { useAppColors } from "@/hooks/use-app-colors";
import { formatPrice } from "@/utils/pricing/format-price";
import { toProductCardModel } from "@/utils/products/product-card-model";
import { router } from "expo-router";
import { MapPin } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export function ShopDirectoryCard({ entry }: { entry: ShopDirectoryEntry }) {
  const colors = useAppColors();
  const open = () => router.push({ pathname: "/shop/[shopId]", params: { shopId: entry.shop.id } });
  return <View testID={`shop-directory-${entry.shop.id}`} className="mx-3 mb-2 rounded-md border border-card-border bg-surface p-3">
    <View className="flex-row items-center gap-2">
      <ShopAvatar organic={entry.products.some((product) => product.kind === "food")} />
      <Pressable accessibilityRole="button" accessibilityLabel={`Xem ${entry.shop.name}`} onPress={open} className="min-h-12 min-w-0 flex-1 justify-center">
        <Text numberOfLines={2} className="font-vietnam text-card-title text-ink">{entry.shop.name}</Text>
        <View className="mt-1 flex-row items-center gap-1"><MapPin size={11} color={colors.muted} />
          <Text numberOfLines={1} className="min-w-0 flex-1 font-vietnam text-card-meta text-muted">{entry.shop.location}</Text></View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Ghé thăm ${entry.shop.name}`} onPress={open} className="min-h-12 justify-center px-1">
        <View className="rounded border border-primary px-2 py-1"><Text className="font-vietnam text-card-label text-primary">Ghé thăm</Text></View>
      </Pressable>
    </View>
    <ShopDirectoryMetrics entry={entry} />
    <View className="mb-2 flex-row flex-wrap gap-1">
      {entry.certificates.slice(0, 1).map((label) => <View key={label} className="rounded bg-secondary-container px-2 py-1">
        <Text className="font-vietnam text-card-meta text-on-secondary-container">Có SP {label}</Text></View>)}
      {entry.voucher ? <View className="rounded bg-secondary-container px-2 py-1"><Text className="font-vietnam text-card-meta text-on-secondary-container">
        Mã giảm {entry.voucher.percent ? `${entry.voucher.percent}%` : formatPrice(entry.voucher.amount ?? 0)}
      </Text></View> : null}
    </View>
    <View className="flex-row gap-2">
      {entry.previews.map((product) => <Pressable key={product.id} accessibilityRole="button" accessibilityLabel={`Xem sản phẩm ${product.name}`}
        onPress={() => router.push({ pathname: "/product/[productId]", params: { productId: product.id } })} className="w-14 overflow-hidden rounded border border-card-border bg-surface-soft">
        <View className="h-12"><ShopPhoto source={product.image} label={product.name} contain /></View>
        <Text numberOfLines={1} className="pb-1 text-center font-vietnam text-card-meta text-primary">{product.priceFrom ? "Từ " : ""}{formatPrice(toProductCardModel(product).price)}</Text>
      </Pressable>)}
    </View>
  </View>;
}
