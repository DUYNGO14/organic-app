import { lazy, Suspense } from "react";
import { ActivityIndicator, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import type { CheckoutBottomSheetProps } from "@/features/cart/components/CheckoutBottomSheet";

const CheckoutSheet = lazy(() => import("@/features/cart/components/CheckoutBottomSheet").then((module) => ({ default: module.CheckoutBottomSheet })));

/** Load checkout at the purchase boundary so cart's public API stays free of eager UI cycles. */
export function CheckoutBottomSheet(props: CheckoutBottomSheetProps) {
  const colors = useAppColors();
  return (
    <Suspense fallback={
      <View accessibilityLabel="Đang mở thanh toán" className="absolute inset-0 items-center justify-center bg-photo-scrim/20">
        <ActivityIndicator color={colors.primary} />
      </View>
    }>
      <CheckoutSheet {...props} />
    </Suspense>
  );
}
