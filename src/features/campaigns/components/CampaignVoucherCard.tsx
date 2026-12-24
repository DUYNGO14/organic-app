import { useState } from "react";
import { Text } from "react-native";
import { VoucherCard, VoucherConditionsSheet, useVoucherStore, saveDemoVoucher, applyDemoVoucher,
  useVoucherNow, type DemoVoucher } from "@/features/vouchers";

export function CampaignVoucherCard({ voucher }: { voucher: DemoVoucher }) {
  const collected = useVoucherStore((state) => state.collectedIds.includes(voucher.id));
  const used = useVoucherStore((state) => state.usedIds.includes(voucher.id));
  const [details, setDetails] = useState(false);
  const now = useVoucherNow();
  const action = () => collected ? applyDemoVoucher(voucher) : saveDemoVoucher(voucher);
  return <>
    <VoucherCard voucher={voucher} collected={collected} now={now}
      actionLabel={used ? "Đã sử dụng" : collected ? "Dùng ngay" : "Nhận mã"}
      onAction={used ? undefined : action} onDetails={() => setDetails(true)} />
    {used && <Text className="font-vietnam text-body-sm text-muted">Đã sử dụng trong đơn thử</Text>}
    {details && <VoucherConditionsSheet voucher={voucher} collected={collected} now={now}
      onClose={() => setDetails(false)} onAction={action} />}
  </>;
}
