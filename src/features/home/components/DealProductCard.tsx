import { ProductCard } from "@/components/product/ProductCard";
import { toProductCardModel } from "@/utils/product-card-model";
import type { Product } from "@/types/product";
import { ScrollView, View } from "react-native";
import { HomeSectionHeading } from "./HomeSectionHeading";

type DealProductCardProps = {
  product: Product; className?: string;
  onPress?: (product: Product) => void; onAdd?: (product: Product) => void;
};

export function DealProductCard({ product, className, onPress, onAdd }: DealProductCardProps) {
  return <ProductCard product={toProductCardModel(product)} className={className}
    onPress={onPress && (() => onPress(product))}
    onAdd={onAdd && (() => product.skus && product.skus.length > 1 && onPress ? onPress(product) : onAdd(product))} />;
}

export function DealSection({ products, onProductPress, onAddProduct }: {
  endsAt: number; products: Product[];
  onProductPress?: (product: Product) => void; onAddProduct?: (product: Product) => void;
}) {
  return <View className="mt-6">
    <HomeSectionHeading title="Ưu đãi nổi bật" />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
      {products.slice(0, 8).map((product) => <DealProductCard key={product.id} product={product} className="w-44"
        onPress={onProductPress} onAdd={onAddProduct} />)}
    </ScrollView>
  </View>;
}
