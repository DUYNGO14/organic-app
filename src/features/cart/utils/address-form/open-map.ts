import type { useAddressFormState } from "@/features/cart/hooks/use-address-form-state";
import {
Linking
} from "react-native";
export function createOpenMap(context: Pick<ReturnType<typeof useAddressFormState>, "t" | "coordinates" | "setLocationMessage">) {
  const { t, coordinates, setLocationMessage } = context;
  return function openMap() {
    if(!coordinates) return;
    const query = encodeURIComponent(
      `${coordinates.latitude},${coordinates.longitude}`,
    );
    void Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${query}`,
    ).catch(() => setLocationMessage(t("cart.couldNotOpenMapsOnThis")));
  };
}
