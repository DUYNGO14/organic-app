import { DetailCard } from "@/features/products/components/product-detail/DetailCard";
import { ProductNutritionCard } from "@/features/products/components/product-detail/ProductNutritionCard";
import { ProductOriginCard } from "@/features/products/components/product-detail/ProductOriginCard";
import { ProductTraceabilityCard } from "@/features/products/components/product-detail/ProductTraceabilityCard";
import { type ProductDetailSpec } from "@/fixtures/products/product-detail.types";
import { useAppColors } from "@/hooks/use-app-colors";
import type { Product } from "@/types/product";
import { router } from "expo-router";
import { Text, View } from "react-native";

export function ProductAdditionalInfo({ product, spec }: { product: Product; spec: ProductDetailSpec }) {
  const colors = useAppColors();
  return (
    <View className="gap-2">
      <DetailCard>
        <Text accessibilityRole="header" className="mb-2 font-vietnam text-label-lg text-ink">Thông tin sản phẩm</Text>
        <Text className="font-vietnam text-body-md text-muted">{product.description || spec.highlight}</Text>
        {product.attributes?.map((attribute) => (
          <View key={attribute.label} className="mt-2 flex-row justify-between gap-3 border-t border-card-border pt-2">
            <Text className="font-vietnam text-body-sm text-muted">{attribute.label}</Text>
            <Text className="flex-1 text-right font-vietnam text-body-sm text-ink">{attribute.value}</Text>
          </View>
        ))}
      </DetailCard>
      {product.kind !== "general" ? (
        <>
          <ProductTraceabilityCard colors={colors} isThienThaoChicken={product.id === "thien-thao-chicken"}
            onScan={() => router.push("/scan-qr")} />
          <ProductNutritionCard spec={spec} colors={colors} />
          <ProductOriginCard spec={spec} colors={colors} />
        </>
      ) : null}
    </View>
  );
}
