import { StackHeader } from "@/components/layout";
import { CampaignVoucherCard } from "@/features/campaigns/components/CampaignVoucherCard";
import { demoVouchers } from "@/fixtures/promotions/vouchers.data";
import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function CampaignVoucherScreen() {
  const { voucherId } = useLocalSearchParams<{ voucherId: string }>();
  const voucher = demoVouchers.find((item) => item.id === voucherId);
  return <SafeAreaView className="flex-1 bg-canvas">
    <StackHeader title="Ưu đãi voucher" onBack={() => router.canGoBack() ? router.back() : router.replace("/voucher-collection")} />
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Text className="font-vietnam text-body-sm text-muted">Ưu đãi mẫu · Chỉ dùng trong đơn thử trên thiết bị này.</Text>
      {voucher ? <CampaignVoucherCard voucher={voucher} /> : <Text className="font-vietnam text-body-md text-muted">Voucher không còn khả dụng.</Text>}
    </ScrollView>
  </SafeAreaView>;
}
