import { StackHeader } from "@/components/layout";
import { CampaignVoucherCard } from "@/features/campaigns/components/CampaignVoucherCard";
import { loadCampaigns } from "@/features/campaigns/services/campaigns.service";
import { campaignIsActive } from "@/features/campaigns/utils/campaign-eligibility";
import { CatalogProductCard } from "@/features/products";
import { useVoucherNow } from "@/features/vouchers/public";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import { demoVouchers } from "@/fixtures/promotions/vouchers.data";
import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function CampaignScreen() {
  const { campaignId } = useLocalSearchParams<{ campaignId: string }>();
  const { data, isPending, isError, refetch } = useQuery({ queryKey: ["buyer-campaigns", "demo-v1"], queryFn: loadCampaigns });
  const campaign = data?.find((item) => item.id === campaignId);
  const now = useVoucherNow();
  const active = campaign && campaignIsActive(campaign, now);
  return <SafeAreaView className="flex-1 bg-canvas">
    <StackHeader title={campaign?.title ?? "Chương trình ưu đãi"} onBack={() => router.canGoBack() ? router.back() : router.replace("/(tabs)/home")} />
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Text className="font-vietnam text-body-sm text-muted">Chương trình mẫu · Không phát sinh ưu đãi hoặc giao dịch thật.</Text>
      {isPending ? <Text className="font-vietnam text-body-md text-muted">Đang tải chương trình…</Text>
        : isError ? <Text accessibilityRole="button" onPress={() => void refetch()} className="font-vietnam text-body-md text-primary">Không tải được. Chạm để thử lại.</Text>
          : !active ? <Text className="font-vietnam text-body-md text-muted">Chương trình chưa bắt đầu hoặc đã kết thúc.</Text> : <>
            <Text className="font-vietnam text-body-md text-ink">{campaign.description}</Text>
            {demoVouchers.filter((voucher) => campaign.voucherIds.includes(voucher.id)).map((voucher) => <CampaignVoucherCard key={voucher.id} voucher={voucher} />)}
            <Text className="font-vietnam text-title-md text-ink">Sản phẩm tham gia</Text>
            <View className="flex-row flex-wrap">
              {catalogProducts.filter((product) => campaign.productIds.includes(product.id)).map((product) => <View key={product.id} className="w-1/2 p-1">
                <CatalogProductCard product={product} onPress={() => router.push({ pathname: "/product/[productId]", params: { productId: product.id } })} />
              </View>)}
            </View>
          </>}
    </ScrollView>
  </SafeAreaView>;
}
