import { IconButton } from "@/components/common";
import { AppliedProductFilters } from "@/features/products/components/product-list/AppliedProductFilters";
import { SelectedCategoryLabel } from "@/features/products/components/product-list/SelectedCategoryLabel";
import type { useCatalogActions } from "@/features/products/hooks/use-catalog-actions";
import {
ArrowDownUp,
ChevronDown,
SlidersHorizontal,
Sprout,
} from "lucide-react-native";
import { useMemo } from "react";
import { Keyboard,Pressable,Text,View } from "react-native";
export function useCatalogHeader(model: ReturnType<typeof useCatalogActions>) {
  const { t, colors, search, sort, filters, setFilterSheetVisible, setSortSheetVisible, changeSearch, applyFilters, activeProductCount } = model;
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
      setFilterSheetVisible,
      setSortSheetVisible,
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
  return { ...model, header };
}
