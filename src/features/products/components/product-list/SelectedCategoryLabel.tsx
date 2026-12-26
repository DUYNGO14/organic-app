import { productCategories } from "@/fixtures/products/categories.data";
import { useAppTranslation } from "@/localization/content";
import type { ProductCategoryId } from "@/types/product";

export function SelectedCategoryLabel({
  selectedIds,
}: {
  selectedIds: readonly ProductCategoryId[];
}) {
  const { t, localize } = useAppTranslation();
  if(selectedIds.length === 0) return t("products.allProducts");
  const selected = productCategories.filter(({ id }) =>
    selectedIds.includes(id),
  );
  if(selected.length === 1) return localize(selected[0].label);
  if(selected.length === 2)
    return selected.map(({ label }) => localize(label)).join(" & ");
  return t("products.categoriesSelected", { length: selected.length });
}
