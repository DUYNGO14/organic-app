import { Text, View } from "react-native";
import { useAppTranslation } from "@/localization/content";
export function ApplicationInfoRow({ label, value, missingLabel }: {
  label: string; value?: string | null; missingLabel?: string;
}) {
  const { localize } = useAppTranslation();
  const missing = !value;
  return <View className="min-h-9 flex-row items-center gap-3 border-b border-border py-2">
    <Text className="flex-1 font-vietnam text-body-sm text-muted">{localize(label)}</Text>
    {missing ? <Text className="rounded-full bg-warning-container px-2 py-1 font-vietnam text-label-sm text-warning">
      {localize(missingLabel || "Chưa cung cấp")}
    </Text> : <Text selectable className="max-w-[62%] text-right font-vietnam text-body-sm text-ink">{localize(value)}</Text>}
  </View>;
}
