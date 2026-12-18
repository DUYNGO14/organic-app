import { Text, View } from "react-native";
import { useAppTranslation } from "@/localization/content";
export function ApplicationInfoRow({ label, value }: { label: string; value?: string | null }) {
  const { localize } = useAppTranslation();
  return <View className="flex-row items-start gap-4 border-b border-border py-4">
    <Text className="w-1/3 font-vietnam text-body-md text-muted">{localize(label)}</Text>
    <Text selectable className="flex-1 text-right font-vietnam text-body-emphasis text-ink">{localize(value || "Chưa cung cấp")}</Text>
  </View>;
}
