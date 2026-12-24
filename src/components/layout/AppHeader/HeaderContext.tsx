import { IconButton } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export type HeaderContextProps = { title: string; showBack?: boolean; onBack?: () => void; rightAction?: ReactNode };

export function HeaderContext({ title, showBack = true, onBack, rightAction }: HeaderContextProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  return (
    <View testID="app-header-context" className="min-h-12 flex-row items-center gap-1 border-b border-card-border bg-surface px-2">
      {showBack ? (
        <IconButton size="lg" hitSlop={0} label={t("common.back")} icon={<ArrowLeft color={colors.ink} size={20} />}
          onPress={onBack ?? (() => router.canGoBack() ? router.back() : router.replace("/(tabs)/home"))} />
      ) : null}
      <Text accessibilityRole="header" className="min-w-0 flex-1 py-2 font-vietnam text-label-lg text-ink">{title}</Text>
      {rightAction ? <View className="shrink flex-row items-center">{rightAction}</View> : null}
    </View>
  );
}
