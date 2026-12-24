import { IconButton } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import { SlidersHorizontal, Store } from "lucide-react-native";
import { Text, View } from "react-native";

export function CategoryToolbar({ onFilter }: { onFilter: () => void }) {
  const colors = useAppColors();
  return <View className="min-h-12 flex-row items-center gap-1 border-b border-card-border bg-surface pl-3 pr-1">
    <Text accessibilityRole="header" className="min-w-0 flex-1 font-vietnam text-label-lg text-primary">Danh mục sản phẩm</Text>
    <IconButton label="Khám phá gian hàng" size="lg" icon={<Store size={19} color={colors.primary} />} onPress={() => router.push("/shops")} />
    <IconButton label="Chọn nhóm danh mục" size="lg" icon={<SlidersHorizontal size={19} color={colors.ink} />} onPress={onFilter} />
  </View>;
}
