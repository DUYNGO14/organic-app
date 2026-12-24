import { ProductPhoto } from "@/components/product/ProductPhoto";
import { useAppColors } from "@/hooks/use-app-colors";
import type { CatalogProduct } from "@/types/product";
import { formatPrice } from "@/utils/format-price";
import { toProductCardModel } from "@/utils/product-card-model";
import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { addToCart } from "../store/add-to-cart";

export function EmptyCartSuggestion({ product }: { product: CatalogProduct }) {
  const colors = useAppColors();
  const card = toProductCardModel(product);
  const chooseVariant = (product.skus?.length ?? 0) > 1;
  const open = () => router.push({ pathname: "/product/[productId]", params: { productId: product.id } });
  return <View testID={`empty-cart-suggestion-${product.id}`} className="w-60 flex-row items-center gap-2 rounded-md border border-card-border bg-surface p-2">
    <Pressable accessibilityRole="button" accessibilityLabel={`Xem gợi ý ${product.name}`} onPress={open} className="min-h-16 min-w-0 flex-1 flex-row items-center gap-2">
      <View className="h-12 w-12 overflow-hidden rounded bg-surface-soft"><ProductPhoto image={product.image} label={product.name} contain /></View>
      <View className="min-w-0 flex-1 gap-1">
        <Text numberOfLines={2} className="font-vietnam text-card-label text-ink">{product.name}</Text>
        <Text className="font-vietnam text-card-label tabular-nums text-primary">{card.priceFrom ? "Từ " : ""}{formatPrice(card.price)}</Text>
      </View>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={`${chooseVariant ? "Chọn phân loại" : "Thêm vào giỏ"}: ${product.name}`} disabled={!card.available}
      onPress={() => chooseVariant ? open() : addToCart(product)} className="h-12 w-12 items-center justify-center">
      <View className="h-6 w-6 items-center justify-center rounded-full bg-commerce-action"><Plus size={15} color={colors.onCommerceAction} /></View>
    </Pressable>
  </View>;
}
