import { productCategories } from "@/features/products/api/fixtures/catalog.data";
import ProductsScreen from "@/features/products/screens/ProductsScreen";
import { useLocalSearchParams } from "expo-router";
import { AndroidTabBlurTarget } from "@/components/layout/AndroidTabBlurTarget";

export default function CategoriesRoute() {
  const { query, categoryId, resetId } = useLocalSearchParams<{
    query?: string | string[];
    categoryId?: string | string[];
    resetId?: string;
  }>();
  const initialSearch = (Array.isArray(query) ? query[0] : query)?.trim() ?? "";
  const requestedId = Array.isArray(categoryId) ? categoryId[0] : categoryId;
  const initialCategoryId = productCategories.find(
    ({ id }) => id === requestedId,
  )?.id;

  return (
    <AndroidTabBlurTarget>
      <ProductsScreen
        key={JSON.stringify([initialSearch, initialCategoryId, resetId])}
        initialSearch={initialSearch}
        initialCategoryId={initialCategoryId}
      />
    </AndroidTabBlurTarget>
  );
}
