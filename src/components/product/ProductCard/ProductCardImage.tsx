import { useAppColors } from "@/hooks/use-app-colors";
import type { ProductCardModel } from "@/schemas/product-card.schema";
import { Image } from "expo-image";
import { ImageOff } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { ProductCardTag } from "@/components/product/ProductCard/ProductCardTag";

export function ProductCardImage({ product, imageLabel, compact = false }: {
  product: ProductCardModel; imageLabel?: string; compact?: boolean;
}) {
  const colors = useAppColors();
  const [failedSource, setFailedSource] = useState<ProductCardModel["image"]>(null);
  const hasImage = product.image !== null && product.image !== failedSource;
  return (
    <View testID={`product-card-image-${product.id}`} className={compact
      ? "relative aspect-[3/2] overflow-hidden bg-surface-container-low" : "relative aspect-[4/3] overflow-hidden bg-surface-container-low"}>
      {hasImage ? (
        <Image accessibilityLabel={product.name} source={product.image} contentFit="cover" cachePolicy="disk"
          onError={() => setFailedSource(product.image)} style={{ width: "100%", height: "100%" }} />
      ) : (
        <View className="flex-1 items-center justify-center"><ImageOff size={28} color={colors.muted} /></View>
      )}
      {imageLabel ? <View className="absolute left-2 top-2 max-w-[75%]">
        <ProductCardTag label={imageLabel} tone={product.available ? "brand" : "muted"} />
      </View> : null}
    </View>
  );
}
