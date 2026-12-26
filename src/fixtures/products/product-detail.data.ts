import { getDefaultProductDetail } from "@/fixtures/products/detail-defaults";
import { specs } from "@/fixtures/products/product-detail-specs.data";
import { ProductDetailSpec } from "@/fixtures/products/product-detail.types";
import type { Product } from "@/types/product";
export function getProductDetailSpec(product: Product): ProductDetailSpec {
  const spec = product.kind === "general" ? undefined : specs[product.id];
  const defaults = getDefaultProductDetail(product);
  return {
    ...defaults, ...spec,
    gallery: spec?.gallery ?? defaults.gallery,
    packages: product.skus?.length ? product.skus : spec?.packages ?? defaults.packages,
  };
}
export type { NutritionItem, ProductDetailSpec } from "@/fixtures/products/product-detail.types";
