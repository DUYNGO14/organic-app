import {
type ScreenLoadingProps
} from "@/components/feedback/Skeleton/ScreenSkeleton";
import { isCatalogApiConfigured } from "@/features/products/api/products.api";
import type { ProductSortId } from "@/features/products/api/products.types";
import { useInfiniteProducts } from "@/features/products/hooks/products.queries";
import { emptyProductFilters,type ProductFilters } from "@/features/products/product-filters";
import { useAppColors } from "@/hooks/use-app-colors";
import { useScrollToTopVisibility } from "@/hooks/use-scroll-to-top-visibility";
import { useAppTranslation } from "@/localization/content";
import type { CatalogProduct,ProductCategoryId } from "@/types/product";
import {
type FlashListRef
} from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect,useRef,useState } from "react";
import { useWindowDimensions } from "react-native";
export function useCatalogQuery({
  initialSearch,
  initialCategoryId,
  isLoading = false,
}: ScreenLoadingProps & {
  initialSearch: string;
  initialCategoryId?: ProductCategoryId;
}) {
  const { t, localize } = useAppTranslation();
  const { width } = useWindowDimensions();
  const numColumns = width >= 1024 ? 4 : width >= 640 ? 3 : 2;
  const colors = useAppColors();
  const queryClient = useQueryClient();
  const listRef = useRef<FlashListRef<CatalogProduct>>(null);
  const { visible: showScrollToTop, onScroll, hide: hideScrollToTop } = useScrollToTopVisibility();
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch.trim());
  const [sort, setSort] = useState<ProductSortId>("harvest");
  const [filters, setFilters] = useState<ProductFilters>(() =>
    initialCategoryId
      ? { ...emptyProductFilters, categoryIds: [initialCategoryId] }
      : emptyProductFilters,
  );
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);
  const [sortSheetVisible, setSortSheetVisible] = useState(false);
  useEffect(() => {
    if(!isCatalogApiConfigured) return;
    const timeout = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timeout);
  }, [search]);
  const {
    data: catalogData,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    isPending,
    isPaused,
    isError,
    refetch,
  } = useInfiniteProducts({
    query: debouncedSearch || undefined,
    categoryIds: filters.categoryIds.length ? [...filters.categoryIds].sort() : undefined,
    season: filters.season === "all" ? undefined : filters.season,
    certifications: filters.certifications.length ? [...filters.certifications].sort() : undefined,
    priceBand: filters.priceBand ?? undefined,
    sort,
  });
  const isSearchPending = isCatalogApiConfigured && search.trim() !== debouncedSearch;
  return { initialSearch, initialCategoryId, isLoading, t, localize, width, numColumns, colors, queryClient, listRef, showScrollToTop, onScroll, hideScrollToTop, search, setSearch, debouncedSearch, setDebouncedSearch, sort, setSort, filters, setFilters, filterSheetVisible, setFilterSheetVisible, sortSheetVisible, setSortSheetVisible, catalogData, fetchNextPage, hasNextPage, isFetching, isFetchingNextPage, isFetchNextPageError, isPending, isPaused, isError, refetch, isSearchPending };
}
