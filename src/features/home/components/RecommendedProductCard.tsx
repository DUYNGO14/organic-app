import { ProductCard } from "@/components/product/ProductCard";
import { toProductCardModel } from "@/utils/product-card-model";
import type { Product } from "@/types/product";
import { View } from "react-native";
import { HomeSectionHeading } from "./HomeSectionHeading";

type RecommendedProductCardProps = {
  product: Product; className?: string;
  onPress?: (product: Product) => void; onAdd?: (product: Product) => void;
};

export function RecommendedProductCard({ product, className, onPress, onAdd }: RecommendedProductCardProps) {
  return <ProductCard product={toProductCardModel(product)} className={className}
    onPress={onPress && (() => onPress(product))}
    onAdd={onAdd && (() => product.skus && product.skus.length > 1 && onPress ? onPress(product) : onAdd(product))} />;
}

export function RecommendationSection({ products, onProductPress, onAddProduct, onSeeMore }: {
  products: Product[]; onSeeMore?: () => void;
  onProductPress?: (product: Product) => void; onAddProduct?: (product: Product) => void;
}) {
  return <View className="mt-6">
    <HomeSectionHeading title="Khám phá sản phẩm" actionLabel="Xem tất cả" onActionPress={onSeeMore} />
    <View className="flex-row flex-wrap justify-between gap-y-3 px-4">
      {products.slice(0, 8).map((product) => <RecommendedProductCard key={product.id} product={product}
        className="w-[48%]" onPress={onProductPress} onAdd={onAddProduct} />)}
    </View>
  </View>;
}
