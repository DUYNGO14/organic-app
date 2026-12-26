import { DetailCard } from "@/features/products/components/product-detail/DetailCard";
import { ProductInfoBadges } from "@/features/products/components/product-detail/ProductInfoBadges";
import { ProductInfoMetadata } from "@/features/products/components/product-detail/ProductInfoMetadata";
import { useAppTranslation } from "@/localization/content";
import type { PackageOption, Product } from "@/types/product";
import { formatPrice } from "@/utils/pricing/format-price";
import { Text, View } from "react-native";

type ProductInfoCardProps = {
  product: Product;
  selectedPackage: PackageOption;
  compareAtPrice?: number;
  discount: number;
};

export function ProductInfoCard({ product, selectedPackage, compareAtPrice, discount }: ProductInfoCardProps) {
  const { localize } = useAppTranslation();
  return (
    <DetailCard>
      <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
        <Text testID="product-detail-price" className="font-vietnam text-headline-sm text-primary"
          style={{ fontVariant: ["tabular-nums"] }}>
          {formatPrice(selectedPackage.price)}
        </Text>
        {compareAtPrice ? (
          <Text testID="product-detail-compare-price" className="font-vietnam text-body-sm text-muted line-through">
            {formatPrice(compareAtPrice)}
          </Text>
        ) : null}
        {discount > 0 ? (
          <View className="rounded bg-secondary-container px-1.5 py-0.5">
            <Text className="font-vietnam text-label-sm text-on-secondary-container">-{discount}%</Text>
          </View>
        ) : null}
      </View>
      <ProductInfoBadges product={product} />
      <Text accessibilityRole="header" className="mt-2 font-vietnam text-body-emphasis text-ink">
        {localize(product.name)}
      </Text>
      <ProductInfoMetadata product={product} />
    </DetailCard>
  );
}
