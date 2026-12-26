import { productReviewFixtures } from "@/fixtures/products/product-reviews.data";
import type { Product } from "@/types/product";
import { useMemo, useState } from "react";

export const productReviewFilters = [
  { id: "all", label: "Tất cả" }, { id: "photos", label: "Có hình ảnh" }, { id: "five", label: "5 sao" },
] as const;
type ReviewFilter = typeof productReviewFilters[number]["id"];

export function useProductReviewSummary(product: Product) {
  return useMemo(() => {
    const reviews = productReviewFixtures[product.id] ?? [];
    const rating = product.rating ?? (reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : undefined);
    return { reviews, rating, reviewCount: product.reviewCount ?? reviews.length };
  }, [product]);
}

export function useProductReviews(product: Product) {
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [expanded, setExpanded] = useState(false);
  const { reviews, rating, reviewCount } = useProductReviewSummary(product);
  const matching = reviews.filter((review) => filter === "photos" ? Boolean(review.image) : filter === "five" ? review.rating === 5 : true);
  return {
    filter, setFilter, expanded, setExpanded, rating, reviewCount,
    total: matching.length, reviews: expanded ? matching : matching.slice(0, 2)
  };
}
