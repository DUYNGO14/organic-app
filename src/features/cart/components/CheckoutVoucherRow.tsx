import { Pressable, Text, View } from "react-native";
import { Checkbox } from "@/components/common";
import { demoVouchers, saveDemoVoucher } from "@/features/vouchers";
import { voucherUseReason } from "@/utils/voucher-eligibility";
import type { PromotionLine, VoucherBuyer, VoucherRule } from "@/types/buyer-promotion";

export function CheckoutVoucherRow({ rule, lines, buyer, selected, onSelect }: {
  rule: VoucherRule; lines: readonly PromotionLine[]; buyer: VoucherBuyer; selected: boolean; onSelect: () => void;
}) {
  const reason = voucherUseReason(rule, lines, buyer);
  const voucher = demoVouchers.find((item) => item.id === rule.id);
  const claimable = !buyer.collectedIds.includes(rule.id) && !buyer.usedIds.includes(rule.id);
  return <View className="gap-1 rounded-lg border border-card-border bg-surface p-3">
    <Checkbox checked={selected} label={rule.code} description={voucher?.title}
      disabled={Boolean(reason) && !selected} onCheckedChange={onSelect} />
    {reason && <Text className="font-vietnam text-body-sm text-muted">{reason}</Text>}
    {claimable && voucher && <Pressable accessibilityRole="button" accessibilityLabel={`Nhận mã ${rule.code}`}
      className="min-h-10 justify-center" onPress={() => saveDemoVoucher(voucher)}>
      <Text className="font-vietnam text-body-sm text-primary">Nhận mã vào ví</Text>
    </Pressable>}
  </View>;
}
