import {
FieldFrame
} from "@/components/common";
import type {
DivisionLevel
} from "@/features/cart/api/address-divisions";
import {
divisionLabelKeys
} from "@/features/cart/components/AddressDivisionPicker";
import type { useAddressFormState } from "@/features/cart/hooks/use-address-form-state";
import { cn } from "@/lib/cn";
import {
ChevronRight
} from "lucide-react-native";
import {
Keyboard,
Pressable,
Text
} from "react-native";
export function createRenderDivision(context: Pick<ReturnType<typeof useAddressFormState>, "t" | "colors" | "errors" | "locating" | "setPickerLevel" | "province" | "district" | "ward" | "divisionMode">) {
  const { t, colors, errors, locating, setPickerLevel, province, district, divisionMode } = context;
  return function renderDivision(level: DivisionLevel, value: string) {
    const helperText =
      level === "district" && divisionMode === "current"
        ? t("cart.chooseTheAddressFormatWithA")
        : level !== "province" && !province
          ? t("cart.chooseAProvinceOrCityFirst")
          : level === "ward" && divisionMode === "legacy" && !district
            ? t("cart.chooseADistrictFirst")
            : undefined;
    const label = t(divisionLabelKeys[level]);
    return (
      <FieldFrame
        label={label}
        required={level !== "district" || divisionMode === "legacy"}
        error={errors[level]?.message ? t(errors[level].message) : undefined}
        helperText={helperText}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            value
              ? `${label}: ${value}`
              : t("cart.select2", { productLabel: label })
          }
          accessibilityState={{ disabled: locating || Boolean(helperText) }}
          disabled={locating || Boolean(helperText)}
          className={cn(
            "min-h-12 flex-row items-center gap-2 rounded border bg-surface-soft px-4 py-2 active:bg-surface-container",
            errors[level] ? "border-danger" : "border-border",
          )}
          onPress={() => {
            Keyboard.dismiss();
            setPickerLevel(level);
          }}
        >
          <Text
            className={cn(
              "flex-1 font-vietnam text-body-md",
              value ? "text-ink" : "text-muted",
            )}
          >
            {value ||
              t("cart.select2", {
                productLabel: label.toLocaleLowerCase("vi-VN"),
              })}
          </Text>
          <ChevronRight color={colors.muted} size={19} />
        </Pressable>
      </FieldFrame>
    );
  };
}
