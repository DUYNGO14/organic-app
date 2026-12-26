import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { AppTextInput, PrimaryBtn, SelectInput } from '@/components/common';
import { useAppColors } from '@/hooks/use-app-colors';
import { LogisticsPage } from '@/features/seller/logistics/components/LogisticsPage';
import { WarehouseCard } from '@/features/seller/logistics/components/WarehouseCard';
import { useWarehouses } from '@/features/seller/logistics/hooks/use-logistics';
import { filterWarehouses, purposeLabels } from '@/features/seller/logistics/utils/logistics-display';
import { logisticsError } from '@/features/seller/logistics/utils/logistics-errors';

export default function SellerWarehousesScreen() {
  const query = useWarehouses(), colors = useAppColors();
  const [search, setSearch] = useState(''), [purpose, setPurpose] = useState<string | null>(null), [status, setStatus] = useState<string | null>(null);
  const rows = filterWarehouses(query.data ?? [], search, purpose ?? '', status ?? '');
  const refresh = () => { void query.refetch(); };
  return <LogisticsPage title="Kho hàng" scroll={false} loading={query.isPending} error={!query.data ? query.error : undefined} onRetry={refresh}
    footer={<PrimaryBtn fullWidth title="Thêm kho" leadingIcon={<Plus size={18} color={colors.onPrimary} />} onPress={() => router.push('/seller-warehouse-edit')} />}>
    <View className="gap-3 border-b border-border bg-surface p-4">
      <AppTextInput accessibilityLabel="Tìm kho" placeholder="Tìm tên kho, địa chỉ hoặc liên hệ" value={search} onChangeText={setSearch} returnKeyType="search" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {[{ value: null, label: 'Tất cả' }, ...Object.entries(purposeLabels).map(([value, label]) => ({ value, label }))].map(item => <Pressable key={item.value ?? 'all'} accessibilityRole="button" accessibilityState={{ selected: item.value === purpose }}
          onPress={() => setPurpose(item.value)} className={`min-h-12 justify-center rounded-full px-4 ${item.value === purpose ? 'bg-primary' : 'bg-surface-container-low'}`}>
          <Text className={`font-vietnam text-label-md ${item.value === purpose ? 'text-on-primary' : 'text-muted'}`}>{item.label}</Text>
        </Pressable>)}
      </ScrollView>
      <View className="flex-row items-center gap-3">
        <Text className="flex-1 font-vietnam text-body-sm text-muted">{rows.length} / {query.data?.length ?? 0} kho</Text>
        <View className="w-44"><SelectInput accessibilityLabel="Lọc trạng thái kho" placeholder="Mọi trạng thái" value={status} onChange={setStatus} clearable options={[
          { value: 'ACTIVE', label: 'Hoạt động' }, { value: 'INACTIVE', label: 'Tạm ngừng' }, { value: 'SUSPENDED', label: 'Bị đình chỉ' },
        ]} /></View>
      </View>
    </View>
    <FlashList data={rows} keyExtractor={row => row.id} renderItem={({ item }) => <WarehouseCard warehouse={item} />}
      contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" alwaysBounceVertical
      refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />}
      ListHeaderComponent={<View className="mb-3 gap-2">
        {query.isRefetchError ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{logisticsError(query.error)} Danh sách đang giữ dữ liệu trước đó.</Text> : null}
      </View>}
      ListEmptyComponent={<View className="items-center gap-2 py-10">
        <Text className="font-vietnam text-title-md text-ink">{query.data?.length ? 'Không tìm thấy kho phù hợp' : 'Chưa có kho hàng'}</Text>
        <Text className="text-center font-vietnam text-body-md text-muted">{query.data?.length ? 'Thử thay đổi tìm kiếm hoặc bộ lọc.' : 'Thêm địa chỉ kho để thiết lập lấy hàng, trả hàng và nhận tại kho.'}</Text>
      </View>} />
  </LogisticsPage>;
}
