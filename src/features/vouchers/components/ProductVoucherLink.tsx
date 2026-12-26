import { useVoucherNow } from "@/features/vouchers/hooks/use-voucher-now";
import { buyerVoucherRules } from "@/fixtures/promotions/buyer-vouchers.data";
import { router } from "expo-router";
import { Pressable, Text } from "react-native";

export function ProductVoucherLink({ productId, shopId }: { productId: string; shopId: string }) {
  const now = useVoucherNow();
  const voucher = buyerVoucherRules.find((rule) => rule.issuer === "shop" && rule.shopId === shopId
    && (!rule.productIds?.length || rule.productIds.includes(productId)) && rule.startsAt <= now && rule.expiresAt > now);
  if(!voucher) return null;
  return <Pressable accessibilityRole="button" className="min-h-10 justify-center"
    onPress={() => router.push({ pathname: "/campaign-voucher/[voucherId]", params: { voucherId: voucher.id } })}>
    <Text className="font-vietnam text-body-sm text-primary">Voucher của shop · Xem điều kiện và nhận mã ›</Text>
  </Pressable>;
}
