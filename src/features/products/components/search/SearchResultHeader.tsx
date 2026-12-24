import { IconButton } from "@/components/common";
import { HeaderAction } from "@/components/layout/AppHeader/HeaderAction";
import { useAppHeader } from "@/hooks/use-app-header";
import { useAppColors } from "@/hooks/use-app-colors";
import { ArrowLeft, Search, SlidersHorizontal, ShoppingCart, X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";

export function SearchResultHeader({ query, onSubmit, onBack, onFilter }: {
  query: string; onSubmit: (query: string) => void; onBack: () => void; onFilter: () => void;
}) {
  const colors = useAppColors();
  const header = useAppHeader();
  const [value, setValue] = useState(query);
  return (
    <View className="flex-row items-center gap-1 border-b border-card-border bg-surface px-2 py-1">
      <IconButton size="lg" label="Quay lại" hitSlop={0} icon={<ArrowLeft size={20} color={colors.ink} />} onPress={onBack} />
      <View className="min-w-0 flex-1 flex-row items-center gap-1 rounded border border-card-border bg-surface-soft pl-2">
        <Search size={15} color={colors.muted} />
        <TextInput testID="search-results-input" accessibilityLabel="Từ khóa tìm kiếm" value={value} onChangeText={setValue}
          onSubmitEditing={() => onSubmit(value)} returnKeyType="search" autoCapitalize="none" placeholder="Tìm sản phẩm..." placeholderTextColor={colors.muted}
          className="min-h-12 min-w-0 flex-1 border-0 py-2 font-vietnam text-body-sm text-ink outline-none" />
        {value ? <Pressable accessibilityRole="button" accessibilityLabel="Xóa từ khóa" className="h-12 w-8 items-center justify-center"
          onPress={() => { setValue(""); onSubmit(""); }}><X size={15} color={colors.muted} /></Pressable> : null}
      </View>
      <IconButton label="Bộ lọc sản phẩm" size="lg" hitSlop={0} icon={<SlidersHorizontal size={19} color={colors.ink} />} onPress={onFilter} />
      <HeaderAction icon={ShoppingCart} label={header.quantity ? `Giỏ hàng, ${header.quantity} sản phẩm` : "Giỏ hàng"} count={header.quantity} onPress={header.openCart} />
    </View>
  );
}
