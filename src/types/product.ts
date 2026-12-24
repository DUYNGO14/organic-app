import type { ProductPromotion } from "@/schemas/product-card.schema";

export type BaseProduct = {
  id: string;
  name: string;
  subtitle: string;
  image: string | number;
  price: number;
  oldPrice?: number;
  certification?: string;
};

export type Product = BaseProduct & {
  kind?: "general" | "food";
  description?: string;
  attributes?: { label: string; value: string }[];
  available?: boolean;
  deliveryHours?: number;
  priceFrom?: boolean;
  soldCount?: number;
  certificationVerified?: boolean;
  promotions?: ProductPromotion[];
  shopId?: string;
  skus?: ProductSku[];
  origin: string;
  badge: string;
  soldPercent?: number;
  rating?: number;
  reviewCount?: number;
};

export type ProductCategoryId = string;

export type ProductSku = {
  id: string;
  label: string;
  price: number;
  oldPrice?: number;
  stock: number;
  note: string;
};

export type SeasonFilterId =
  | "in-season"
  | "cold-region"
  | "early-harvest";

export type CatalogProduct = Product & {
  categoryIds: ProductCategoryId[];
  topLabel?: string;
  bottomLabel?: string;
  seasonTags: SeasonFilterId[];
  /** Higher values represent more recently harvested products. */
  harvestOrder: number;
};

export type PackageOption = {
  id?: string;
  stock?: number;
  label: string;
  price: number;
  oldPrice?: number;
  note: string;
};
