import type { ProductCardModel } from "@/schemas/product-card.schema";
import { router } from "expo-router";

export function useHomeActions() {
  const openProduct = (product: ProductCardModel) => router.push({ pathname: "/product/[productId]", params: { productId: product.id } }, { inTransition: true });
  return { openProduct };
}
