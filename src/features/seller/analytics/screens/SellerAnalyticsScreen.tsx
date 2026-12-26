import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { router } from 'expo-router';
import { PrimaryBtn } from '@/components/common';
import { useAppColors } from '@/hooks/use-app-colors';
import { SellerDemoScreen } from '@/features/seller/shared/components/SellerDemoScreen';
import { SellerOrderCard } from '@/features/seller/shared/components/orders/SellerOrderCard';
import { useSellerDemoOrders } from '@/features/seller/shared/store/seller-demo.store';
import { sellerMoney } from '@/features/seller/shared/utils/seller-order-model';
import { previousSellerPeriod, sellerPeriod, shiftSellerPeriod, type SellerPeriodKind } from '@/features/seller/shared/utils/analytics/seller-period';
import { sellerRevenue, type SellerRevenuePoint } from '@/features/seller/shared/utils/analytics/seller-revenue';
import { SellerRevenueChart } from '@/features/seller/analytics/components/SellerRevenueChart';
import { SellerRevenueMetrics } from '@/features/seller/analytics/components/SellerRevenueMetrics';
import { useSellerClock } from '@/features/seller/shared/hooks/use-seller-clock';

export default function SellerAnalyticsScreen() {
  const [kind, setKind] = useState<SellerPeriodKind>('week'), [anchor, setAnchor] = useState(Date.now);
  const orders = useSellerDemoOrders(state => state.orders), colors = useAppColors();
  const now = useSellerClock(), period = sellerPeriod(kind, anchor);
  const data = sellerRevenue(orders, period, kind === 'day');
  const previous = sellerRevenue(orders, previousSellerPeriod(kind, anchor, now));
  const next = shiftSellerPeriod(kind, anchor, 1), canNext = next <= now;
  const openOrders = (point?: SellerRevenuePoint) => router.push({ pathname: '/seller-orders', params: { from: String(point?.from ?? period.from), to: String(point?.to ?? period.to) } });
  return <SellerDemoScreen title="Thống kê doanh thu">
    <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 0, gap: 20, paddingBottom: 32 }}>
      <View className="gap-3">
        <View className="flex-row rounded-md bg-surface-container p-1">{([['day', 'Ngày'], ['week', 'Tuần'], ['month', 'Tháng']] as const).map(([value, title]) => <Pressable key={value}
          accessibilityRole="button" accessibilityState={{ selected: value === kind }} onPress={() => { setKind(value); setAnchor(now); }}
          className={`min-h-12 flex-1 items-center justify-center rounded ${value === kind ? 'bg-surface' : ''}`}><Text className={`font-vietnam text-label-md ${value === kind ? 'text-primary' : 'text-muted'}`}>{title}</Text></Pressable>)}</View>
        <View className="flex-row items-center justify-between gap-1">
          <Pressable accessibilityRole="button" accessibilityLabel="Kỳ trước" className="h-12 w-12 items-center justify-center rounded-full bg-surface-soft" onPress={() => setAnchor(shiftSellerPeriod(kind, anchor, -1))}><ChevronLeft size={20} color={colors.ink} /></Pressable>
          <View className="flex-1 items-center"><Text className="text-center font-vietnam text-body-emphasis text-ink">{period.label}</Text><Text className="font-vietnam text-body-sm text-muted">Giờ Việt Nam · Tuần bắt đầu thứ Hai</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Kỳ sau" disabled={!canNext} accessibilityState={{ disabled: !canNext }} className={`h-12 w-12 items-center justify-center rounded-full bg-surface-soft ${canNext ? '' : 'opacity-30'}`} onPress={() => setAnchor(next)}><ChevronRight size={20} color={colors.ink} /></Pressable>
        </View>
      </View>
      <SellerRevenueMetrics data={data} previous={previous.revenue} />
      <View className="gap-4 rounded-lg border border-card-border p-4">
        <View><Text className="font-vietnam text-title-md text-ink">Xu hướng doanh thu</Text><Text className="font-vietnam text-body-sm text-muted">Tiền hàng từ các đơn hoàn tất</Text></View>
        <SellerRevenueChart key={`${kind}:${period.from}`} points={data.points} onSelect={openOrders} />
      </View>
      <View className="gap-1 rounded-md bg-surface-soft p-3"><Text className="font-vietnam text-body-sm text-muted">Doanh thu minh họa chưa gồm phí vận chuyển, phí nền tảng; tiền hoàn hiển thị riêng. Đây không phải số tiền thực nhận.</Text></View>
      <View className="gap-3"><Text className="font-vietnam text-title-md text-ink">Sản phẩm bán chạy</Text>
        {data.products.length ? data.products.map((product, index) => <View key={product.id} className="flex-row items-center gap-3 border-b border-border pb-3">
          <Text className="font-vietnam text-title-md text-primary">{String(index + 1).padStart(2, '0')}</Text>
          <View className="flex-1 gap-1"><Text className="font-vietnam text-body-emphasis text-ink">{product.name}</Text><Text className="font-vietnam text-body-sm text-muted">Đã bán {product.quantity} · {sellerMoney(Math.round(product.revenue))}</Text></View>
        </View>) : <Text className="font-vietnam text-body-sm text-muted">Chưa có sản phẩm bán ra trong kỳ.</Text>}
      </View>
      <View className="gap-3"><Text className="font-vietnam text-title-md text-ink">Đơn ghi nhận doanh thu</Text>
        {data.orders.slice(0, 3).map(order => <SellerOrderCard key={order.id} order={order} onPress={() => router.push({ pathname: '/seller-order-detail', params: { orderId: order.id } })} />)}
        <PrimaryBtn title={`Xem ${data.count} đơn trong kỳ`} variant="secondary" onPress={() => openOrders()} />
      </View>
    </ScrollView>
  </SellerDemoScreen>;
}
