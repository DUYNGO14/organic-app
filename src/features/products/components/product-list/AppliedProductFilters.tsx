import { priceBands, seasonOptions, type ProductFilters } from "@/features/products/product-filters";
import { productCategories } from "@/fixtures/products/categories.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppTranslation } from "@/localization/content";
import { X } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

type AppliedProductFiltersProps = {
  search: string;
  filters: ProductFilters;
  onClearSearch: () => void;
  onUpdateFilters: (update: (current: ProductFilters) => ProductFilters) => void;
};

export function AppliedProductFilters({
  search,
  filters,
  onClearSearch,
  onUpdateFilters,
}: AppliedProductFiltersProps) {
  const { t, localize } = useAppTranslation();
  const { onPrimary } = useAppColors();
  const chips: { id: string; label: string; remove: () => void }[] = [];
  const query = search.trim();

  if(query) chips.push({ id: "search", label: query, remove: onClearSearch });

  for(const category of productCategories) {
    if(!filters.categoryIds.includes(category.id)) continue;
    chips.push({
      id: `category:${category.id}`,
      label: localize(category.label),
      remove: () => onUpdateFilters((current) => ({
        ...current,
        categoryIds: current.categoryIds.filter((id) => id !== category.id),
      })),
    });
  }

  const season = seasonOptions.find(({ id }) => id !== "all" && id === filters.season);
  if(season) {
    chips.push({
      id: "season",
      label: t(season.label),
      remove: () => onUpdateFilters((current) => ({ ...current, season: "all" })),
    });
  }

  for(const certification of filters.certifications) {
    chips.push({
      id: `certification:${certification}`,
      label: certification,
      remove: () => onUpdateFilters((current) => ({
        ...current,
        certifications: current.certifications.filter((item) => item !== certification),
      })),
    });
  }

  const priceBand = priceBands.find(({ id }) => id === filters.priceBand);
  if(priceBand) {
    chips.push({
      id: "price",
      label: t(priceBand.label),
      remove: () => onUpdateFilters((current) => ({ ...current, priceBand: null })),
    });
  }

  if(!chips.length) return null;

  return (
    <View className="mt-2 flex-row flex-wrap gap-x-2">
      {chips.map(({ id, label, remove }) => (
        <Pressable
          key={id}
          accessibilityRole="button"
          accessibilityLabel={t("products.removeSearchCondition", { label })}
          className="min-h-12 max-w-full justify-center"
          onPress={remove}
        >
          {({ pressed }) => (
            <View className={`min-w-0 flex-row items-center gap-2 rounded-full bg-primary px-3 py-2 ${pressed ? "opacity-80" : ""}`}>
              <Text numberOfLines={1} className="min-w-0 shrink font-vietnam text-label-md text-on-primary">
                {label}
              </Text>
              <X aria-hidden color={onPrimary} size={15} />
            </View>
          )}
        </Pressable>
      ))}
    </View>
  );
}
