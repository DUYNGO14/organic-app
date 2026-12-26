import { ProductSearchBar } from "@/components/product/ProductSearchBar";
import { router } from "expo-router";
import { useState } from "react";
import { Keyboard, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SearchSuggestions } from "@/features/products/components/product-list/SearchSuggestions";
import { SearchDiscovery } from "@/features/products/components/search/SearchDiscovery";
import { normalizeProductSearch, useProductSearchHistoryStore } from "@/features/products/store/product-search-history.store";

export default function ProductSearchScreen({ initialQuery = "", shopId, editing = false }: {
  initialQuery?: string; shopId?: string; editing?: boolean;
} = {}) {
  const [query, setQuery] = useState(initialQuery);
  const record = useProductSearchHistoryStore((state) => state.record);
  function submitSearch(value: string, categoryId?: string) {
    const keyword = normalizeProductSearch(value);
    if (!keyword && !categoryId) return;
    if (keyword) record(keyword);
    Keyboard.dismiss();
    const destination = { pathname: "/search/results" as const, params: { q: keyword, shopId, categoryId } };
    if (editing) router.dismissTo(destination);
    else router.replace(destination);
  }
  return (
    <SafeAreaView testID="search-screen" className="flex-1 bg-surface" edges={["top", "bottom", "left", "right"]}>
      <View className="w-full max-w-3xl flex-1 self-center">
        <ProductSearchBar autoFocus value={query} onChangeText={setQuery} onSubmitSearch={submitSearch}
          onBack={() => { Keyboard.dismiss(); if (router.canGoBack()) router.back(); else router.replace("/(tabs)/home"); }}
          onScanPress={() => { Keyboard.dismiss(); router.push("/scan-qr"); }} />
        <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
          {query.trim() ? <View className="p-4"><SearchSuggestions query={query} shopId={shopId} onSubmit={submitSearch} /></View> : null}
          <SearchDiscovery onSearch={submitSearch} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
