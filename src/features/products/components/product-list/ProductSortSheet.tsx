import { useTranslation } from "react-i18next";
import { AppSheet, type AppSheetHandle } from "@/components/common/BottomSheet";
import type { ProductSortId } from "@/features/products/api/products.types";
import { useAppColors } from "@/hooks/use-app-colors";
import { Check } from "lucide-react-native";
import { useMemo, useRef } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";


const sortOptions: { id: ProductSortId; label: string }[] = [
  { id: "harvest", label: "products.mostRecentlyHarvested" },
  { id: "price-asc", label: "products.priceLowToHigh" },
  { id: "price-desc", label: "products.priceHighToLow" },
];

type ProductSortSheetProps = {
  visible: boolean;
  selected: ProductSortId;
  onClose: () => void;
  onSelect: (sort: ProductSortId) => void;
};

export function ProductSortSheet({
  visible,
  selected,
  onClose,
  onSelect,
}: ProductSortSheetProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const insets = useSafeAreaInsets();
  const sheet = useRef<AppSheetHandle>(null);
  const backdropStyle = useMemo(() => ({ backgroundColor: colors.ink }), [colors.ink]);

  if (!visible) return null;

  return (
    <AppSheet
      ref={sheet}
      backdropLabel={t("products.closeSortOptions")}
      backdropStyle={backdropStyle}
      backdropOpacity={0.4}
      fullWindowOnIOS
      hideHandle
      enableContentPanningGesture={false}
      onDismiss={onClose}
    >
      <View
        className="px-5 pt-5"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <Text className="mb-3 font-vietnam text-headline-sm text-ink">
          {t("products.sortBy")}</Text>
        {sortOptions.map((option) => {
          const active = selected === option.id;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              className="min-h-12 flex-row items-center justify-between border-b border-border"
              onPress={() => {
                onSelect(option.id);
                sheet.current?.dismiss();
              }}
            >
              <Text
                className={`font-vietnam text-body-md ${active ? "text-primary" : "text-ink"}`}
              >
                {t(option.label)}
              </Text>
              {active ? <Check color={colors.primary} size={19} /> : null}
            </Pressable>
          );
        })}
      </View>
    </AppSheet>
  );
}
