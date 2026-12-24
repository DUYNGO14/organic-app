import { ProductCard } from "@/components/product/ProductCard";
import { toProductCardModel } from "@/utils/product-card-model";
import type { CatalogProduct } from "@/types/product";

type CatalogProductCardProps = {
  product: CatalogProduct;
  className?: string;
  onPress: (product: CatalogProduct) => void;
  onAdd?: (product: CatalogProduct) => void;
};

export function CatalogProductCard({
  product,
  className,
  onPress,
  onAdd,
}: CatalogProductCardProps) {
  return (
    <ProductCard
      product={toProductCardModel(product)}
      className={className}
      onPress={() => onPress(product)}
      onAdd={onAdd && (() => product.skus && product.skus.length > 1 ? onPress(product) : onAdd(product))}
    />
  );
}
