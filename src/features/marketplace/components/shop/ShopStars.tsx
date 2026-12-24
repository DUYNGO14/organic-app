import { useAppColors } from "@/hooks/use-app-colors";
import { Star } from "lucide-react-native";
import { View } from "react-native";

export function ShopStars({ rating, size = 12 }: { rating: number; size?: number }) {
  const colors = useAppColors();
  return <View accessibilityLabel={`${rating.toFixed(1)} trên 5 sao`} className="flex-row gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={size} color={colors.rating} fill={rating >= star - 0.5 ? colors.rating : "transparent"} />)}
  </View>;
}
