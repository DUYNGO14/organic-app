import { ScrollToTopButton } from "@/components/common";
import {
ScreenSkeleton,
type ScreenLoadingProps,
} from "@/components/feedback/Skeleton/ScreenSkeleton";
import { QualityPromise } from "@/components/product/QualityPromise";
import { isCatalogApiConfigured } from "@/features/products/api/products.api";
import { CatalogStatus } from "@/features/products/components/product-list/CatalogStatus";
import { ProductFilterSheet } from "@/features/products/components/product-list/ProductFilterSheet";
import { ProductRowSeparator } from "@/features/products/components/product-list/ProductRowSeparator";
import { ProductSortSheet } from "@/features/products/components/product-list/ProductSortSheet";
import { useProductsScreen } from "@/features/products/hooks/use-products-screen";
import { emptyProductFilters } from "@/features/products/product-filters";
import type { ProductCategoryId } from "@/types/product";
import {
FlashList
} from "@shopify/flash-list";
import { Platform,Pressable,Text,View } from "react-native";
export default function ProductsScreen({
  initialSearch,
  initialCategoryId,
  isLoading = false,
}: ScreenLoadingProps & {
  initialSearch: string;
  initialCategoryId?: ProductCategoryId;
}) {
  const model = useProductsScreen({ initialSearch, initialCategoryId, isLoading });
  const { listRef, visibleProducts, onScroll, isFetchNextPageError, loadNextPage, isPending, isSearchPending, isPaused, t, isError, refetch, changeSearch, applyFilters, isFetchingNextPage, hasNextPage, catalogData, header, numColumns, renderProduct, showScrollToTop, sortSheetVisible, filterSheetVisible, scrollToTop, setSortSheetVisible, setSort, sort, certifications, filters, setFilterSheetVisible } = model;
  if(isLoading) return <ScreenSkeleton variant="catalog" />;
  return (
    <View className="flex-1 bg-canvas">
      <FlashList
        ref={listRef}
        className="flex-1 bg-canvas"
        contentContainerStyle={{ paddingBottom: Platform.OS === "android" ? 112 : 72, paddingHorizontal: 10 }}
        data={visibleProducts}
        onScroll={onScroll}
        scrollEventThrottle={32}
        keyboardShouldPersistTaps="handled"
        maintainVisibleContentPosition={{ disabled: true }}
        onEndReached={isCatalogApiConfigured && !isFetchNextPageError ? loadNextPage : undefined}
        onEndReachedThreshold={0.5}
        keyExtractor={(product) => product.id}
        ListEmptyComponent={
          isCatalogApiConfigured && (isPending || isSearchPending) ? (
            <CatalogStatus
              loading={!isPaused}
              message={isPaused ? t("products.waitingForANetworkConnection") : t("products.loadingProducts")}
            />
          ) : isCatalogApiConfigured && isError ? (
            <CatalogStatus
              message={t("products.couldNotLoadProducts")}
              onRetry={() => void refetch({ cancelRefetch: false })}
            />
          ) : (
            <View className="items-center px-6 py-12">
              <Text className="font-vietnam text-title-md text-ink">
                {t("products.productNotFound")}</Text>
              <Text className="mt-1 text-center font-vietnam text-body-sm text-muted">
                {t("products.changeCategoriesOrClearSomeFilters")}</Text>
              <Pressable
                accessibilityRole="button"
                className="mt-3 min-h-11 justify-center px-3"
                onPress={() => {
                  changeSearch("");
                  applyFilters(emptyProductFilters);
                }}
              >
                <Text className="font-vietnam text-label-md text-primary">
                  {t("products.clearSearchAndFilters")}</Text>
              </Pressable>
            </View>
          )
        }
        ListFooterComponent={
          isCatalogApiConfigured && isFetchingNextPage ? (
            <CatalogStatus message={t("products.loadingMoreProducts")} loading />
          ) : isCatalogApiConfigured && isPaused && hasNextPage ? (
            <CatalogStatus message={t("products.waitingForANetworkConnection")} />
          ) : isCatalogApiConfigured && isFetchNextPageError ? (
            <CatalogStatus message={t("products.couldNotLoadMoreProducts")} onRetry={loadNextPage} />
          ) : !isCatalogApiConfigured || (catalogData && !hasNextPage) ? (
            <QualityPromise />
          ) : null
        }
        ListHeaderComponent={header}
        numColumns={numColumns}
        renderItem={renderProduct}
        ItemSeparatorComponent={ProductRowSeparator}
      />

      {showScrollToTop && !sortSheetVisible && !filterSheetVisible ? (
        <ScrollToTopButton onPress={scrollToTop} />
      ) : null}

      <ProductSortSheet
        onClose={() => setSortSheetVisible(false)}
        onSelect={(value) => {
          scrollToTop();
          setSort(value);
        }}
        selected={sort}
        visible={sortSheetVisible}
      />
      {filterSheetVisible ? (
        <ProductFilterSheet
          certifications={certifications}
          filters={filters}
          onApply={applyFilters}
          onClose={() => setFilterSheetVisible(false)}
        />
      ) : null}
    </View>
  );
}
