import { useAppColors } from "@/hooks/use-app-colors";
import { QrCode, Search, X } from "lucide-react-native";
import { Pressable, Text, TextInput, View, type TextInputProps } from "react-native";
import { useTranslation } from "react-i18next";

export type HeaderSearchInput = Pick<TextInputProps, "value" | "onChangeText" | "onFocus" | "autoFocus" | "editable">
  & { onSubmitSearch?: (query: string) => void };

export function HeaderSearch({ input, onSearch, onScan }: {
  input?: HeaderSearchInput; onSearch: () => void; onScan: () => void;
}) {
  const colors = useAppColors();
  const { t } = useTranslation();
  return (
    <View testID="app-header-search" className="min-w-0 flex-1 flex-row items-center overflow-hidden rounded border border-card-border bg-surface-container-low">
      {input && input.editable !== false ? (
        <View className="min-h-12 min-w-0 flex-1 flex-row items-center gap-1.5 pl-2.5">
          <Search size={15} color={colors.muted} />
          <TextInput testID="app-header-search-input" accessibilityLabel={t("common.searchMarketplace")}
            autoCapitalize="none" autoCorrect={false} autoFocus={input.autoFocus} value={input.value}
            onChangeText={input.onChangeText} onFocus={input.onFocus}
            onSubmitEditing={(event) => input.onSubmitSearch?.(event.nativeEvent.text)} returnKeyType="search"
            placeholder={t("common.searchProducts")} placeholderTextColor={colors.muted}
            className="min-h-12 min-w-0 flex-1 border-0 py-2 font-vietnam text-body-sm text-ink outline-none" />
          {input.value ? (
            <Pressable accessibilityRole="button" accessibilityLabel={t("common.clearSearch")}
              onPress={() => input.onChangeText?.("")} className="h-12 w-8 items-center justify-center">
              <X size={14} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel={t("common.searchMarketplace")}
          onPress={onSearch} className="min-h-12 min-w-0 flex-1 flex-row items-center gap-1.5 pl-2.5">
          <Search size={15} color={colors.muted} />
          <Text numberOfLines={1} className="min-w-0 flex-1 font-vietnam text-body-sm text-muted">
            {input?.value || t("common.searchMarketplaceHint")}
          </Text>
        </Pressable>
      )}
      <Pressable testID="app-header-scan" accessibilityRole="button" accessibilityLabel={t("common.scanQr")}
        onPress={onScan} className="h-12 w-12 items-center justify-center active:bg-surface-container">
        <QrCode size={20} color={colors.primary} />
      </Pressable>
    </View>
  );
}
