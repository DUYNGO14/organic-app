import { ProductCard } from "@/components/product/ProductCard";
import { HomeSectionHeading } from "@/features/home/components/HomeSectionHeading";
import type { Product } from "@/types/product";
import { toProductCardModel } from "@/utils/products/product-card-model";
import { ScrollView, View } from "react-native";

type DealProductCardProps = {
  product: Product; className?: string;
  onPress?: (product: Product) => void;
};

export function DealProductCard({ product, className, onPress }: DealProductCardProps) {
  return <ProductCard product={toProductCardModel(product)} className={className}
    onPress={onPress && (() => onPress(product))} />;
}

export function DealSection({ products, onProductPress }: {
  endsAt: number; products: Product[];
  onProductPress?: (product: Product) => void;
}) {
  return <View className="mt-6">
    <HomeSectionHeading title="Ưu đãi nổi bật" />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
      {products.slice(0, 8).map((product) => <DealProductCard key={product.id} product={product} className="w-44"
        onPress={onProductPress} />)}
    </ScrollView>
  </View>;
}
