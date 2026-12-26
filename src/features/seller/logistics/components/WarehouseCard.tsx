import { Pressable, Text, View } from 'react-native';
import { ChevronRight, MapPin } from 'lucide-react-native';
import { router } from 'expo-router';
import { useAppColors } from '@/hooks/use-app-colors';
import { StatusChip } from '@/components/common';
import type { Warehouse } from '@/features/seller/logistics/schemas/warehouse.schema';
import { addressLabel, isWarehouseAvailable, purposeLabels, warehouseStatus } from '@/features/seller/logistics/utils/logistics-display';

export function WarehouseCard({ warehouse: row }: { warehouse: Warehouse }) {
  const colors = useAppColors(), available = isWarehouseAvailable(row);
  return <Pressable accessibilityRole="button" accessibilityLabel={`Xem kho ${row.name}`} onPress={() => router.push({ pathname: '/seller-warehouse-detail', params: { warehouseId: row.id } })}
    className="mb-3 gap-3 rounded-lg bg-surface p-4 active:bg-surface-soft">
    <View className="flex-row items-start gap-3">
      <View className="h-12 w-12 items-center justify-center rounded-md bg-surface-container"><MapPin size={22} color={colors.primary} /></View>
      <View className="min-w-0 flex-1 gap-1">
        <Text numberOfLines={2} className="font-vietnam text-title-md text-ink">{row.name}</Text>
        <StatusChip label={warehouseStatus(row)} tone={available ? 'success' : 'danger'} />
      </View>
      <ChevronRight size={20} color={colors.muted} />
    </View>
    <Text numberOfLines={2} className="font-vietnam text-body-sm text-ink">{addressLabel(row.address)}</Text>
    <Text numberOfLines={1} className="font-vietnam text-body-sm text-muted">{row.contact.name} · {row.contact.phone}</Text>
    <Text className="border-t border-border pt-3 font-vietnam text-label-sm text-primary">{row.purposes.map(p => purposeLabels[p]).join(' · ')}</Text>
    {row.isDefaultDispatch || row.isDefaultReturn ? <View className="rounded bg-surface-container px-3 py-2">
      <Text className="font-vietnam text-label-sm text-primary">{[row.isDefaultDispatch && 'Mặc định lấy hàng', row.isDefaultReturn && 'Mặc định trả hàng'].filter(Boolean).join(' · ')}</Text>
    </View> : null}
    {!row.fulfillment?.workingHours.length ? <Text className="font-vietnam text-body-sm text-warning">Chưa cấu hình giờ hoạt động</Text> : null}
  </Pressable>;
}
