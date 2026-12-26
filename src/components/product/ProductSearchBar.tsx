import { IconButton } from "@/components/common";
import { HeaderSearch } from "@/components/layout/AppHeader/HeaderSearch";
import { useAppColors } from "@/hooks/use-app-colors";
import { ArrowLeft } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

type ProductSearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
  onScanPress: () => void;
  onBack: () => void;
  onSubmitSearch?: (query: string) => void;
  autoFocus?: boolean;
  onFocus?: () => void;
  editable?: boolean;
  onSearchPress?: () => void;
};

export function ProductSearchBar({ value, onChangeText, onScanPress, onBack, onSubmitSearch,
  autoFocus = false, onFocus, editable = true, onSearchPress }: ProductSearchBarProps) {
  const colors = useAppColors();
  const { t } = useTranslation();
  return (
    <View className="flex-row items-center gap-1 border-b border-card-border bg-surface px-2 py-1">
      <IconButton label={t("common.back")} size="lg" hitSlop={0}
        icon={<ArrowLeft size={20} color={colors.ink} />} onPress={onBack} />
      <HeaderSearch input={{ value, onChangeText, onSubmitSearch, autoFocus, onFocus, editable }}
        onSearch={onSearchPress ?? (() => {})} onScan={onScanPress} />
      <Pressable accessibilityRole="button" accessibilityLabel={t("common.search")} onPress={() => onSubmitSearch?.(value)}
        className="min-h-12 min-w-10 items-center justify-center">
        <Text className="font-vietnam text-label-md text-primary">{t("common.search")}</Text>
      </Pressable>
    </View>
  );
}
