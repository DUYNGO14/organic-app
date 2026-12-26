import { AppSheet } from "@/components/common/BottomSheet";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { Check } from "lucide-react-native";
import { Pressable, Text } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import type { CategoryDiscoveryState } from "@/features/products/hooks/use-category-discovery";

export function CategoryPickerSheet({ state }: { state: CategoryDiscoveryState }) {
  const colors = useAppColors();
  const options = [{ id: "all", label: "Dành cho bạn" }, ...state.groups];
  return <AppSheet onDismiss={() => state.setFilterOpen(false)} snapPoints={["80%"]} header={{ title: "Chọn nhóm danh mục" }}>
    <BottomSheetScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
      {options.map((option) => <Pressable key={option.id} accessibilityRole="button" accessibilityState={{ selected: state.selected === option.id }}
        accessibilityLabel={`Chọn ${option.label.replace(/\n/g, " ")}`} onPress={() => { state.setSelected(option.id); state.setFilterOpen(false); }}
        className="min-h-12 flex-row items-center justify-between rounded border border-card-border bg-surface px-3 py-2">
        <Text className="font-vietnam text-body-sm text-ink">{option.label.replace(/\n/g, " ")}</Text>
        {state.selected === option.id ? <Check size={18} color={colors.primary} /> : null}
      </Pressable>)}
    </BottomSheetScrollView>
  </AppSheet>;
}
