import { DemoVoucher } from "@/types/voucher";
export function getVoucherStatus(voucher: DemoVoucher, at = Date.now()) {
  if(at < voucher.startsAt) return "upcoming" as const;
  if(at >= voucher.expiresAt) return "expired" as const;
  return "active" as const;
}
