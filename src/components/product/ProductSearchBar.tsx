import { useTranslation } from "react-i18next";
import { IconButton, SearchInput } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { ArrowLeft, QrCode, Search } from "lucide-react-native";
import { View } from "react-native";

type ProductSearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
  onScanPress: () => void;
  onBack: () => void;
  onSubmitSearch?: (query: string) => void;
  autoFocus?: boolean;
};

export function ProductSearchBar({
  value,
  onChangeText,
  onScanPress,
  onBack,
  onSubmitSearch,
  autoFocus = false,
}: ProductSearchBarProps) {
  const { t } = useTranslation();
  const colors = useAppColors();

  return (
    <View className="flex-row items-center gap-2 bg-canvas px-4 py-3">
      <IconButton
        label={t("common.back")}
        size="lg"
        icon={<ArrowLeft color={colors.ink} size={24} />}
        onPress={onBack}
      />
      <SearchInput
        accessibilityLabel={t("products.searchProduce")}
        autoCapitalize="none"
        autoFocus={autoFocus}
        containerClassName="min-w-0 flex-1"
        inputClassName="text-body-md"
        inputWrapperClassName="rounded-full border-border bg-surface-soft px-3"
        leadingIcon={<Search color={colors.primary} size={21} />}
        onChangeText={onChangeText}
        onClear={() => onChangeText("")}
        onSubmitEditing={(event) => onSubmitSearch?.(event.nativeEvent.text)}
        placeholder={t("products.searchOrganicVegetablesAndFruit")}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        trailingAccessory={
          <IconButton
            label={t("products.scanQrCode")}
            size="lg"
            icon={<QrCode color={colors.primary} size={20} />}
            onPress={onScanPress}
          />
        }
        value={value}
      />
    </View>
  );
}
