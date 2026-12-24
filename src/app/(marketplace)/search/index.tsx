import ProductSearchScreen from "@/features/products/screens/product-search-screen";
import { useLocalSearchParams } from "expo-router";

export default function SearchRoute() {
  const params = useLocalSearchParams<{ q?: string; shopId?: string; editing?: string }>();
  return <ProductSearchScreen key={JSON.stringify(params)} initialQuery={params.q} shopId={params.shopId} editing={params.editing === "1"} />;
}
