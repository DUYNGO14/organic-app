import { SellerOrderItems } from '@/features/seller/shared/components/orders/SellerOrderItems';
import { SellerOrderStatus } from '@/features/seller/shared/components/orders/SellerOrderStatus';
import { sellerDate,sellerMoney } from "@/features/seller/shared/utils/seller-order-model";
import { useAppColors } from '@/hooks/use-app-colors';
import { type SellerOrder } from "@/types/seller-order";
import { orderTotal } from "@/utils/pricing/seller-order-totals";
import { ChevronRight } from 'lucide-react-native';
import { Pressable,Text,View } from 'react-native';

export function SellerOrderCard({ order, onPress }: { order: SellerOrder; onPress: () => void }) {
  const colors = useAppColors();
  return <Pressable accessibilityRole="button" accessibilityLabel={`Xem đơn ${order.id}, ${order.customer}`} onPress={onPress}
    className="mb-3 gap-3 rounded-lg border border-card-border bg-surface p-4 active:bg-surface-soft">
    <View className="flex-row flex-wrap items-center justify-between gap-2"><Text className="font-vietnam text-label-md text-ink">#{order.id}</Text><SellerOrderStatus status={order.status} /></View>
    <SellerOrderItems items={order.items.slice(0, 1)} />
    {order.items.length > 1 ? <Text className="font-vietnam text-body-sm text-muted">+{order.items.length - 1} sản phẩm khác</Text> : null}
    <View className="gap-2 border-t border-border pt-3">
      <View className="flex-row flex-wrap items-center justify-between gap-1"><Text className="font-vietnam text-body-sm text-muted">{order.customer}</Text><Text className="font-vietnam text-label-lg text-ink">{sellerMoney(orderTotal(order))}</Text></View>
      <View className="flex-row items-center justify-between"><Text className="font-vietnam text-body-sm text-muted">{sellerDate(order.createdAt, true)}</Text><ChevronRight size={17} color={colors.muted} /></View>
    </View>
  </Pressable>;
}
