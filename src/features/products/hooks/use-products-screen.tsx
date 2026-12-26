import {
type ScreenLoadingProps
} from "@/components/feedback/Skeleton/ScreenSkeleton";
import { useCatalogActions } from "@/features/products/hooks/use-catalog-actions";
import { useCatalogHeader } from "@/features/products/hooks/use-catalog-header";
import { useCatalogQuery } from "@/features/products/hooks/use-catalog-query";
import { useCatalogSelection } from "@/features/products/hooks/use-catalog-selection";
import type { ProductCategoryId } from "@/types/product";
export function useProductsScreen({
  initialSearch,
  initialCategoryId,
  isLoading = false,
}: ScreenLoadingProps & {
  initialSearch: string;
  initialCategoryId?: ProductCategoryId;
}) {
  const query = useCatalogQuery({ initialSearch, initialCategoryId, isLoading });
  const selection = useCatalogSelection(query);
  const actions = useCatalogActions(selection);
  return useCatalogHeader(actions);
}
