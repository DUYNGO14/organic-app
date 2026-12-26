import { ProductPhoto } from "@/components/product/ProductPhoto";
import { useAppColors } from "@/hooks/use-app-colors";
import { ScanLine, ShoppingBasket, Sprout, Ticket, Truck, Zap } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import type { AppNotification } from "@/features/notifications/store/notifications.store";

const icons = { shopping: ShoppingBasket, promotion: Zap, orders: Truck, farm: Sprout, traceability: ScanLine, voucher: Ticket };

export function NotificationFeedCard({ item, unread, onPress }: { item: AppNotification; unread: boolean; onPress: () => void }) {
  const colors = useAppColors();
  const Icon = icons[item.kind];
  return <Pressable testID={`notification-${item.id}`} accessibilityRole="button" accessibilityLabel={`${unread ? "Chưa đọc" : "Đã đọc"}. ${item.title}. ${item.body}`}
    onPress={onPress} className="mb-3 min-h-24 flex-row items-start gap-2 rounded-md border border-card-border bg-surface p-3 active:bg-surface-container">
    <View className="relative h-9 w-9 items-center justify-center rounded-full bg-secondary-container">
      <Icon size={18} color={colors.primary} />
      {unread ? <View testID={`notification-unread-${item.id}`} className="absolute right-0 top-0 h-2 w-2 rounded-full border border-surface bg-commerce-action" /> : null}
    </View>
    <View className="min-w-0 flex-1 gap-1">
      <View className="flex-row flex-wrap items-start justify-between gap-x-2 gap-y-1">
        <Text numberOfLines={2} className="min-w-0 flex-1 font-vietnam text-card-title text-ink">{item.title}</Text>
        <Text className="pt-0.5 font-vietnam text-card-meta text-muted">{item.timeLabel ?? "ADIGO"}</Text>
      </View>
      <View className="flex-row items-center gap-2">
        <Text numberOfLines={3} className="min-w-0 flex-1 font-vietnam text-body-sm text-muted">{item.body}</Text>
        {item.thumbnail ? <View className="h-12 w-12 overflow-hidden rounded bg-surface-soft"><ProductPhoto image={item.thumbnail} label={item.title} contain /></View> : null}
      </View>
    </View>
  </Pressable>;
}
