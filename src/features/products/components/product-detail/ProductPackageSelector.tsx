import { useAppTranslation } from "@/localization/content";
import { StepperBtn } from "@/components/common";
import type { ProductDetailSpec } from "@/features/products/api/fixtures/product-detail.data";
import type { AppColors } from "@/hooks/use-app-colors";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import { DetailCard } from "./DetailCard";
import { formatPrice } from "@/utils/format-price";

type ProductPackageSelectorProps = {
  spec: ProductDetailSpec;
  packageIndex: number;
  onPackageChange: (index: number) => void;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  colors: AppColors;
};

export function ProductPackageSelector({ spec, packageIndex, onPackageChange, quantity, onQuantityChange, colors }: ProductPackageSelectorProps) {
  const { t, localize } = useAppTranslation();
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 370 || fontScale > 1.15;
  const selectedPackage = spec.packages[packageIndex] ?? spec.packages[0];

  return (
    <DetailCard>
      <View className={`mb-3 gap-1 ${compact ? "" : "flex-row items-center justify-between"}`}>
        <Text className="flex-1 font-vietnam text-body-emphasis text-ink">{t("products.packageWeight")}</Text>
        <Text className={`font-vietnam text-label-sm text-primary ${compact ? "" : "text-right"}`}>{localize(selectedPackage.label)} · {localize(selectedPackage.note)}</Text>
      </View>
      <View className={`flex-row flex-wrap gap-y-2 ${compact ? "justify-between" : "gap-2"}`}>
        {spec.packages.map((option, index) => {
          const selected = packageIndex === index;
          return (
            <Pressable key={option.label} accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={() => onPackageChange(index)} className={`min-h-[68px] items-center justify-center rounded-xl border px-1 py-2 ${compact ? "w-[48%]" : "flex-1"}`} style={{ backgroundColor: selected ? colors.primary : colors.surfaceRaised, borderColor: selected ? colors.primary : colors.border }}>
              <Text className="font-vietnam text-body-emphasis" style={{ color: selected ? colors.onPrimary : colors.ink }}>{localize(option.label)}</Text>
              <Text className="mt-1 font-vietnam text-body-sm" style={{ color: selected ? colors.onPrimary : colors.muted }}>{formatPrice(option.price)}</Text>
            </Pressable>
          );
        })}
      </View>
      <View className={`mt-4 gap-2 ${compact ? "" : "flex-row items-center justify-between"}`}>
        <Text className="font-vietnam text-body-emphasis text-ink">{t("products.selectAQuantity")}</Text>
        <StepperBtn className={compact ? "self-end" : ""} label={t("products.itemQuantity")} value={quantity} min={1} onValueChange={onQuantityChange} />
      </View>
    </DetailCard>
  );
}
