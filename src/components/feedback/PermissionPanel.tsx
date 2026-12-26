import { useAppColors } from "@/hooks/use-app-colors";
import type { LucideIcon } from "lucide-react-native";
import { ScrollView, Text, View } from "react-native";
import { PrimaryBtn } from "@/components/common/Button";

export function PermissionPanel({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  cancelLabel,
  onCancel,
  loading = false,
  error,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel: string;
  onAction: () => void;
  cancelLabel?: string;
  onCancel?: () => void;
  loading?: boolean;
  error?: string;
}) {
  const colors = useAppColors();
  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="grow items-center justify-center px-4 py-6"
    >
      <View className="w-full max-w-sm items-center gap-4 rounded-lg border border-card-border bg-surface p-6">
        <View aria-hidden className="h-16 w-16 items-center justify-center rounded-lg bg-surface-container">
          <Icon color={colors.primary} size={30} />
        </View>
        <View className="gap-2">
          <Text accessibilityRole="header" className="text-center font-vietnam text-headline-sm text-ink">
            {title}
          </Text>
          {description ? (
            <Text className="text-center font-vietnam text-body-md text-muted">{description}</Text>
          ) : null}
          {error ? (
            <Text accessibilityRole="alert" className="text-center font-vietnam text-body-sm text-danger">{error}</Text>
          ) : null}
        </View>
        <View className="w-full gap-1">
          <PrimaryBtn
            fullWidth
            accessibilityLabel={actionLabel}
            title={actionLabel}
            loading={loading}
            onPress={onAction}
          />
          {onCancel && cancelLabel ? (
            <PrimaryBtn fullWidth variant="ghost" title={cancelLabel} disabled={loading} onPress={onCancel} />
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
}
