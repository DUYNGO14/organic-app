import { DetailCard } from "@/features/products/components/product-detail/DetailCard";
import { useProductSeller } from "@/features/products/hooks/use-product-seller";
import { type ProductDetailSpec } from "@/fixtures/products/product-detail.types";
import { useAppColors } from "@/hooks/use-app-colors";
import type { Product } from "@/types/product";
import { formatPrice } from "@/utils/pricing/format-price";
import { ChevronDown, Leaf, RotateCcw, Truck } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

export function ProductFulfillmentCard({ product, spec }: { product: Product; spec: ProductDetailSpec }) {
  const colors = useAppColors();
  const { shop } = useProductSeller(product);
  const [expanded, setExpanded] = useState(false);
  return (
    <DetailCard>
      <View className="flex-row items-start gap-2">
        <Truck size={18} color={colors.primary} />
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className="font-vietnam text-label-md text-primary">Giao từ {shop?.location ?? product.origin}</Text>
          {shop ? <Text className="font-vietnam text-body-sm text-muted">Phí vận chuyển dự kiến {formatPrice(shop.shipping)}</Text> : null}
        </View>
      </View>
      {product.kind !== "general" && spec.harvestTime ? (
        <View className="mt-2 flex-row items-center gap-2 border-t border-card-border pt-2">
          <Leaf size={15} color={colors.primary} />
          <Text className="flex-1 font-vietnam text-body-sm text-ink">{spec.farmName} · {spec.harvestTime}</Text>
        </View>
      ) : null}
      {shop ? (
        <View className="mt-2 border-t border-card-border">
          <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
            aria-expanded={expanded}
            onPress={() => setExpanded(!expanded)} className="min-h-12 flex-row items-center gap-2">
            <RotateCcw size={15} color={colors.primary} />
            <Text className="flex-1 font-vietnam text-body-sm text-ink">Chính sách giao hàng & đổi trả</Text>
            <ChevronDown size={16} color={colors.muted} style={{ transform: [{ rotate: expanded ? "180deg" : "0deg" }] }} />
          </Pressable>
          {expanded ? <Text className="pb-1 font-vietnam text-body-sm text-muted">{shop.policy}</Text> : null}
        </View>
      ) : null}
    </DetailCard>
  );
}
