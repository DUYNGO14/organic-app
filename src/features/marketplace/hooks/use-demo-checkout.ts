import { useRef } from "react";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import { selectDeliveryAddress, useCartStore, type CartLine } from "@/features/cart/public";
import { useDemoOrderStore } from "@/features/marketplace/store/demo-orders.store";

export function useDemoCheckout(lines: CartLine[], fromCart: boolean, onClose: () => void) {
  const busy = useRef(false);
  return () => {
    if (busy.current) return;
    busy.current = true;
    const state = useCartStore.getState();
    const orders = useDemoOrderStore.getState();
    orders.startCheckout(lines, fromCart);
    const placed = orders.placeOrder(selectDeliveryAddress(state), {}, false, state.appliedVouchers, state.paymentMethod);
    if (!placed?.length) {
      busy.current = false;
      Toast.show({ type: "error", text1: "Chưa thể đặt đơn thử", text2: "Vui lòng kiểm tra địa chỉ, số lượng và tồn kho." });
      return;
    }
    onClose();
    Toast.show({ type: "success", text1: `Đã tạo ${placed.length} đơn thử`, text2: "Không thu tiền hoặc gửi đơn đến người bán." });
    router.navigate("/(tabs)/orders");
  };
}
