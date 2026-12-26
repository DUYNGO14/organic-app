import { IconButton } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { Search, X } from "lucide-react-native";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { useShopDirectory } from "@/features/marketplace/hooks/use-shop-directory";

export function ShopDirectorySearch({ state }: { state: ReturnType<typeof useShopDirectory> }) {
  const colors = useAppColors();
  const options = [{ label: "Tất cả", value: "all", count: undefined }, ...state.regions.map((region) => ({ ...region, value: region.label }))];
  return <View className="border-b border-card-border bg-surface pt-2">
    <View className="mx-3 flex-row items-center gap-2 rounded border border-card-border bg-surface-soft pl-3">
      <Search size={16} color={colors.muted} />
      <TextInput testID="shop-directory-search" accessibilityLabel="Tìm kiếm gian hàng" value={state.query} onChangeText={state.setQuery}
        placeholder="Tìm kiếm gian hàng, nông trại..." placeholderTextColor={colors.muted} returnKeyType="search" autoCorrect={false}
        className="min-h-12 min-w-0 flex-1 font-vietnam text-body-sm text-ink" />
      {state.query ? <IconButton label="Xóa tìm kiếm gian hàng" size="lg" icon={<X size={16} color={colors.muted} />} onPress={() => state.setQuery("")} /> : <View className="w-2" />}
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 12, gap: 6 }}>
      {options.map((option) => <Pressable key={option.value} testID={`shop-region-${option.value}`} accessibilityRole="button"
        accessibilityState={{ selected: state.region === option.value }} accessibilityLabel={`Khu vực ${option.label}`}
        onPress={() => state.setRegion(option.value)} className="min-h-12 justify-center py-2">
        <View className={state.region === option.value ? "rounded-full border border-primary bg-primary px-3 py-1" : "rounded-full border border-card-border bg-surface px-3 py-1"}>
          <Text className={state.region === option.value ? "font-vietnam text-card-label text-on-primary" : "font-vietnam text-card-label text-muted"}>
            {option.label}{option.count !== undefined ? ` (${option.count})` : ""}
          </Text>
        </View>
      </Pressable>)}
    </ScrollView>
  </View>;
}
