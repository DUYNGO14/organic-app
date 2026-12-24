import { addToCart } from "@/features/cart";
import { catalogProducts } from "@/features/products";
import type { ProductCardModel } from "@/schemas/product-card.schema";
import { router } from "expo-router";

export function useHomeActions() {
  const openProduct = (product: ProductCardModel) => router.push({ pathname: "/product/[productId]", params: { productId: product.id } });
  const addProduct = (card: ProductCardModel) => {
    if (!card.available) return;
    const product = catalogProducts.find((item) => item.id === card.id);
    if (!product || (product.skus && product.skus.length > 1)) { openProduct(card); return; }
    addToCart(product);
  };
  return { openProduct, addProduct };
}
