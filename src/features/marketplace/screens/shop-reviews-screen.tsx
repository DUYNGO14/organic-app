import { IconButton } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { BuyerList } from "@/components/product/BuyerList";
import { useAppColors } from "@/hooks/use-app-colors";
import { router, useLocalSearchParams } from "expo-router";
import { Search } from "lucide-react-native";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ShopRatingSummary } from "@/features/marketplace/components/shop/ShopRatingSummary";
import { ShopReviewFilters } from "@/features/marketplace/components/shop/ShopReviewFilters";
import { ShopReviewItem } from "@/features/marketplace/components/shop/ShopReviewItem";
import { ShopReviewPhotoViewer } from "@/features/marketplace/components/shop/ShopReviewPhotoViewer";
import { useShopReviews } from "@/features/marketplace/hooks/use-shop-reviews";

export function ShopReviewsScreen() {
  const { shopId } = useLocalSearchParams<{ shopId: string }>();
  return <ShopReviewsContent key={shopId} shopId={shopId} />;
}

function ShopReviewsContent({ shopId }: { shopId: string }) {
  const colors = useAppColors();
  const state = useShopReviews(shopId);
  const [photo, setPhoto] = useState<string | null>(null);
  return <SafeAreaView testID="shop-reviews-screen" nativeID={`shop-reviews-${shopId}`} className="flex-1 bg-surface" edges={["top", "bottom", "left", "right"]}>
    <StackHeader title="Đánh giá gian hàng" onBack={() => router.canGoBack() ? router.back() : router.replace({ pathname: "/shop/[shopId]", params: { shopId } })}
      rightAction={<IconButton label="Tìm đánh giá" size="lg" icon={<Search size={20} color={colors.ink} />} onPress={() => state.setShowSearch(!state.showSearch)} />} />
    {state.showSearch ? <TextInput testID="shop-review-search" accessibilityLabel="Tìm nội dung đánh giá" value={state.query} onChangeText={state.setQuery}
      autoFocus placeholder="Tìm trong đánh giá..." placeholderTextColor={colors.muted}
      className="mx-3 mb-2 min-h-12 rounded border border-card-border bg-surface-soft px-3 font-vietnam text-body-sm text-ink" /> : null}
    <BuyerList data={state.reviews} keyExtractor={(review) => review.id} resetKey={JSON.stringify([state.filter, state.tag, state.query])}
      contentContainerStyle={{ paddingBottom: 24 }}
      renderItem={({ item }) => <ShopReviewItem review={item} onPhoto={setPhoto} />}
      ListHeaderComponent={<View>
        <ShopRatingSummary summary={state.profile.summary} tag={state.tag} onTag={state.setTag} />
        <ShopReviewFilters active={state.filter} counts={state.counts} onSelect={state.setFilter} />
      </View>}
      ListEmptyComponent={<Text className="p-8 text-center font-vietnam text-body-sm text-muted">{!state.profile.shop ? "Gian hàng không tồn tại." : "Chưa có đánh giá phù hợp."}</Text>} />
    {photo ? <ShopReviewPhotoViewer source={photo} onClose={() => setPhoto(null)} /> : null}
  </SafeAreaView>;
}
