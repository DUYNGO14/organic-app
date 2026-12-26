import { getProductDetailSpec } from "@/fixtures/products/product-detail.data";
import type { PackageOption, Product } from "@/types/product";

export function productShopId(product: Product) {
  if(product.shopId) return product.shopId;
  if(["eggs", "thien-thao-chicken"].includes(product.id)) return "thien-thao";
  return ["rice", "fresh-basil"].includes(product.id) ? "bep-viet" : "dalat";
}

export function purchasableProduct(product: Product): Product {
  if(product.skus?.length && product.shopId) return product;
  const packages = getProductDetailSpec(product).packages;
  const skus = packages.map((pack, index) => ({
    ...pack, id: pack.id ?? `${product.id}-pack-${index}`, stock: pack.stock ?? 20,
  }));
  if(!skus.some((sku) => sku.price === product.price)) {
    skus.push({ id: `${product.id}-display`, label: product.subtitle, price: product.price, oldPrice: product.oldPrice, stock: 20, note: "" });
  }
  return {
    ...product, shopId: productShopId(product), skus,
  };
}

export function resolveProductPack(product: Product, pack?: PackageOption) {
  const resolved = purchasableProduct(product);
  const sku = pack ? resolved.skus?.find((sku) => pack.id ? sku.id === pack.id : sku.label === pack.label && sku.price === pack.price)
    : resolved.skus?.find((sku) => sku.price === product.price && sku.stock > 0) ?? resolved.skus?.find((sku) => sku.stock > 0);
  return { product: resolved, sku };
}
