import { useAuthStore } from "@/features/auth/auth.store";
import { requestSignIn } from "@/features/auth/store/member-access";
import { formatDeliveryAddress, selectCartQuantity, selectDeliveryAddress, useCartStore } from "@/features/cart/store/cart.store";
import { selectUnreadNotificationCount, useNotificationStore } from "@/features/notifications/store/notifications.store";
import { router, usePathname } from "expo-router";
import { Keyboard } from "react-native";

/** Shared navigation and live buyer counts for every app header. */
export function useAppHeader() {
  const pathname = usePathname();
  const session = useAuthStore((state) => state.session);
  const address = useCartStore(selectDeliveryAddress);
  const quantity = useCartStore(selectCartQuantity);
  const unread = useNotificationStore(selectUnreadNotificationCount);
  const dismissKeyboard = (action: () => void) => { Keyboard.dismiss(); action(); };
  return {
    quantity: session ? quantity : 0,
    unread: session ? unread : 0,
    addressLabel: session && address ? "Giao đến: " + formatDeliveryAddress(address) : "Chọn địa chỉ giao hàng",
    openHome: () => dismissKeyboard(() => router.navigate("/(tabs)/home")),
    openSearch: () => dismissKeyboard(() => { if (pathname !== "/search") router.push("/search"); }),
    openScanner: () => dismissKeyboard(() => { if (pathname !== "/scan-qr") router.push("/scan-qr"); }),
    openCart: () => dismissKeyboard(() => requestSignIn(() => { if (pathname !== "/cart") router.navigate("/cart"); })),
    openNotifications: () => dismissKeyboard(() => requestSignIn(() => { if (pathname !== "/notifications") router.navigate("/notifications"); })),
    openAddress: () => dismissKeyboard(() => requestSignIn(() => { if (pathname !== "/address-book") router.push("/address-book"); })),
  };
}
