import { requestSignIn } from "@/features/auth/public";
import { useVoucherStore } from "@/features/vouchers/store/voucher.store";
import { localizeContent } from "@/localization/content";
import { type DemoVoucher } from "@/types/voucher";
import { recordPromotionEvent } from "@/utils/promotions/promotion-events";
import { findVoucherRule } from "@/utils/promotions/voucher-rules";
import { getVoucherStatus } from "@/utils/promotions/voucher-status";
import { router } from "expo-router";
import Toast from "react-native-toast-message";

export function saveDemoVoucher(voucher: DemoVoucher) {
  requestSignIn(() => {
    const state = useVoucherStore.getState();
    const reason = state.collectResult(voucher.id);
    if(!reason) recordPromotionEvent({ kind: "claim", buyerId: state.buyerId, subjectId: voucher.id, at: Date.now() });
    Toast.show({ type: reason ? "info" : "success", text1: reason ?? "Đã lưu vào ví voucher", text2: localizeContent(voucher.title) });
  });
}

export function applyDemoVoucher(voucher: DemoVoucher) {
  requestSignIn(() => {
    const state = useVoucherStore.getState(), rule = findVoucherRule(voucher.id);
    if(getVoucherStatus(voucher) !== "active" || !rule || !state.collectedIds.includes(voucher.id) || state.usedIds.includes(voucher.id)) {
      Toast.show({ type: "info", text1: "Voucher chưa nhận, đã dùng hoặc hết hạn." });
      return;
    }
    if(rule.productIds?.length === 1) router.push({ pathname: "/product/[productId]", params: { productId: rule.productIds[0] } });
    else if(rule.shopId) router.push({ pathname: "/shop/[shopId]", params: { shopId: rule.shopId } });
    else router.navigate("/(tabs)/categories");
  });
}
