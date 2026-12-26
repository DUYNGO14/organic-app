import { SellerOrderItems } from '@/features/seller/shared/components/orders/SellerOrderItems';
import { SellerOrderStatus } from '@/features/seller/shared/components/orders/SellerOrderStatus';
import { sellerDate,sellerMoney } from "@/features/seller/shared/utils/seller-order-model";
import { useAppColors } from '@/hooks/use-app-colors';
import { type SellerOrder } from "@/types/seller-order";
import { orderMerchandise,orderTotal } from "@/utils/pricing/seller-order-totals";
import { Clock3,CreditCard,MapPin,Package } from 'lucide-react-native';
import { Text,View } from 'react-native';

export function SellerOrderDetailContent({ order }: { order: SellerOrder }) {
  const colors = useAppColors();
  return <View className="gap-4 p-4 pt-0">
    <View className="gap-3 rounded-lg bg-primary-container p-4">
      <SellerOrderStatus status={order.status} />
      <Text className="font-vietnam text-headline-sm text-ink">#{order.id}</Text>
      <Text className="font-vietnam text-body-sm text-muted">Đặt lúc {sellerDate(order.createdAt, true)}</Text>
    </View>
    <View className="gap-3 rounded-lg border border-card-border p-4">
      <View className="flex-row items-center gap-2"><MapPin size={19} color={colors.primary} /><Text className="font-vietnam text-label-lg text-ink">Thông tin giao hàng</Text></View>
      <Text className="font-vietnam text-body-emphasis text-ink">{order.customer}</Text><Text className="font-vietnam text-body-md text-muted">{order.address}</Text>
      <Text className="font-vietnam text-body-sm text-muted">Giao tiêu chuẩn · Thông tin liên hệ minh họa</Text>
    </View>
    <View className="gap-4 rounded-lg border border-card-border p-4">
      <View className="flex-row items-center gap-2"><Package size={19} color={colors.primary} /><Text className="font-vietnam text-label-lg text-ink">Sản phẩm trong đơn</Text></View>
      <SellerOrderItems items={order.items} />
    </View>
    <View className="gap-3 rounded-lg border border-card-border p-4">
      <View className="flex-row items-center gap-2"><CreditCard size={19} color={colors.primary} /><Text className="font-vietnam text-label-lg text-ink">Thanh toán · {order.payment}</Text></View>
      <Amount label="Tiền hàng" value={order.items.reduce((total, item) => total + item.unitPrice * item.quantity, 0)} />
      <Amount label="Giảm giá" value={-order.discount} /><Amount label="Phí vận chuyển" value={order.shippingFee} />
      <View className="border-t border-border pt-3"><Amount label="Tổng thanh toán" value={orderTotal(order)} emphasis /></View>
      <Text className="font-vietnam text-body-sm text-muted">Giá trị hàng ghi nhận khi hoàn tất: {sellerMoney(orderMerchandise(order))}. Chưa trừ phí nền tảng.</Text>
      {order.refundAmount ? <Amount label="Tiền hàng đã hoàn" value={order.refundAmount} /> : null}
    </View>
    <View className="gap-4 rounded-lg border border-card-border p-4">
      <View className="flex-row items-center gap-2"><Clock3 size={19} color={colors.primary} /><Text className="font-vietnam text-label-lg text-ink">Lịch sử đơn hàng</Text></View>
      {[...order.history].reverse().map((event, index) => <View key={`${event.at}-${index}`} className="flex-row gap-3">
        <View className={`mt-1.5 h-2 w-2 rounded-full ${index === 0 ? 'bg-primary' : 'bg-border-strong'}`} />
        <View className="flex-1 gap-1"><Text className="font-vietnam text-body-md text-ink">{event.label}</Text><Text className="font-vietnam text-body-sm text-muted">{sellerDate(event.at, true)}</Text></View>
      </View>)}
    </View>
  </View>;
}
function Amount({ label, value, emphasis = false }: { label: string; value: number; emphasis?: boolean }) {
  return <View className="flex-row flex-wrap justify-between gap-2"><Text className="font-vietnam text-body-md text-muted">{label}</Text><Text className={`font-vietnam ${emphasis ? 'text-title-md text-primary' : 'text-body-emphasis text-ink'}`}>{sellerMoney(value)}</Text></View>;
}
