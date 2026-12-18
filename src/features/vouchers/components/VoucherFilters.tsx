import { cn } from "@/lib/cn";
import { useAppTranslation } from "@/localization/content";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { VoucherCategory } from "../api/fixtures/voucher.data";

export type VoucherFilter = "all" | VoucherCategory;

const filters: readonly { id: VoucherFilter; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "shipping", label: "Freeship" },
  { id: "discount", label: "Giảm giá %" },
  { id: "exclusive", label: "Độc quyền Xanh" },
];

export function VoucherFilters({
  value,
  count,
  onChange,
}: {
  value: VoucherFilter;
  count?: number;
  onChange: (value: VoucherFilter) => void;
}) {
  const { localize } = useAppTranslation();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16 }}
    >
      <View className="flex-row gap-2">
        {filters.map((filter) => (
          <Pressable
            key={filter.id}
            accessibilityRole="button"
            accessibilityState={{ selected: value === filter.id }}
            className={cn(
              "items-center justify-center rounded-full border px-4 py-1",
              value === filter.id
                ? "border-secondary bg-secondary"
                : "border-border bg-surface",
            )}
            onPress={() => onChange(filter.id)}
          >
            <Text
              className={cn(
                "font-vietnam text-label-md",
                value === filter.id ? "text-on-secondary" : "text-ink",
              )}
            >
              {filter.id === "all" && count !== undefined
                ? `${localize(filter.label)} (${count})`
                : localize(filter.label)}
            </Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
