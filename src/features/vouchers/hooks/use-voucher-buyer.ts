import { useVoucherStore } from "@/features/vouchers/store/voucher.store";
import { voucherBuyer } from "@/features/vouchers/store/voucher-buyers";
import { useVoucherNow } from "@/features/vouchers/hooks/use-voucher-now";

export function useVoucherBuyer() {
  useVoucherNow();
  const state = useVoucherStore();
  return voucherBuyer(state.buyerId, state);
}
