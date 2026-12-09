import { IconButton, PrimaryBtn } from "@/components/common";
import { ProductSearchBar } from "@/components/product/ProductSearchBar";
import { addToCart } from "@/features/cart";
import { useAppColors } from "@/hooks/use-app-colors";
import type { CatalogProduct } from "@/types/product";
import { router } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { History, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { catalogProducts } from "../api/fixtures/catalog.data";
import { CatalogProductCard } from "../components/product-list/CatalogProductCard";
import { normalizeProductSearch, useProductSearchHistoryStore } from "../store/product-search-history.store";

const recommendations = ["kale", "strawberries", "avocado", "lettuce-lollo"]
  .map((id) => catalogProducts.find((product) => product.id === id))
  .filter((product) => product !== undefined);
const recommendationRows = [recommendations.slice(0, 2), recommendations.slice(2)];

function openProduct(product: CatalogProduct) {
  Keyboard.dismiss();
  router.push({ pathname: "/(product)/product/[productId]", params: { productId: product.id } });
}

export default function ProductSearchScreen() {
  const { t } = useTranslation();
  const colors = useAppColors();
  const posthog = usePostHog();
  const [query, setQuery] = useState("");
  const recent = useProductSearchHistoryStore((state) => state.recent);
  const record = useProductSearchHistoryStore((state) => state.record);
  const remove = useProductSearchHistoryStore((state) => state.remove);
  const clear = useProductSearchHistoryStore((state) => state.clear);

  function submitSearch(value: string) {
    const keyword = normalizeProductSearch(value);
    if (!keyword) return;
    record(keyword);
    posthog?.capture("product_search_submitted", {
      query: keyword,
      from_recent: keyword !== normalizeProductSearch(query),
    });
    Keyboard.dismiss();
    router.dismissTo({
      pathname: "/(tabs)/categories",
      params: { query: keyword, resetId: String(Date.now()) },
    });
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom", "left", "right"]}>
      <View className="w-full max-w-3xl flex-1 self-center">
        <ProductSearchBar
          value={query}
          onChangeText={setQuery}
          onSubmitSearch={submitSearch}
          onBack={() => {
            Keyboard.dismiss();
            if (router.canGoBack()) router.back();
            else router.replace("/(tabs)/home");
          }}
          onScanPress={() => {
            Keyboard.dismiss();
            router.push("/scan-qr");
          }}
        />

        <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
          <View className="gap-8 px-4 pb-6 pt-4">
            <View className="gap-2">
              <View className="min-h-12 flex-row items-center justify-between gap-2">
                <View className="min-w-0 flex-1 flex-row items-center gap-2">
                  <History color={colors.muted} size={20} />
                  <Text accessibilityRole="header" className="min-w-0 shrink font-vietnam text-title-md text-ink">
                    {t("products.recentSearches")}
                  </Text>
                </View>
                {recent.length > 0 ? (
                  <PrimaryBtn
                    title={t("products.clearSearchHistory")}
                    variant="ghost"
                    className="px-2"
                    labelClassName="text-muted"
                    onPress={clear}
                  />
                ) : null}
              </View>

              {recent.length > 0 ? (
                <View className="flex-row flex-wrap gap-2">
                  {recent.map((keyword) => (
                    <View
                      key={keyword}
                      className="max-w-full flex-row items-center rounded-full border border-card-border bg-surface"
                    >
                      <Pressable
                        accessibilityRole="button"
                        className="min-h-12 min-w-0 shrink flex-row items-center gap-2 rounded-full pl-3 active:bg-surface-soft"
                        onPress={() => submitSearch(keyword)}
                      >
                        <History color={colors.muted} size={16} />
                        <Text numberOfLines={1} className="shrink font-vietnam text-body-emphasis text-ink">
                          {keyword}
                        </Text>
                      </Pressable>
                      <IconButton
                        size="lg"
                        hitSlop={0}
                        label={t("products.removeRecentSearch", { keyword })}
                        icon={<X color={colors.muted} size={16} />}
                        onPress={() => remove(keyword)}
                      />
                    </View>
                  ))}
                </View>
              ) : (
                <Text className="font-vietnam text-body-md text-muted">{t("products.noRecentSearches")}</Text>
              )}
            </View>

            <View className="gap-3">
              <Text accessibilityRole="header" className="font-vietnam text-headline-sm text-ink">
                {t("products.youMayAlsoLike")}
              </Text>
              {recommendationRows.map((row, index) => (
                <View key={index} className="flex-row gap-3">
                  {row.map((product) => (
                    <CatalogProductCard
                      key={product.id}
                      className="min-w-0 flex-1"
                      product={product}
                      onPress={openProduct}
                      onAdd={addToCart}
                    />
                  ))}
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
