import { StepperBtn } from "@/components/common";
import { DetailCard } from "@/features/products/components/product-detail/DetailCard";
import { type ProductDetailSpec } from "@/fixtures/products/product-detail.types";
import { useAppTranslation } from "@/localization/content";
import { Pressable, Text, View } from "react-native";

type ProductPackageSelectorProps = {
  spec: ProductDetailSpec;
  packageIndex: number;
  onPackageChange: (index: number) => void;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  general?: boolean;
  unavailable?: boolean;
};

export function ProductPackageSelector({ spec, packageIndex, onPackageChange, quantity,
  onQuantityChange, general = false, unavailable = false }: ProductPackageSelectorProps) {
  const { localize } = useAppTranslation();
  const selected = spec.packages[packageIndex] ?? spec.packages[0];
  return (
    <DetailCard>
      <Text className="font-vietnam text-label-md text-ink">{general ? "Phân loại sản phẩm" : "Quy cách"}</Text>
      <View accessibilityRole="radiogroup" className="mt-1 flex-row flex-wrap gap-x-2">
        {spec.packages.map((option, index) => (
          <Pressable key={option.id ?? option.label} testID={`product-option-${index}`}
            accessibilityRole="radio" accessibilityLabel={localize(option.label)}
            aria-checked={packageIndex === index}
            accessibilityState={{ checked: packageIndex === index, disabled: option.stock === 0 }}
            disabled={option.stock === 0} onPress={() => onPackageChange(index)}
            className={`min-h-12 justify-center py-1 ${option.stock === 0 ? "opacity-40" : ""}`}>
            <View className={packageIndex === index
              ? "rounded-full border border-commerce-action bg-commerce-action px-3 py-1.5"
              : "rounded-full border border-border bg-surface px-3 py-1.5"}>
              <Text className={packageIndex === index
                ? "font-vietnam text-body-sm text-on-commerce-action"
                : "font-vietnam text-body-sm text-ink"}>{localize(option.label)}{option.stock === 0 ? " · Hết hàng" : ""}</Text>
            </View>
          </Pressable>
        ))}
      </View>
      <View className="mt-1 flex-row flex-wrap items-center justify-between gap-2 border-t border-card-border pt-2">
        <View className="min-w-0 flex-1">
          <Text className="font-vietnam text-body-sm text-ink">Số lượng</Text>
          <Text className="font-vietnam text-label-sm text-muted">
            {unavailable ? "Hết hàng" : selected.stock !== undefined ? `Còn ${selected.stock} sản phẩm` : localize(selected.note)}
          </Text>
        </View>
        <StepperBtn label="Số lượng sản phẩm" value={quantity} min={1} max={selected.stock ?? 99}
          disabled={unavailable} onValueChange={onQuantityChange} />
      </View>
    </DetailCard>
  );
}
