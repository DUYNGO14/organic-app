import { useAppTranslation } from "@/localization/content";
import { useTranslation } from "react-i18next";
import { IconButton, PrimaryBtn, ScrollToTopButton } from "@/components/common";
import {
  ScreenSkeleton,
  type ScreenLoadingProps,
} from "@/components/common/Skeleton/ScreenSkeleton";
import { addToCart } from "@/features/cart/store/add-to-cart";
import { QualityPromise } from "@/components/product/QualityPromise";
import {
  catalogProducts,
  productCategories,
} from "@/features/products/api/fixtures/catalog.data";
import { ProductSearchBar } from "@/components/product/ProductSearchBar";
import { useProductSearchVisibility } from "@/components/product/product-search-visibility";
import { AppliedProductFilters } from "@/features/products/components/product-list/AppliedProductFilters";
import { CatalogProductCard } from "@/features/products/components/product-list/CatalogProductCard";
import { ProductFilterSheet } from "@/features/products/components/product-list/ProductFilterSheet";
import { ProductSortSheet } from "@/features/products/components/product-list/ProductSortSheet";
import { isCatalogApiConfigured } from "@/features/products/api/products.api";
import { productKeys, useInfiniteProducts } from "@/features/products/hooks/products.queries";
import type { ProductSortId } from "@/features/products/api/products.types";
import { emptyProductFilters, type ProductFilters } from "@/features/products/product-filters";
import { useAppColors } from "@/hooks/use-app-colors";
import { useScrollToTopVisibility } from "@/hooks/use-scroll-to-top-visibility";
import type { CatalogProduct, ProductCategoryId } from "@/types/product";
import {
  FlashList,
  type FlashListRef,
  type ListRenderItem,
} from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import {
  ArrowDownUp,
  ChevronDown,
  SlidersHorizontal,
  Sprout,
} from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState, type SetStateAction } from "react";
import { ActivityIndicator, Keyboard, Pressable, Text, useWindowDimensions, View } from "react-native";

function CatalogStatus({
  message,
  loading,
  onRetry,
}: {
  message: string;
  loading?: boolean;
  onRetry?: () => void;
}) {
  const { t } = useTranslation();
  const { primary } = useAppColors();

  return (
    <View className="items-center gap-2 px-4 py-6" accessibilityLiveRegion="polite">
      {loading ? <ActivityIndicator color={primary} /> : null}
      <Text className="text-center font-vietnam text-body-sm text-muted">{message}</Text>
      {onRetry ? (
        <PrimaryBtn
          className="self-center"
          title={t("cart.tryAgain")}
          variant="secondary"
          onPress={onRetry}
        />
      ) : null}
    </View>
  );
}

function ProductRowSeparator() {
  return <View className="h-3" />;
}

function priceMatches(price: number, band: ProductFilters["priceBand"]) {
  switch (band) {
    case "under-25":
      return price < 25_000;
    case "25-50":
      return price >= 25_000 && price <= 50_000;
    case "50-100":
      return price > 50_000 && price <= 100_000;
    case "over-100":
      return price > 100_000;
    default:
      return true;
  }
}

function SelectedCategoryLabel({
  selectedIds,
}: {
  selectedIds: readonly ProductCategoryId[];
}) {
  const { t, localize } = useAppTranslation();
  if (selectedIds.length === 0) return t("products.allProducts");
  const selected = productCategories.filter(({ id }) =>
    selectedIds.includes(id),
  );
  if (selected.length === 1) return localize(selected[0].label);
  if (selected.length === 2)
    return selected.map(({ label }) => localize(label)).join(" & ");
  return t("products.categoriesSelected", { length: selected.length });
}

