import { PrimaryBtn,SearchInput } from '@/components/common';
import { SellerDemoScreen } from '@/features/seller/shared/components/SellerDemoScreen';
import { SellerOrderCard } from '@/features/seller/shared/components/orders/SellerOrderCard';
import { useSellerDemoOrders } from '@/features/seller/shared/store/seller-demo.store';
import { matchesOrderFilter,selectSellerOrders,sellerDate } from '@/features/seller/shared/utils/seller-order-model';
import { sellerOrderFilters,type SellerOrderFilter } from "@/types/seller-order";
import { FlashList } from '@shopify/flash-list';
import { router,useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable,ScrollView,Text,View } from 'react-native';

export default function SellerOrdersScreen() {
  const params = useLocalSearchParams<{ filter?: string; from?: string; to?: string }>();
  const initial = sellerOrderFilters.some(item => item.key === params.filter) ? params.filter as SellerOrderFilter : 'all';
  const [selection, setSelection] = useState<{ source: string; filter: SellerOrderFilter }>();
  const filter = selection?.source === JSON.stringify(params) ? selection.filter : initial;
  const [search, setSearch] = useState(''), [clearedRange, setClearedRange] = useState('');
  const orders = useSellerDemoOrders(state => state.orders);
  const from = Number(params.from), to = Number(params.to);
  const ranged = clearedRange !== `${params.from}:${params.to}` && Number.isFinite(new Date(from).getTime()) && Number.isFinite(new Date(to).getTime()) && to > from;
  const cohort = selectSellerOrders(orders, 'all', '', ranged ? from : undefined, ranged ? to : undefined);
  const rows = selectSellerOrders(cohort, filter, search);
  return <SellerDemoScreen title="Quản lý đơn hàng">
    <View className="gap-3 pb-3"><View className="px-4"><SearchInput accessibilityLabel="Tìm mã đơn hoặc tên khách" placeholder="Tìm mã đơn hoặc tên khách" value={search} onChangeText={setSearch} onClear={() => setSearch('')} /></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }} keyboardShouldPersistTaps="handled">
        {sellerOrderFilters.map(item => <Pressable key={item.key} accessibilityRole="button" accessibilityState={{ selected: filter === item.key }}
          onPress={() => setSelection({ source: JSON.stringify(params), filter: item.key })} className={`min-h-12 justify-center rounded-full px-4 ${filter === item.key ? 'bg-primary' : 'bg-surface-container'}`}>
          <Text className={`font-vietnam text-label-md ${filter === item.key ? 'text-on-primary' : 'text-muted'}`}>{item.label} {cohort.filter(order => matchesOrderFilter(order, item.key)).length}</Text>
        </Pressable>)}
      </ScrollView>
      {ranged ? <View className="mx-4 rounded-md bg-surface-soft px-3 py-2"><Text className="font-vietnam text-body-sm text-muted">Đơn ghi nhận doanh thu: {sellerDate(from)} – {sellerDate(to - 1)}</Text>
        <PrimaryBtn title="Bỏ lọc thời gian" variant="ghost" onPress={() => setClearedRange(`${params.from}:${params.to}`)} /></View> : null}
      <Text accessibilityLiveRegion="polite" className="px-4 font-vietnam text-body-sm text-muted">{rows.length} đơn hàng</Text>
    </View>
    <FlashList data={rows} keyExtractor={order => order.id} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: 16, paddingTop: 0 }}
      renderItem={({ item }) => <SellerOrderCard order={item} onPress={() => router.push({ pathname: '/seller-order-detail', params: { orderId: item.id } })} />}
      ListEmptyComponent={<View className="items-center gap-2 py-12"><Text className="font-vietnam text-title-md text-ink">Chưa có đơn phù hợp</Text><Text className="font-vietnam text-body-sm text-muted">Thử từ khóa hoặc trạng thái khác.</Text></View>} />
  </SellerDemoScreen>;
}
