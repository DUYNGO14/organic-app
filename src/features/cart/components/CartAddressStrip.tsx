import { MapPin, ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import { formatDeliveryAddress, type DeliveryAddress } from "@/features/cart/store/cart.store";

export function CartAddressStrip({ address, onEdit }: { address: DeliveryAddress | null; onEdit: () => void }) {
  const colors = useAppColors();
  return <Pressable accessibilityRole="button" accessibilityLabel="Thay đổi địa chỉ giao hàng" onPress={onEdit}
    className="my-3 min-h-16 flex-row items-center gap-2 rounded-md border border-card-border bg-surface px-3 py-2">
    <MapPin size={18} color={colors.primary} />
    <View className="min-w-0 flex-1 gap-1">
      <Text numberOfLines={1} className="font-vietnam text-label-sm text-ink">{address ? `Giao đến: ${address.name}` : "Thêm địa chỉ nhận hàng"}</Text>
      <Text numberOfLines={2} className="font-vietnam text-card-meta text-muted">{address ? formatDeliveryAddress(address) : "Chọn địa chỉ để hoàn tất đơn mua"}</Text>
    </View>
    <Text className="font-vietnam text-card-label text-primary">{address ? "Thay đổi" : "Thêm mới"}</Text><ChevronRight size={13} color={colors.primary} />
  </Pressable>;
}
