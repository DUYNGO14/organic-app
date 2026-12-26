import { Text, View } from 'react-native';
import { sellerMoney } from '@/features/seller/shared/utils/seller-order-model';
import { revenueChange, type sellerRevenue } from '@/features/seller/shared/utils/analytics/seller-revenue';

export function SellerRevenueMetrics({ data, previous }: { data: ReturnType<typeof sellerRevenue>; previous: number }) {
  const metrics = [
    { label: 'Doanh thu đơn hoàn tất', value: sellerMoney(data.revenue), accent: true, note: `${revenueChange(data.revenue, previous)} so với cùng kỳ trước` },
    { label: 'Đơn hoàn tất', value: String(data.count), note: 'Theo thời điểm hoàn tất' },
    { label: 'Giá trị đơn trung bình', value: sellerMoney(data.average), note: 'Tiền hàng sau giảm giá' },
    { label: 'Tiền hoàn trong kỳ', value: sellerMoney(data.refunds), note: 'Theo ngày hoàn · Hiển thị riêng' },
  ];
  return <View className="flex-row flex-wrap gap-3">{metrics.map(metric => <View key={metric.label} style={{ flexBasis: '46%', flexGrow: 1, minWidth: 135 }}
    className={`gap-2 rounded-lg border p-3 ${metric.accent ? 'border-primary bg-primary-container' : 'border-card-border bg-surface'}`}>
    <Text className="font-vietnam text-body-sm text-muted">{metric.label}</Text>
    <Text className={`font-vietnam text-title-md ${metric.accent ? 'text-primary' : 'text-ink'}`}>{metric.value}</Text>
    <Text className="font-vietnam text-body-sm text-muted">{metric.note}</Text>
  </View>)}</View>;
}
