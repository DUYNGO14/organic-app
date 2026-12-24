import { Pressable, Text, View } from "react-native";

export function PurchaseActionButton({ label, primary = false, onPress }: { label: string; primary?: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} className="min-h-12 justify-center">
    <View className={primary ? "rounded border border-primary bg-primary px-3 py-2" : "rounded border border-primary bg-surface px-3 py-2"}>
      <Text className={primary ? "font-vietnam text-label-sm text-on-primary" : "font-vietnam text-label-sm text-primary"}>{label}</Text>
    </View>
  </Pressable>;
}
