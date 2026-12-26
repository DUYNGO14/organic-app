import { AndroidTabBlurTarget } from "@/components/layout/BottomBar/AndroidTabBlurTarget";
import { OrdersScreen } from "@/features/orders";
import { MemberRoute } from "@/features/auth";

export default function Route() {
  return (
    <AndroidTabBlurTarget>
      <MemberRoute title="" showHeader={false} embedded backgroundClassName="bg-canvas">
        <OrdersScreen />
      </MemberRoute>
    </AndroidTabBlurTarget>
  );
}
