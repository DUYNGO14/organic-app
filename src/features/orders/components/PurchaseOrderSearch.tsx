import { IconButton } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { Search, X } from "lucide-react-native";
import { TextInput, View } from "react-native";

export function PurchaseOrderSearch({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const colors = useAppColors();
  return <View className="border-b border-card-border bg-surface px-3 py-2">
    <View className="min-h-12 flex-row items-center gap-2 rounded border border-card-border bg-secondary-container/40 pl-3">
      <Search size={16} color={colors.muted} />
      <TextInput testID="purchase-order-search" accessibilityLabel="Tìm đơn hàng" value={value} onChangeText={onChange} autoCorrect={false}
        placeholder="Tìm shop, mã đơn hoặc sản phẩm..." placeholderTextColor={colors.muted} returnKeyType="search"
        className="min-h-12 min-w-0 flex-1 font-vietnam text-body-sm text-ink" />
      {value ? <IconButton label="Xóa tìm đơn hàng" size="lg" icon={<X size={16} color={colors.muted} />} onPress={() => onChange("")} /> : <View className="w-2" />}
    </View>
  </View>;
}
