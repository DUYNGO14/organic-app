import { useVoucherStore } from "../store/voucher.store";
import { voucherBuyer } from "../store/voucher-buyers";
import { useVoucherNow } from "./use-voucher-now";

export function useVoucherBuyer() {
  useVoucherNow();
  const state = useVoucherStore();
  return voucherBuyer(state.buyerId, state);
}
