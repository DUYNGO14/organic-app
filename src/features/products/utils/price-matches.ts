import { type ProductFilters } from "@/features/products/product-filters";

export function priceMatches(price: number, band: ProductFilters["priceBand"]) {
  switch(band) {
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
