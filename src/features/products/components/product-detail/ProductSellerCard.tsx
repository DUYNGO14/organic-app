import type { Product } from "@/types/product";
import { PrimaryBtn } from "@/components/common";
import { useProductSeller } from "@/features/products/hooks/use-product-seller";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { DetailCard } from "@/features/products/components/product-detail/DetailCard";
import { ProductVoucherLink } from "@/features/vouchers";

export function ProductSellerCard({ product }: { product: Product }) {
  const { shop, productCount, rating, soldCount } = useProductSeller(product);
  if (!shop) return null;
  return (
    <DetailCard>
      <View className="flex-row items-center gap-2">
        <View className="h-11 w-11 items-center justify-center rounded-full bg-secondary-container">
          <Text className="font-vietnam text-label-lg text-on-secondary-container">{shop.initials}</Text>
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className="font-vietnam text-label-md text-ink">{shop.name}</Text>
          <Text className="font-vietnam text-body-sm text-muted">{shop.location}</Text>
        </View>
        <PrimaryBtn title="Xem shop" variant="secondary" style={{ paddingHorizontal: 10 }} labelClassName="text-label-sm"
          onPress={() => router.push({ pathname: "/shop/[shopId]", params: { shopId: shop.id } })} />
      </View>
      <View className="mt-3 flex-row border-t border-card-border pt-3">
        <View className="flex-1 items-center border-r border-card-border">
          <Text className="font-vietnam text-label-md text-ink">{productCount}</Text>
          <Text className="font-vietnam text-body-sm text-muted">Sản phẩm</Text>
        </View>
        <View className="flex-1 items-center border-r border-card-border">
          <Text className="font-vietnam text-label-md text-ink">{rating?.toFixed(1) ?? "—"}</Text>
          <Text className="font-vietnam text-body-sm text-muted">Đánh giá</Text>
        </View>
        <View className="flex-1 items-center">
          <Text className="font-vietnam text-label-md text-ink">{soldCount.toLocaleString("vi-VN")}</Text>
          <Text className="font-vietnam text-body-sm text-muted">Đã bán</Text>
        </View>
      </View>
      <ProductVoucherLink productId={product.id} shopId={shop.id} />
    </DetailCard>
  );
}
