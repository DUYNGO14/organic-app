import { isCatalogApiConfigured } from "@/features/products/api/products.api";
import { CatalogProductCard } from "@/features/products/components/product-list/CatalogProductCard";
import { productKeys } from "@/features/products/hooks/products.queries";
import type { useCatalogSelection } from "@/features/products/hooks/use-catalog-selection";
import { type ProductFilters } from "@/features/products/product-filters";
import type { CatalogProduct } from "@/types/product";
import {
type ListRenderItem
} from "@shopify/flash-list";
import { router } from "expo-router";
import { useCallback,type SetStateAction } from "react";
export function useCatalogActions(model: ReturnType<typeof useCatalogSelection>) {
  const { queryClient, listRef, hideScrollToTop, setSearch, setDebouncedSearch, setFilters, catalogData, fetchNextPage, hasNextPage, isFetching, isPaused, isSearchPending, visibleProducts } = model;
  const scrollToTop = useCallback((animated = false) => {
    listRef.current?.scrollToOffset({ offset: 0, animated });
    if(!animated) hideScrollToTop();
  }, [hideScrollToTop, listRef]);
  const changeSearch = useCallback((value: string) => {
    scrollToTop();
    setSearch(value);
    if(!value.trim()) setDebouncedSearch("");
  }, [scrollToTop, setDebouncedSearch, setSearch]);
  function loadNextPage() {
    if(!hasNextPage || isFetching || isPaused || isSearchPending) return;
    void fetchNextPage({ cancelRefetch: false });
  }
  const openProduct = useCallback((product: CatalogProduct) => {
    if(isCatalogApiConfigured) {
      queryClient.setQueryData(productKeys.detail(product.id), product);
    }
    router.push({
      pathname: "/(product)/product/[productId]",
      params: { productId: product.id },
    }, { inTransition: true });
  }, [queryClient]);
  const renderProduct = useCallback<ListRenderItem<CatalogProduct>>(
    ({ item }) => (
      <CatalogProductCard
        className="mx-1.5 flex-1"
        onPress={openProduct}
        product={item}
      />
    ),
    [openProduct],
  );
  const applyFilters = useCallback((nextFilters: SetStateAction<ProductFilters>) => {
    scrollToTop();
    setFilters(nextFilters);
  }, [scrollToTop, setFilters]);
  const activeProductCount = catalogData?.pages[0]?.total ?? visibleProducts.length;
  return { ...model, scrollToTop, changeSearch, loadNextPage, openProduct, renderProduct, applyFilters, activeProductCount };
}
