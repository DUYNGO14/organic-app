import { type ShopReview, type ShopReviewFilter } from "@/types/shop-review";

export function summarizeShopReviews(reviews: ShopReview[]) {
  const total = reviews.length;
  const rating = total ? reviews.reduce((sum, review) => sum + review.rating, 0) / total : 0;
  const distribution = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((review) => review.rating === stars).length;
    return { stars, count, percent: total ? Math.round(count / total * 100) : 0 };
  });
  const tags = [...new Set(reviews.flatMap((review) => review.tags))].map((label) => ({
    label, count: reviews.filter((review) => review.tags.includes(label)).length,
  }));
  return { total, rating, distribution, tags };
}

export function filterShopReviews(reviews: ShopReview[], filter: ShopReviewFilter, query: string, tag: string | null) {
  const term = query.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLocaleLowerCase("vi-VN");
  return reviews.filter((review) => (filter === "all" || (filter === "media" ? review.images.length > 0
    : filter === "text" ? Boolean(review.text.trim()) : review.rating === (filter === "5star" ? 5 : 4)))
    && (!tag || review.tags.includes(tag))
    && (!term || `${review.user} ${review.text} ${review.variant}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLocaleLowerCase("vi-VN").includes(term)));
}
