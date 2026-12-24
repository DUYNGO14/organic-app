export type ShopReview = {
  id: string; shopId: string; productId: string; user: string; initials: string;
  rating: number; date: string; variant: string; text: string;
  images: string[]; response?: string; tags: string[];
};
export type ShopReviewFilter = "all" | "media" | "5star" | "text" | "4star";
