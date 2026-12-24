import { productReviewFixtures } from "@/features/products";
import type { CatalogProduct } from "@/types/product";
import { shopReviewFixtures } from "../api/fixtures/shop-reviews.data";
import type { ShopReview } from "../types/shop-review";

export function getShopReviews(shopId: string, products: CatalogProduct[]): ShopReview[] {
  const custom = shopReviewFixtures.filter((review) => review.shopId === shopId);
  return custom.length ? custom : products.flatMap((product) => (productReviewFixtures[product.id] ?? []).map((review) => ({
    id: review.id, shopId, productId: product.id, user: review.name, initials: review.initials, rating: review.rating,
    date: review.date, variant: review.variant, text: review.comment, images: review.image ? [review.image] : [], tags: [],
  })));
}
