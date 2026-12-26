import { saveDemoVoucher } from "@/features/vouchers/public";
import { demoVouchers } from "@/fixtures/promotions/vouchers.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { localizeContent } from "@/localization/content";
import type { PromotionLine, VoucherBuyer, VoucherRule } from "@/types/buyer-promotion";
import { voucherUseReason } from "@/utils/promotions/voucher-eligibility";
import { Check, Ticket } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export function CheckoutVoucherRow({ rule, lines, buyer, selected, onSelect }: {
  rule: VoucherRule; lines: readonly PromotionLine[]; buyer: VoucherBuyer; selected: boolean; onSelect: () => void;
}) {
  const colors = useAppColors();
  const reason = voucherUseReason(rule, lines, buyer);
  const voucher = demoVouchers.find((item) => item.id === rule.id);
  const claimable = !buyer.collectedIds.includes(rule.id) && !buyer.usedIds.includes(rule.id);
  const disabled = Boolean(reason) && !selected;
  return <View className={`gap-2 rounded-lg border p-3 ${selected ? "border-primary bg-primary-container/40" : "border-card-border bg-surface"}`}>
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: selected, disabled }} disabled={disabled} onPress={onSelect}
      className="min-h-14 flex-row items-center gap-3 active:opacity-70">
      <View className={`h-10 w-10 items-center justify-center rounded-md ${selected ? "bg-primary-container" : "bg-surface-container-low"}`}>
        <Ticket size={19} color={selected ? colors.primary : colors.muted} />
      </View>
      <View className="min-w-0 flex-1 gap-1">
        <Text numberOfLines={1} className="font-vietnam text-body-emphasis text-ink">{voucher ? localizeContent(voucher.title) : rule.code}</Text>
        <Text numberOfLines={2} className="font-vietnam text-body-sm text-muted">{voucher ? localizeContent(voucher.summary) : rule.code}</Text>
      </View>
      <View className={`h-5 w-5 items-center justify-center rounded border ${selected ? "border-primary bg-primary" : "border-border-strong bg-surface"}`}>
        {selected ? <Check size={13} color={colors.onPrimary} strokeWidth={3} /> : null}
      </View>
    </Pressable>
    {reason && !selected ? <Text className="pl-[52px] font-vietnam text-body-sm text-muted">{reason}</Text> : null}
    {claimable && voucher ? <Pressable accessibilityRole="button" accessibilityLabel={`Nhận mã ${rule.code}`}
      className="min-h-9 self-start justify-center pl-[52px]" onPress={() => saveDemoVoucher(voucher)}>
      <Text className="font-vietnam text-label-md text-primary">Nhận mã vào ví</Text>
    </Pressable> : null}
  </View>;
}
