import { PrimaryBtn } from "@/components/common";
import { BuyerList } from "@/components/product/BuyerList";
import type { CatalogProduct } from "@/types/product";
import { router, useLocalSearchParams } from "expo-router";
import { Keyboard, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SearchResultHeader } from "@/features/products/components/search/SearchResultHeader";
import { SearchResultFilters } from "@/features/products/components/search/SearchResultFilters";
import { SearchResultCard } from "@/features/products/components/search/SearchResultCard";
import { SearchShopMatches } from "@/features/products/components/search/SearchShopMatches";
import { ProductFilterSheet } from "@/features/products/components/product-list/ProductFilterSheet";
import { useSearchResults } from "@/features/products/hooks/use-search-results";
import {
  normalizeProductSearch,
  useProductSearchHistoryStore,
} from "@/features/products/store/product-search-history.store";

function renderProduct({ item }: { item: CatalogProduct }) {
  return <SearchResultCard product={item} />;
}

export function SearchResultsScreen() {
  const {
    q = "",
    shopId,
    categoryId,
  } = useLocalSearchParams<{
    q?: string;
    shopId?: string;
    categoryId?: string;
  }>();
  return (
    <SearchResultsContent
      key={JSON.stringify([q, shopId, categoryId])}
      query={q}
      shopId={shopId}
      categoryId={categoryId}
    />
  );
}

function SearchResultsContent({
  query,
  shopId,
  categoryId,
}: {
  query: string;
  shopId?: string;
  categoryId?: string;
}) {
  const state = useSearchResults(query, shopId, categoryId);
  const { width } = useWindowDimensions();
  const record = useProductSearchHistoryStore((store) => store.record);
  function submit(value: string) {
    const q = normalizeProductSearch(value);
    if (q) record(q);
    Keyboard.dismiss();
    router.setParams({ q, categoryId: "" });
  }
  return (
    <SafeAreaView
      testID="search-results-screen"
      className="flex-1 bg-surface"
      edges={["top", "bottom", "left", "right"]}
    >
      <View className="w-full max-w-3xl flex-1 self-center">
        <SearchResultHeader
          query={query}
          onSubmit={submit}
          onFilter={() => {
            Keyboard.dismiss();
            state.setFilterOpen(true);
          }}
          onBack={() =>
            router.canGoBack() ? router.back() : router.replace("/(tabs)/home")
          }
        />
        <SearchResultFilters state={state} />
        <SearchShopMatches query={query} shopId={shopId} />
        <BuyerList
          data={state.products}
          numColumns={width >= 640 ? 3 : 2}
          resetKey={JSON.stringify([state.sort, state.quick, state.filters])}
          keyExtractor={(product) => product.id}
          renderItem={renderProduct}
          contentContainerStyle={{
            paddingHorizontal: 8,
            paddingTop: 12,
            paddingBottom: 24,
          }}
          ListEmptyComponent={
            <View className="items-center gap-3 px-6 py-12">
              <Text className="text-center font-vietnam text-label-lg text-ink">
                Không tìm thấy sản phẩm
              </Text>
              <Text className="text-center font-vietnam text-body-sm text-muted">
                Thử từ khóa khác hoặc bỏ bớt bộ lọc.
              </Text>
              <PrimaryBtn
                title="Xóa bộ lọc"
                className="self-center"
                variant="secondary"
                onPress={state.reset}
              />
            </View>
          }
        />
        {state.filterOpen ? (
          <ProductFilterSheet
            certifications={["VietGAP", "Organic"]}
            filters={state.filters}
            onApply={state.setFilters}
            onClose={() => state.setFilterOpen(false)}
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
}
