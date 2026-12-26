import { ArrowRight } from "lucide-react-native";
import { Text, View } from "react-native";
import { PrimaryBtn } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { CommerceEmptyIllustration } from "@/components/feedback/CommerceEmptyIllustration";

export function CommerceEmptyState({ kind, title, description, actionLabel, onAction }: {
  kind: "cart" | "orders" | "filtered"; title: string; description: string; actionLabel: string; onAction: () => void;
}) {
  const colors = useAppColors();
  return <View className="min-h-80 flex-1 items-center justify-center px-6 py-8">
    <CommerceEmptyIllustration kind={kind} />
    <Text accessibilityRole="header" className="mb-2 text-center font-vietnam text-body-emphasis text-ink">{title}</Text>
    <Text className="max-w-sm text-center font-vietnam text-body-sm text-muted">{description}</Text>
    <PrimaryBtn title={actionLabel} onPress={onAction} className="mt-5 self-center rounded px-5"
      labelClassName="text-label-sm" trailingIcon={<ArrowRight size={15} color={colors.onPrimary} />} />
  </View>;
}
