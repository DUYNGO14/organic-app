import type { PackageOption } from "@/types/product";

export type NutritionItem = {
  value: string;
  title: string;
  note: string;
};

export type ProductDetailSpec = {
  gallery: (string | number)[];
  packages: PackageOption[];
  nutrition: NutritionItem[];
  highlight: string;
  farmName: string;
  location: string;
  harvestTime: string;
  farmImage?: string | number;
  farmLabel?: string;
  farmDescription?: string;
  servingIdeas?: string[];
};
