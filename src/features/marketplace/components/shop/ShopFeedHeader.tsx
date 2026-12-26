import { router } from "expo-router";
import { ScrollView, Pressable, Text, View } from "react-native";
import type { ShopProfile } from "@/features/marketplace/hooks/use-shop-profile";
import { ShopHero } from "@/features/marketplace/components/shop/ShopHero";
import { ShopTabs, type ShopTab } from "@/features/marketplace/components/shop/ShopTabs";
import { ShopVoucherItem } from "@/features/marketplace/components/shop/ShopVoucherItem";
import { ShopBestSellerCard } from "@/features/marketplace/components/shop/ShopBestSellerCard";

export function ShopFeedHeader({ profile, tab, onTab, onSupport, onCategory }: {
  profile: ShopProfile; tab: ShopTab; onTab: (tab: ShopTab) => void; onSupport: () => void; onCategory: (id: string) => void;
}) {
  const shop = profile.shop!;
  const reviews = () => router.push({ pathname: "/shop-reviews/[shopId]", params: { shopId: shop.id } });
  return <View className="pb-2">
    <ShopHero profile={profile} onSupport={onSupport} onReviews={reviews} onVoucher={() => {
      const voucher = profile.vouchers[0];
      if (voucher) router.push({ pathname: "/campaign-voucher/[voucherId]", params: { voucherId: voucher.id } });
    }} />
    <ShopTabs active={tab} productCount={profile.products.length} onSelect={onTab} />
    {tab === "home" ? <View className="gap-3 pt-3">
      {profile.vouchers.length ? <View className="gap-2">
        <Text className="px-3 font-vietnam text-label-md text-ink">Voucher & ưu đãi</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
          {profile.vouchers.map((voucher) => <ShopVoucherItem key={voucher.id} voucher={voucher} />)}
        </ScrollView>
      </View> : null}
      {profile.bestSellers.length ? <View className="gap-2">
        <View className="flex-row items-center justify-between px-3">
          <Text className="font-vietnam text-label-md text-ink">Sản phẩm bán chạy</Text>
          <Pressable accessibilityRole="button" onPress={() => onTab("products")} className="min-h-12 justify-center"><Text className="font-vietnam text-body-sm text-primary">Xem tất cả ›</Text></Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
          {profile.bestSellers.map((product) => <ShopBestSellerCard key={product.id} product={product} />)}
        </ScrollView>
      </View> : null}
    </View> : null}
    {tab === "categories" ? <View className="flex-row flex-wrap gap-2 p-3">
      {profile.categories.map((category) => <Pressable key={category.id} accessibilityRole="button" onPress={() => onCategory(category.id)}
        className="min-h-12 justify-center rounded-full border border-card-border bg-secondary-container px-3">
        <Text className="font-vietnam text-body-sm text-on-secondary-container">{category.label}</Text>
      </Pressable>)}
    </View> : null}
    {tab === "stories" ? <View className="m-3 gap-3 rounded-lg border border-card-border p-3">
      <Text className="font-vietnam text-label-lg text-ink">Về {shop.name}</Text><Text className="font-vietnam text-body-md text-muted">{shop.description}</Text>
      <Text className="font-vietnam text-label-md text-ink">Chính sách của shop</Text><Text className="font-vietnam text-body-sm text-muted">{shop.policy}</Text>
    </View> : null}
    {tab === "home" || tab === "products" ? <Text className="px-3 pb-2 pt-4 font-vietnam text-label-md text-ink">Tất cả sản phẩm ({profile.products.length})</Text> : null}
  </View>;
}
