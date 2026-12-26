import { Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { CalendarClock, ChevronRight, MapPin, Pencil, Phone, RefreshCw, Truck, UserRound } from 'lucide-react-native';
import { IconButton, PrimaryBtn, StatusChip } from '@/components/common';
import { useAppColors } from '@/hooks/use-app-colors';
import { LogisticsPage } from '@/features/seller/logistics/components/LogisticsPage';
import { WarehouseActions } from '@/features/seller/logistics/components/WarehouseActions';
import { useWarehouse } from '@/features/seller/logistics/hooks/use-logistics';
import { addressLabel, isWarehouseAvailable, purposeLabels, warehouseStatus } from '@/features/seller/logistics/utils/logistics-display';
import { summarizeWorkingHours } from '@/features/seller/logistics/utils/warehouse-schedule';
import { logisticsErrorCode } from '@/features/seller/logistics/utils/logistics-errors';

export default function SellerWarehouseDetailScreen() {
  const params = useLocalSearchParams<{ warehouseId: string }>(), colors = useAppColors();
  const id = Array.isArray(params.warehouseId) ? params.warehouseId[0] : params.warehouseId;
  const query = useWarehouse(id), row = query.data;
  if (!row || logisticsErrorCode(query.error) === 'WAREHOUSE_NOT_FOUND') return <LogisticsPage title="Chi tiết kho" loading={query.isPending} error={query.error ?? (!id ? new Error('Không tìm thấy kho.') : undefined)} onRetry={() => void query.refetch()} />;
  const available = isWarehouseAvailable(row), hours = row.fulfillment?.workingHours ?? [];
  return <LogisticsPage title="Chi tiết kho"
    rightAction={<IconButton label="Làm mới kho" icon={<RefreshCw size={19} color={colors.primary} />} disabled={query.isFetching} onPress={() => void query.refetch()} />}
    footer={<PrimaryBtn fullWidth title="Chỉnh sửa kho" leadingIcon={<Pencil size={18} color={colors.onPrimary} />} onPress={() => router.push({ pathname: '/seller-warehouse-edit', params: { warehouseId: row.id } })} />}>
    <View className="gap-4 rounded-lg bg-surface p-4">
      <View className="flex-row items-start gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-md bg-surface-container"><MapPin size={24} color={colors.primary} /></View>
        <View className="min-w-0 flex-1 gap-2">
          <Text className="font-vietnam text-title-md text-ink">{row.name}</Text>
          <StatusChip label={warehouseStatus(row)} tone={available ? 'success' : 'danger'} />
        </View>
      </View>
      <Text className="font-vietnam text-body-md text-ink">{addressLabel(row.address)}</Text>
      <View className="gap-2 border-t border-border pt-3">
        <View className="flex-row items-center gap-2"><UserRound size={16} color={colors.muted} /><Text className="flex-1 font-vietnam text-body-sm text-muted">{row.contact.name}</Text></View>
        <View className="flex-row items-center gap-2"><Phone size={16} color={colors.muted} /><Text className="font-vietnam text-body-sm text-muted">{row.contact.phone}</Text></View>
      </View>
      <View className="flex-row flex-wrap gap-2">{row.purposes.map(purpose => <StatusChip key={purpose} label={purposeLabels[purpose]} tone="neutral" />)}</View>
      {row.adminStatus === 'SUSPENDED' ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{row.suspensionReason ?? 'Kho bị đình chỉ. Vui lòng liên hệ hỗ trợ để được kiểm tra.'}</Text> : null}
    </View>
    <View className="overflow-hidden rounded-lg bg-surface">
      <Pressable accessibilityRole="button" className="min-h-16 flex-row items-center gap-2 px-4 py-3" onPress={() => router.push({ pathname: '/seller-warehouse-schedule', params: { warehouseId: row.id } })}>
        <CalendarClock size={19} color={colors.primary} /><Text className="flex-1 font-vietnam text-title-md text-ink">Giờ hoạt động</Text>
        <Text className="font-vietnam text-label-sm text-primary">Chỉnh lịch</Text><ChevronRight size={18} color={colors.primary} />
      </Pressable>
      <View className="gap-3 px-4 pb-4">
        {hours.length ? summarizeWorkingHours(hours).map(group => <View key={group.label} className="flex-row items-start gap-3">
          <Text className="flex-1 font-vietnam text-body-sm text-ink">{group.label}</Text>
          <Text className={`flex-1 text-right font-vietnam text-body-sm ${group.hours === 'Nghỉ' ? 'text-muted' : 'text-primary'}`}>{group.hours}</Text>
        </View>) : <Text className="font-vietnam text-body-sm text-warning">Chưa có lịch. Chọn “Chỉnh lịch” để thiết lập nhanh.</Text>}
        <Text className="border-t border-border pt-3 font-vietnam text-label-sm text-muted">Chuẩn bị: {row.fulfillment?.preparationMinutes ?? 0} phút · Giờ Việt Nam</Text>
      </View>
    </View>
    <Pressable accessibilityRole="button" disabled={!available} onPress={() => router.push({ pathname: '/seller-warehouse-shipping', params: { warehouseId: row.id } })}
      className={`min-h-20 flex-row items-center gap-3 rounded-lg bg-surface p-4 ${!available ? 'opacity-60' : ''}`}>
      <Truck size={21} color={colors.primary} />
      <View className="min-w-0 flex-1 gap-1"><Text className="font-vietnam text-title-md text-ink">Vận chuyển</Text><Text className="font-vietnam text-body-sm text-muted">{available ? 'Dịch vụ giao hàng & phí dự kiến' : 'Khôi phục kho để cấu hình'}</Text></View>
      <ChevronRight size={20} color={colors.muted} />
    </Pressable>
    {query.isRefetchError ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">Chưa thể làm mới. Đang hiển thị thông tin đã tải trước đó.</Text> : null}
    <WarehouseActions warehouse={row} />
  </LogisticsPage>;
}
