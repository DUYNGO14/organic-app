import { saveDemoVoucher, useVoucherStore } from "@/features/vouchers/public";
import { type DemoVoucher } from "@/types/voucher";
import { formatPrice } from "@/utils/pricing/format-price";
import { findVoucherRule } from "@/utils/promotions/voucher-rules";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

export function ShopVoucherItem({ voucher }: { voucher: DemoVoucher }) {
  const saved = useVoucherStore((state) => state.collectedIds.includes(voucher.id));
  const used = useVoucherStore((state) => state.usedIds.includes(voucher.id));
  const rule = findVoucherRule(voucher.id);
  const benefit = rule?.percent ? `Giảm ${rule.percent}%` : `${rule?.issuer === "shipping" ? "Freeship" : "Giảm"} ${formatPrice(rule?.amount ?? 0)}`;
  return <View className="w-48 flex-row items-center gap-2 rounded border border-dashed border-primary/30 bg-secondary-container p-2">
    <Pressable accessibilityRole="button" accessibilityLabel={`Điều kiện ${voucher.title}`} className="min-h-12 min-w-0 flex-1 justify-center"
      onPress={() => router.push({ pathname: "/campaign-voucher/[voucherId]", params: { voucherId: voucher.id } })}>
      <Text numberOfLines={2} className="font-vietnam text-label-sm text-on-secondary-container">{benefit}</Text>
      <Text className="mt-1 font-vietnam text-card-meta text-on-secondary-container">{rule?.minimumSpend ? `Đơn từ ${formatPrice(rule.minimumSpend)}` : "Không tối thiểu"}</Text>
      <Text className="mt-1 font-vietnam text-card-meta text-on-secondary-container">{rule?.issuer === "shop" ? "Mã của shop" : "Ưu đãi ADIGO"}</Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={`${saved ? "Đã lưu" : "Lưu mã"} ${voucher.code}`} disabled={saved || used}
      onPress={() => saveDemoVoucher(voucher)} className="min-h-12 justify-center rounded border border-primary/20 bg-surface px-2">
      <Text className="font-vietnam text-card-label text-primary">{used ? "Đã dùng" : saved ? "Đã lưu" : "Lưu mã"}</Text>
    </Pressable>
  </View>;
}
