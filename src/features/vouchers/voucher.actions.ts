import { useCartStore } from "@/features/cart";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import { getVoucherStatus, type DemoVoucher } from "./api/fixtures/voucher.data";
import { useVoucherStore } from "./store/voucher.store";

export function saveDemoVoucher(voucher: DemoVoucher) {
  const saved = useVoucherStore.getState().collect(voucher.id);
  Toast.show({
    type: saved ? "success" : "info",
    text1: saved ? "Đã lưu vào ví voucher" : "Voucher đã có trong ví",
    text2: voucher.title,
  });
}

export function applyDemoVoucher(voucher: DemoVoucher) {
  if (getVoucherStatus(voucher) !== "active" || !voucher.cartType || !useVoucherStore.getState().collectedIds.includes(voucher.id)) return;
  const cart = useCartStore.getState();
  cart.setAppliedVouchers({ ...cart.appliedVouchers, [voucher.cartType]: voucher.code });
  Toast.show({
    type: "success",
    text1: `Đã chọn mã ${voucher.code}`,
    text2: "Chọn sản phẩm rồi xem ưu đãi trong giỏ hàng.",
  });
  router.navigate("/(tabs)/categories");
}
