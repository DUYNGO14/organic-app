import { Text, View } from "react-native";
export function ApplicationInfoRow({ label, value }: { label: string; value?: string | null }) {
  return <View className="flex-row items-start gap-4 border-b border-border py-4">
    <Text className="w-1/3 font-vietnam text-body-md text-muted">{label}</Text>
    <Text selectable className="flex-1 text-right font-vietnam text-body-emphasis text-ink">{value || "Chưa cung cấp"}</Text>
  </View>;
}
