import { SheetHeaderProps } from "@/components/common/BottomSheet/sheet.types";
import { IconButton } from "@/components/common/Button";
import { useAppColors } from "@/hooks/use-app-colors";
import { cn } from "@/lib/cn";
import { ChevronLeft,X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import {
Keyboard,
Text,
View
} from "react-native";
import { NativeViewGestureHandler } from "react-native-gesture-handler";
export function SheetHeader({
  title,
  subtitle,
  icon,
  actionLabel,
  className,
  onBack,
  onDismiss,
}: SheetHeaderProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  return (
    <View className={cn("min-h-12 flex-row items-center gap-2 border-b border-border px-4 pb-2", className)}>
      {icon}
      <View className="min-w-0 flex-1">
        <Text accessibilityRole="header" className="font-vietnam text-title-md text-ink">{title}</Text>
        {subtitle ? <Text className="font-vietnam text-body-sm text-muted">{subtitle}</Text> : null}
      </View>
      <NativeViewGestureHandler disallowInterruption>
        <View>
          <IconButton
            icon={onBack ? <ChevronLeft color={colors.ink} size={22} /> : <X color={colors.ink} size={21} />}
            label={actionLabel ?? (onBack ? t("common.back") : t("common.close"))}
            size="lg"
            onPress={() => {
              if(onBack) {
                Keyboard.dismiss();
                onBack();
              } else onDismiss();
            }}
          />
        </View>
      </NativeViewGestureHandler>
    </View>
  );
}
