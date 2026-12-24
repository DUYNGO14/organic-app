import { useMemo, useState } from "react";
import { usePromotionTime } from "@/hooks/use-promotion-time";
import { catalogProducts } from "../api/fixtures/catalog.data";
import { emptyProductFilters, type ProductFilters } from "../product-filters";
import { selectSearchResults, type SearchSort } from "../utils/search-results";

export function useSearchResults(query: string, shopId?: string, categoryId?: string) {
  const now = usePromotionTime();
  const [sort, setSort] = useState<SearchSort>("relevant");
  const [quick, setQuick] = useState<string[]>([]);
  const [filters, setFilters] = useState<ProductFilters>({ ...emptyProductFilters, categoryIds: categoryId ? categoryId.split(",").filter(Boolean) : [] });
  const [filterOpen, setFilterOpen] = useState(false);
  const products = useMemo(() => selectSearchResults(catalogProducts, query, filters, sort, quick, now, shopId), [query, filters, sort, quick, now, shopId]);
  function toggle(id: string) {
    if (["VietGAP", "Organic"].includes(id)) setFilters((state) => ({ ...state,
      certifications: state.certifications.includes(id) ? state.certifications.filter((value) => value !== id) : [...state.certifications, id] }));
    else setQuick((state) => state.includes(id) ? state.filter((value) => value !== id) : [...state, id]);
  }
  function reset() { setFilters(emptyProductFilters); setQuick([]); }
  return { products, sort, setSort, quick, filters, setFilters, filterOpen, setFilterOpen, toggle, reset };
}
export type SearchResultsState = ReturnType<typeof useSearchResults>;
