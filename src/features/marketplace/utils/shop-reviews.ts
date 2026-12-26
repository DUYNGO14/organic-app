import { productReviewFixtures } from "@/fixtures/products/product-reviews.data";
import { shopReviewFixtures } from "@/fixtures/shops/shop-reviews.data";
import type { CatalogProduct } from "@/types/product";
import { type ShopReview } from "@/types/shop-review";

export function getShopReviews(shopId: string, products: CatalogProduct[]): ShopReview[] {
  const custom = shopReviewFixtures.filter((review) => review.shopId === shopId);
  return custom.length ? custom : products.flatMap((product) => (productReviewFixtures[product.id] ?? []).map((review) => ({
    id: review.id, shopId, productId: product.id, user: review.name, initials: review.initials, rating: review.rating,
    date: review.date, variant: review.variant, text: review.comment, images: review.image ? [review.image] : [], tags: [],
  })));
}
