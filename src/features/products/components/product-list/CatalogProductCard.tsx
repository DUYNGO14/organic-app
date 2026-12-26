import { ProductCard } from "@/components/product/ProductCard";
import type { CatalogProduct } from "@/types/product";
import { toProductCardModel } from "@/utils/products/product-card-model";

type CatalogProductCardProps = {
  product: CatalogProduct;
  className?: string;
  onPress: (product: CatalogProduct) => void;
};

export function CatalogProductCard({
  product,
  className,
  onPress,
}: CatalogProductCardProps) {
  return (
    <ProductCard
      product={toProductCardModel(product)}
      className={className}
      onPress={() => onPress(product)}
    />
  );
}
