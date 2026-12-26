import type { ProductCategoryId, SeasonFilterId } from "@/types/product";
import type { PriceBandId } from "@/features/products/api/products.types";

type SeasonFilterValue = SeasonFilterId | "all";

export type ProductFilters = {
  categoryIds: ProductCategoryId[];
  season: SeasonFilterValue;
  certifications: string[];
  priceBand: PriceBandId | null;
};

export const emptyProductFilters: ProductFilters = {
  categoryIds: [],
  season: "all",
  certifications: [],
  priceBand: null,
};

export const seasonOptions: { id: SeasonFilterValue; label: string }[] = [
  { id: "all", label: "products.allSeasons" },
  { id: "in-season", label: "products.peakSeason" },
  { id: "cold-region", label: "products.coolClimateGreens" },
  { id: "early-harvest", label: "products.pickedEarlyToday" },
];

export const priceBands: { id: PriceBandId; label: string }[] = [
  { id: "under-25", label: "products.under25000" },
  { id: "25-50", label: "products.2500050000" },
  { id: "50-100", label: "products.50000100000" },
  { id: "over-100", label: "products.over100000" },
];
