
export type OrderReview = {
  orderId: string;
  rating: number;
  comment: string;
  photoUris: readonly string[];
};

export const snapPoints = ["82%"];

export const maxReviewPhotos = 3;

export const ratingLabels = [
  "orders.veryPoor",
  "orders.poor",
  "orders.fair",
  "orders.satisfied",
  "orders.verySatisfied",
];
