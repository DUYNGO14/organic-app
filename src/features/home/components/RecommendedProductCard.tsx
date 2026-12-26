import { ProductCard } from "@/components/product/ProductCard";
import { HomeSectionHeading } from "@/features/home/components/HomeSectionHeading";
import type { Product } from "@/types/product";
import { toProductCardModel } from "@/utils/products/product-card-model";
import { View } from "react-native";

type RecommendedProductCardProps = {
  product: Product; className?: string;
  onPress?: (product: Product) => void;
};

export function RecommendedProductCard({ product, className, onPress }: RecommendedProductCardProps) {
  return <ProductCard product={toProductCardModel(product)} className={className}
    onPress={onPress && (() => onPress(product))} />;
}

export function RecommendationSection({ products, onProductPress, onSeeMore }: {
  products: Product[]; onSeeMore?: () => void;
  onProductPress?: (product: Product) => void;
}) {
  return <View className="mt-6">
    <HomeSectionHeading title="Khám phá sản phẩm" actionLabel="Xem tất cả" onActionPress={onSeeMore} />
    <View className="flex-row flex-wrap justify-between gap-y-3 px-4">
      {products.slice(0, 8).map((product) => <RecommendedProductCard key={product.id} product={product}
        className="w-[48%]" onPress={onProductPress} />)}
    </View>
  </View>;
}
