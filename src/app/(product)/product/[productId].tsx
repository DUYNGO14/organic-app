import { ProductDetailScreen } from "@/features/products";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProductDetailRoute() {
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
      <ProductDetailScreen />
    </SafeAreaView>
  );
}
