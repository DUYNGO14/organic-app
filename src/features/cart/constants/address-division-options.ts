import {
type DivisionLevel
} from "@/features/cart/api/address-divisions";

export const divisionLabelKeys: Record<DivisionLevel, string> = {
  province: "cart.provinceCity",
  district: "cart.district",
  ward: "cart.wardCommune",
};

export const snapPoints = ["88%"];

export const modes = [
  { id: "current", title: "cart.currentAddressFormat" },
  { id: "legacy", title: "cart.addressWithADistrict" },
] as const;

export const queryOptions = { staleTime: 60 * 60 * 1000, retry: false } as const;
