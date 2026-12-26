import { isCatalogApiConfigured } from "@/features/products/api/products.api";
import type { useCatalogQuery } from "@/features/products/hooks/use-catalog-query";
import { priceMatches } from "@/features/products/utils/price-matches";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import type { CatalogProduct } from "@/types/product";
import { useMemo } from "react";
export function useCatalogSelection(model: ReturnType<typeof useCatalogQuery>) {
  const { localize, search, sort, filters, catalogData } = model;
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
    if(isCatalogApiConfigured) {
      const products = new Map<string, CatalogProduct>();
      for(const page of catalogData?.pages ?? []) {
        for(const product of page.items) {
          if(!products.has(product.id)) products.set(product.id, product);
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
      if(sort === "price-asc") return a.price - b.price;
      if(sort === "price-desc") return b.price - a.price;
      return b.harvestOrder - a.harvestOrder;
    });
  }, [catalogData, filters, localize, search, sort]);
  return { ...model, certifications, visibleProducts };
}
