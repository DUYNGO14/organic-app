import { Image } from "expo-image";
import { View } from "react-native";
import { CommerceFilteredIllustration } from "@/components/feedback/CommerceFilteredIllustration";

const artwork = {
  cart: require("@/assets/images/empty/empty-cart.png"),
  orders: require("@/assets/images/empty/empty-orders.png"),
};

export function CommerceEmptyIllustration({ kind }: { kind: "cart" | "orders" | "filtered" }) {
  if (kind === "filtered") return <CommerceFilteredIllustration />;
  return <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    className="mb-5 h-56 w-56">
    <Image testID={`empty-illustration-${kind}`} source={artwork[kind]} contentFit="contain"
      style={{ width: "100%", height: "100%" }} />
  </View>;
}
