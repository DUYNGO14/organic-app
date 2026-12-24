import { router } from "expo-router";
import { ChevronRight, CreditCard, Package, Star, Truck } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";

const shortcuts = [
  { id: "pending-payment", label: "Chờ thanh toán", Icon: CreditCard }, { id: "awaiting-shipment", label: "Chờ giao", Icon: Package },
  { id: "awaiting-receipt", label: "Đang giao", Icon: Truck }, { id: "review", label: "Đánh giá", Icon: Star },
];

export function ProfileOrderShortcuts() {
  const colors = useAppColors();
  function open(filter: string) { router.navigate({ pathname: "/(tabs)/orders", params: { filter, resetId: String(Date.now()) } }); }
  return <View className="rounded-md border border-card-border bg-surface px-3 pb-2">
    <Pressable accessibilityRole="button" accessibilityLabel="Xem tất cả đơn mua" onPress={() => open("all")} className="min-h-12 flex-row items-center justify-between gap-2">
      <Text className="font-vietnam text-label-sm text-ink">Đơn mua của tôi</Text><ChevronRight size={14} color={colors.muted} />
    </Pressable>
    <View className="flex-row gap-1">
      {shortcuts.map(({ id, label, Icon }) => <Pressable key={id} testID={`profile-order-${id}`} accessibilityRole="button" accessibilityLabel={`Đơn mua: ${label}`}
        onPress={() => open(id)} className="min-h-16 min-w-0 flex-1 items-center gap-2 py-1">
        <Icon size={20} color={colors.primary} /><Text className="text-center font-vietnam text-card-meta text-muted">{label}</Text>
      </Pressable>)}
    </View>
  </View>;
}