export default function ProductsScreen({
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
  const productSearch = useProductSearchVisibility();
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
    if (!isCatalogApiConfigured) return;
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

  const certifications = useMemo(
    () => {
      const available = isCatalogApiConfigured
        ? catalogData?.pages[0]?.certifications ??
          catalogData?.pages.flatMap((page) =>
            page.items.flatMap((product) =>
              product.certification ? [product.certification] : [],
            ),
          ) ??
          []
        : catalogProducts.flatMap((product) =>
            product.certification ? [product.certification] : [],
          );
      return Array.from(new Set([...available, ...filters.certifications]));
    },
    [catalogData, filters.certifications],
  );

  const visibleProducts = useMemo(() => {
    if (isCatalogApiConfigured) {
      const products = new Map<string, CatalogProduct>();
      for (const page of catalogData?.pages ?? []) {
        for (const product of page.items) {
          if (!products.has(product.id)) products.set(product.id, product);
        }
      }
      return Array.from(products.values());
    }

    const query = search.trim().toLocaleLowerCase("vi-VN");
    const selected = catalogProducts.filter((product) => {
      const categoryMatches =
        filters.categoryIds.length === 0 ||
        product.categoryIds.some((id) => filters.categoryIds.includes(id));
      const seasonMatches =
        filters.season === "all" || product.seasonTags.includes(filters.season);
      const queryMatches =
        !query ||
        `${product.name} ${product.subtitle} ${product.origin} ${product.certification ?? ""} ${localize(product.name)} ${localize(product.subtitle)}`
          .toLocaleLowerCase("vi-VN")
          .includes(query);
      const certificationMatches =
        filters.certifications.length === 0 ||
        (product.certification !== undefined &&
          filters.certifications.includes(product.certification));

      return (
        categoryMatches &&
        seasonMatches &&
        queryMatches &&
        certificationMatches &&
        priceMatches(product.price, filters.priceBand)
      );
    });

    return selected.sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      return b.harvestOrder - a.harvestOrder;
    });
  }, [catalogData, filters, localize, search, sort]);

  const scrollToTop = useCallback((animated = false) => {
    listRef.current?.scrollToOffset({ offset: 0, animated });
    if (!animated) hideScrollToTop();
  }, [hideScrollToTop]);

  const changeSearch = useCallback((value: string) => {
    scrollToTop();
    setSearch(value);
    if (!value.trim()) setDebouncedSearch("");
  }, [scrollToTop]);

  function loadNextPage() {
    if (!hasNextPage || isFetching || isPaused || isSearchPending) return;
    void fetchNextPage({ cancelRefetch: false });
  }

  const openProduct = useCallback((product: CatalogProduct) => {
    if (isCatalogApiConfigured) {
      queryClient.setQueryData(productKeys.detail(product.id), product);
    }
    router.push({
      pathname: "/(product)/product/[productId]",
      params: { productId: product.id },
    });
  }, [queryClient]);

  const renderProduct = useCallback<ListRenderItem<CatalogProduct>>(
    ({ item }) => (
      <CatalogProductCard
        className="mx-1.5 flex-1"
        onAdd={addToCart}
        onPress={openProduct}
        product={item}
      />
    ),
    [openProduct],
  );

  const applyFilters = useCallback((nextFilters: SetStateAction<ProductFilters>) => {
    scrollToTop();
    setFilters(nextFilters);
  }, [scrollToTop]);

  const activeProductCount = catalogData?.pages[0]?.total ?? visibleProducts.length;

  const header = useMemo(
    () => (
      <View className="px-4 pb-4 pt-3">
        <View className="mb-4 overflow-hidden rounded-2xl bg-primary px-4 py-4">
          <View className="flex-row items-center justify-between gap-3">
            <View className="min-w-0 flex-1">
              <Text className="font-vietnam text-label-sm uppercase text-primary-fixed">
                {t("products.winterSpringHarvest")}</Text>
              <Text className="mt-1 font-vietnam text-headline-sm text-on-primary">
                {t("products.naturallyCrispAndSweet")}</Text>
              <Text className="mt-1 font-vietnam text-body-sm text-on-primary">
                {t("products.noGrowthStimulantsPickedEarlyIn")}</Text>
            </View>
            <View className="h-12 w-12 items-center justify-center rounded-full bg-on-primary/15">
              <Sprout color={colors.onPrimary} size={26} />
            </View>
          </View>
        </View>

        <View className="flex-row items-center justify-between gap-2">
          <View className="min-w-0 flex-1">
            <Text
              className="font-vietnam text-title-md text-ink"
              numberOfLines={1}
            >
              <SelectedCategoryLabel selectedIds={filters.categoryIds} />
            </Text>
            <Text className="mt-0.5 font-vietnam text-body-sm text-muted">
              {t("products.products", { count: activeProductCount })}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Pressable
              accessibilityRole="button"
              className="h-12 flex-row items-center gap-1.5 rounded-xl border border-border bg-surface-container-lowest px-2.5"
              onPress={() => {
                Keyboard.dismiss();
                setSortSheetVisible(true);
              }}
            >
              <ArrowDownUp color={colors.muted} size={17} />
              <Text className="font-vietnam text-label-md text-ink">
                {sort === "harvest"
                  ? t("products.mostRecentlyHarvested")
                  : sort === "price-asc"
                    ? t("products.lowPrice")
                    : t("products.highPrice")}
              </Text>
              <ChevronDown color={colors.muted} size={16} />
            </Pressable>
            <IconButton
              label={t("products.openProductFilters")}
              size="lg"
              variant="outlined"
              className="rounded-xl border-border bg-surface-container-lowest"
              onPress={() => {
                Keyboard.dismiss();
                setFilterSheetVisible(true);
              }}
              icon={<SlidersHorizontal color={colors.primary} size={20} />}
            />
          </View>
        </View>
        <AppliedProductFilters
          search={search}
          filters={filters}
          onClearSearch={() => changeSearch("")}
          onUpdateFilters={applyFilters}
        />
      </View>
    ),
    [
      activeProductCount,
      applyFilters,
      changeSearch,
      colors.muted,
      colors.onPrimary,
      colors.primary,
      filters,
      search,
      sort,
      t,
    ],
  );

  if (isLoading) return <ScreenSkeleton variant="catalog" />;

  return (
    <View className="flex-1 bg-canvas">
      {!productSearch || (productSearch.visible && productSearch.isCatalog) ? (
        <ProductSearchBar
          autoFocus={productSearch?.visible}
          value={search}
          onChangeText={changeSearch}
          onScanPress={() => {
            if (productSearch) productSearch.close();
            else Keyboard.dismiss();
            router.push("/scan-qr");
          }}
          onSubmitSearch={productSearch?.close}
        />
      ) : null}

      <FlashList
        ref={listRef}
        className="flex-1 bg-canvas"
        contentContainerStyle={{ paddingBottom: 72, paddingHorizontal: 10 }}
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
