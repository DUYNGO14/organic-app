import { ProductCard } from "@/components/product/ProductCard";
import type { ProductCardModel } from "@/schemas/product-card.schema";
import { useHomeActions } from "../hooks/use-home-actions";
import type { LayoutChangeEvent } from "react-native";

export function HomeProductCard({ product, horizontal = false, onLayout }: {
  product: ProductCardModel; horizontal?: boolean; onLayout?: (event: LayoutChangeEvent) => void;
}) {
  const { openProduct, addProduct } = useHomeActions();
  return <ProductCard product={product} className={horizontal ? "w-44" : "mx-1.5 mb-3 flex-1"}
    onLayout={onLayout} onPress={() => openProduct(product)} onAdd={() => addProduct(product)} />;
}
