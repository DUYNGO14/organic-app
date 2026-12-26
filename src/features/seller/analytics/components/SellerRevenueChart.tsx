import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { BarChart, LineChart } from 'react-native-gifted-charts';
import { useAppColors } from '@/hooks/use-app-colors';
import { sellerMoney } from '@/features/seller/shared/utils/seller-order-model';
import type { SellerRevenuePoint } from '@/features/seller/shared/utils/analytics/seller-revenue';

const compactMoney = (value: number) => value >= 1000000 ? `${(value / 1000000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}tr` : value >= 1000 ? `${Math.round(value / 1000)}k` : String(Math.round(value));
export function SellerRevenueChart({ points, variant = 'bar', onSelect }: {
  points: SellerRevenuePoint[]; variant?: 'bar' | 'line'; onSelect?: (point: SellerRevenuePoint) => void;
}) {
  const colors = useAppColors(), [width, setWidth] = useState(0);
  const [selection, setSelection] = useState<{ source: string; key: string }>();
  const source = points.map(point => `${point.key}:${point.value}`).join('|');
  const selected = selection?.source === source ? points.find(point => point.key === selection.key) : undefined;
  const max = Math.max(1000, ...points.map(point => point.value));
  const chartWidth = Math.max(120, width - 54), spacing = variant === 'line' ? chartWidth / Math.max(1, points.length - 1) : 12;
  const data = points.map((point, index) => ({ value: point.value, label: points.length <= 8 || index % 4 === 0 ? point.label : '',
    onPress: () => setSelection({ source, key: point.key }), frontColor: selected?.key === point.key ? colors.secondary : colors.primary }));
  const common = { data, width: chartWidth, height: 160, maxValue: Math.ceil(max / 4 / 1000) * 4000, noOfSections: 4,
    yAxisLabelWidth: 44, yAxisThickness: 0, xAxisColor: colors.border, rulesColor: colors.border,
    yAxisTextStyle: { color: colors.muted, fontFamily: 'BeVietnamPro', fontSize: 10 },
    xAxisLabelTextStyle: { color: colors.muted, fontFamily: 'BeVietnamPro', fontSize: 10 },
    formatYLabel: (value: string) => compactMoney(Number(value)), initialSpacing: variant === 'line' ? 4 : 10, endSpacing: 4 };
  return <View className="gap-3" onLayout={event => setWidth(event.nativeEvent.layout.width)}>
    <Text className="font-vietnam text-body-sm text-muted">Đơn vị: ₫ · Chạm để xem giá trị</Text>
    {width > 0 && points.some(point => point.value > 0) ? <View accessible={false} importantForAccessibility="no-hide-descendants">
      {variant === 'line' ? <LineChart {...common} spacing={spacing} color={colors.primary} thickness={2} dataPointsColor={colors.primary} dataPointsRadius={3} disableScroll />
        : <BarChart {...common} barWidth={22} spacing={spacing} barBorderTopLeftRadius={5} barBorderTopRightRadius={5} showScrollIndicator />}
    </View> : <View className="h-40 items-center justify-center rounded-md bg-surface-soft"><Text className="font-vietnam text-body-sm text-muted">Chưa có doanh thu trong khoảng này</Text></View>}
    {selected ? <View accessibilityLiveRegion="polite" className="gap-1 rounded-md bg-primary-container px-3 py-2">
      <Text className="font-vietnam text-label-md text-primary">{selected.label} · {sellerMoney(selected.value)} · {selected.orderCount} đơn</Text>
      {onSelect ? <Pressable accessibilityRole="button" className="min-h-12 justify-center" onPress={() => onSelect(selected)}><Text className="font-vietnam text-label-md text-primary">Xem đơn liên quan →</Text></Pressable> : null}
    </View> : null}
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">{points.map(point => <Pressable key={point.key} accessibilityRole="button" accessibilityLabel={`${point.label}: ${sellerMoney(point.value)}, ${point.orderCount} đơn`}
      accessibilityState={{ selected: selected?.key === point.key }} onPress={() => setSelection({ source, key: point.key })} className={`min-h-12 min-w-12 items-center justify-center rounded px-2 ${selected?.key === point.key ? 'bg-primary-container' : 'bg-surface-soft'}`}>
      <Text className="font-vietnam text-body-sm text-muted">{point.label}</Text>
    </Pressable>)}</ScrollView>
  </View>;
}
