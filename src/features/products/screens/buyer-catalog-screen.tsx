import { SafeAreaView } from "react-native-safe-area-context";
import { StackHeader } from "@/components/layout";
import { useLocalSearchParams } from "expo-router";
import { BuyerProductList } from "@/features/products/components/product-list/BuyerProductList";

export function BuyerCatalogScreen() {
  const { categoryId, collection } = useLocalSearchParams<{ categoryId?: string; collection?: string }>();
  const flashSale = collection === "flash-sale";
  return <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
    <StackHeader title={flashSale ? "Flash Sale" : "Sản phẩm"} />
    <BuyerProductList key={JSON.stringify([categoryId, flashSale])} categoryId={categoryId} collection={flashSale ? "flash-sale" : undefined} />
  </SafeAreaView>;
}
