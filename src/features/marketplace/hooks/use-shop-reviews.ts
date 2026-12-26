import { useShopProfile } from "@/features/marketplace/hooks/use-shop-profile";
import { filterShopReviews } from "@/features/marketplace/utils/shop-review-summary";
import { type ShopReviewFilter } from "@/types/shop-review";
import { useMemo,useState } from "react";

export function useShopReviews(shopId: string) {
  const profile = useShopProfile(shopId);
  const [filter, setFilter] = useState<ShopReviewFilter>("all");
  const [tag, setTag] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const reviews = useMemo(() => filterShopReviews(profile.reviews, filter, query, tag), [profile.reviews, filter, query, tag]);
  const counts = { all: profile.reviews.length, media: profile.reviews.filter((review) => review.images.length).length,
    "5star": profile.reviews.filter((review) => review.rating === 5).length,
    text: profile.reviews.filter((review) => review.text.trim()).length,
    "4star": profile.reviews.filter((review) => review.rating === 4).length };
  return { profile, reviews, counts, filter, setFilter, tag, setTag, query, setQuery, showSearch, setShowSearch };
}
