import type {
DivisionLevel,
DivisionMode,
} from "@/features/cart/api/address-divisions";
import type { useAddressFormState } from "@/features/cart/hooks/use-address-form-state";
export function createSelectDivision(context: Pick<ReturnType<typeof useAddressFormState>, "setValue" | "clearErrors" | "province" | "district" | "ward" | "divisionMode">) {
  const { setValue, clearErrors, province, district, divisionMode } = context;
  return function selectDivision(
    level: DivisionLevel,
    name: string,
    mode: DivisionMode,
  ) {
    if(level === "province" && (name !== province || mode !== divisionMode)) {
      setValue("divisionMode", mode, { shouldDirty: true });
      setValue("district", "");
      setValue("ward", "");
      clearErrors(["district", "ward"]);
    } else if(level === "district" && name !== district) {
      setValue("ward", "");
      clearErrors("ward");
    }
    setValue(level, name, { shouldDirty: true });
    clearErrors(level);
  };
}
