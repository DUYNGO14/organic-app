import { useAuthStore } from "@/features/auth/auth.store";
import { MemberPrompt } from "@/features/auth/components/MemberPrompt";
import OrdersScreen from "@/features/orders/screens/OrdersScreen";
import { ScrollView } from "react-native";
import { AndroidTabBlurTarget } from "@/components/layout/BottomBar/AndroidTabBlurTarget";

export default function OrdersRoute() {
  const session = useAuthStore((state) => state.session);

  return <AndroidTabBlurTarget>{session ? <OrdersScreen /> : (
    <ScrollView className="flex-1 bg-canvas" contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 16 }}>
      <MemberPrompt />
    </ScrollView>
  )}</AndroidTabBlurTarget>;
}
