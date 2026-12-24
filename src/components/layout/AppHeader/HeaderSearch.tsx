import { useAppColors } from "@/hooks/use-app-colors";
import { QrCode, Search, X } from "lucide-react-native";
import { Pressable, Text, TextInput, View, type TextInputProps } from "react-native";

export type HeaderSearchInput = Pick<TextInputProps, "value" | "onChangeText" | "onFocus" | "autoFocus" | "editable">
  & { onSubmitSearch?: (query: string) => void };

export function HeaderSearch({ input, onSearch, onScan }: {
  input?: HeaderSearchInput; onSearch: () => void; onScan: () => void;
}) {
  const colors = useAppColors();
  return (
    <View testID="app-header-search" className="min-w-0 flex-1 flex-row items-center overflow-hidden rounded border border-card-border bg-surface-container-low">
      {input && input.editable !== false ? (
        <View className="min-h-12 min-w-0 flex-1 flex-row items-center gap-1.5 pl-2.5">
          <Search size={15} color={colors.muted} />
          <TextInput testID="app-header-search-input" accessibilityLabel="Tìm sản phẩm, thương hiệu, gian hàng"
            autoCapitalize="none" autoCorrect={false} autoFocus={input.autoFocus} value={input.value}
            onChangeText={input.onChangeText} onFocus={input.onFocus}
            onSubmitEditing={(event) => input.onSubmitSearch?.(event.nativeEvent.text)} returnKeyType="search"
            placeholder="Tìm sản phẩm..." placeholderTextColor={colors.muted}
            className="min-h-12 min-w-0 flex-1 border-0 py-2 font-vietnam text-body-sm text-ink outline-none" />
          {input.value ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Xóa từ khóa tìm kiếm"
              onPress={() => input.onChangeText?.("")} className="h-12 w-8 items-center justify-center">
              <X size={14} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel="Tìm sản phẩm, thương hiệu, gian hàng"
          onPress={onSearch} className="min-h-12 min-w-0 flex-1 flex-row items-center gap-1.5 pl-2.5">
          <Search size={15} color={colors.muted} />
          <Text numberOfLines={1} className="min-w-0 flex-1 font-vietnam text-body-sm text-muted">
            {input?.value || "Tìm sản phẩm, thương hiệu..."}
          </Text>
        </Pressable>
      )}
      <Pressable testID="app-header-scan" accessibilityRole="button" accessibilityLabel="Quét mã QR"
        onPress={onScan} className="h-12 w-12 items-center justify-center active:bg-surface-container">
        <QrCode size={20} color={colors.primary} />
      </Pressable>
    </View>
  );
}
