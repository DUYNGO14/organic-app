import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowUpRight } from 'lucide-react-native';
import { useAppColors } from '@/hooks/use-app-colors';
import { useSellerDemoOrders } from '../../orders/store/seller-demo.store';
import { sellerMoney } from '../../orders/utils/seller-order-model';
import { SELLER_DAY, sellerPeriod } from '../utils/seller-period';
import { sellerRevenue } from '../utils/seller-revenue';
import { SellerRevenueChart } from './SellerRevenueChart';
import { useSellerClock } from '../hooks/use-seller-clock';

export function SellerOverview() {
  const orders = useSellerDemoOrders(state => state.orders), colors = useAppColors();
  const now = useSellerClock(), today = sellerPeriod('day', now), data = sellerRevenue(orders, today);
  const week = sellerRevenue(orders, { from: today.from - 6 * SELLER_DAY, to: today.to, label: '' });
  const tasks = [
    { filter: 'pending', label: 'Cần xác nhận', count: orders.filter(order => order.status === 'pending').length },
    { filter: 'waiting', label: 'Chờ giao hàng', count: orders.filter(order => ['preparing', 'ready'].includes(order.status)).length },
    { filter: 'shipping', label: 'Đang giao', count: orders.filter(order => order.status === 'shipping').length },
  ];
  return <View className="mb-5 gap-4">
    <View className="flex-row items-center justify-between"><Text className="font-vietnam text-title-md text-ink">Hôm nay của shop</Text><Text className="rounded-full bg-primary-container px-2 py-1 font-vietnam text-label-sm text-primary">Số liệu minh họa</Text></View>
    <View className="gap-3 rounded-xl bg-primary p-4">
      <Text className="font-vietnam text-body-sm text-on-primary">Doanh thu đơn hoàn tất hôm nay</Text>
      <Text className="font-vietnam text-headline-lg-mobile text-on-primary">{sellerMoney(data.revenue)}</Text>
      <Text className="font-vietnam text-body-sm text-on-primary">{orders.filter(order => Date.parse(order.createdAt) >= today.from).length} đơn mới · {data.count} đơn hoàn tất</Text>
    </View>
    <View className="flex-row flex-wrap gap-2">{tasks.map(task => <Pressable key={task.filter} accessibilityRole="button" accessibilityLabel={`${task.count} đơn ${task.label}`} onPress={() => router.push({ pathname: '/seller-orders', params: { filter: task.filter } })}
      style={{ flexBasis: '30%', flexGrow: 1, minWidth: 90 }} className="min-h-20 gap-2 rounded-md border border-card-border bg-surface p-3">
      <Text className="font-vietnam text-title-md text-primary">{task.count}</Text><Text className="font-vietnam text-body-sm text-muted">{task.label}</Text>
    </Pressable>)}</View>
    <View className="gap-3 rounded-lg border border-card-border p-4">
      <View className="flex-row items-center justify-between"><View className="flex-1"><Text className="font-vietnam text-label-lg text-ink">Doanh thu 7 ngày</Text><Text className="font-vietnam text-body-sm text-muted">{sellerMoney(week.revenue)}</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Xem thống kê doanh thu" onPress={() => router.push('/seller-analytics')} className="h-12 w-12 items-center justify-center rounded-full bg-surface-soft"><ArrowUpRight size={20} color={colors.primary} /></Pressable></View>
      <SellerRevenueChart points={week.points} variant="line" onSelect={point => router.push({ pathname: '/seller-orders', params: { from: String(point.from), to: String(point.to) } })} />
      <Pressable accessibilityRole="button" onPress={() => router.push('/seller-analytics')} className="min-h-12 justify-center"><Text className="font-vietnam text-label-md text-primary">Xem thống kê chi tiết →</Text></Pressable>
    </View>
  </View>;
}
