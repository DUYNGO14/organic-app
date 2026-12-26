import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";
import { productCardSchema, type ProductCardModel } from "@/schemas/product-card.schema";
import type { Product } from "@/types/product";

function cardImage(value: unknown): string | number | null {
  if(typeof value === "string") return value || null;
  if(typeof value === "number") return value;
  if(value && typeof value === "object" && "uri" in value && typeof value.uri === "string") return value.uri;
  return null;
}

/** Shared display boundary. API adapters should return this model, not JSX slots. */
export function toProductCardModel(product: Product): ProductCardModel {
  const shop = marketplaceShops.find((item) => item.id === product.shopId);
  const skus = product.skus ?? [];
  const stocked = skus.filter((sku) => sku.stock > 0);
  const displayed = stocked.length ? stocked : skus;
  const lowest = displayed.reduce<typeof skus[number] | undefined>(
    (best, sku) => !best || sku.price < best.price ? sku : best, undefined,
  );
  const price = lowest?.price ?? product.price;
  const priceFrom = product.priceFrom === true || new Set(displayed.map((sku) => sku.price)).size > 1;
  const compareAt = lowest ? lowest.oldPrice : product.oldPrice;
  return productCardSchema.parse({
    id: product.id, name: product.name, image: cardImage(product.image), price,
    compareAtPrice: !priceFrom && compareAt && compareAt > price ? compareAt : undefined,
    priceFrom, available: product.available !== false && (!skus.length || stocked.length > 0),
    shopName: shop?.name, shippingFrom: shop?.location,
    rating: product.rating, reviewCount: product.reviewCount, soldCount: product.soldCount,
    certification: product.certificationVerified ? product.certification : undefined,
    promotions: product.promotions ?? [],
  });
}
