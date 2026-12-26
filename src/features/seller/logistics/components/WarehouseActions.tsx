import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { PauseCircle, PlayCircle, Star } from 'lucide-react-native';
import { Checkbox, ConfirmModal } from '@/components/common';
import { useAppColors } from '@/hooks/use-app-colors';
import type { Warehouse } from '@/features/seller/logistics/schemas/warehouse.schema';
import { isWarehouseAvailable } from '@/features/seller/logistics/utils/logistics-display';
import { logisticsError } from '@/features/seller/logistics/utils/logistics-errors';
import { useWarehouseMutation } from '@/features/seller/logistics/hooks/use-logistics-mutations';

type Action = 'stop' | 'restore' | 'DISPATCH' | 'RETURN';
export function WarehouseActions({ warehouse: row }: { warehouse: Warehouse }) {
  const [action, setAction] = useState<Action | null>(null);
  const mutation = useWarehouseMutation(), available = isWarehouseAvailable(row), colors = useAppColors();
  const run = async () => {
    if (!action || mutation.isPending) return;
    await mutation.mutateAsync(action === 'stop' || action === 'restore'
      ? { kind: action, id: row.id } : { kind: 'default', id: row.id, purpose: action });
  };
  return <View className="gap-3">
    {available && row.purposes.some(purpose => purpose === 'DISPATCH' || purpose === 'RETURN') ? <View className="gap-1 rounded-lg bg-surface px-4 py-3">
      <View className="mb-1 flex-row items-center gap-2"><Star size={18} color={colors.primary} /><Text className="font-vietnam text-title-md text-ink">Kho mặc định</Text></View>
      {row.purposes.includes('DISPATCH') ? <Checkbox label="Lấy hàng" description={row.isDefaultDispatch ? 'Đang dùng làm kho mặc định' : 'Chọn làm kho lấy hàng mặc định'}
        checked={!!row.isDefaultDispatch} disabled={row.isDefaultDispatch || mutation.isPending} onCheckedChange={checked => { if (checked) setAction('DISPATCH'); }} /> : null}
      {row.purposes.includes('RETURN') ? <Checkbox label="Trả hàng" description={row.isDefaultReturn ? 'Đang dùng làm kho mặc định' : 'Chọn làm kho trả hàng mặc định'}
        checked={!!row.isDefaultReturn} disabled={row.isDefaultReturn || mutation.isPending} onCheckedChange={checked => { if (checked) setAction('RETURN'); }} /> : null}
    </View> : null}
    {row.adminStatus === 'NORMAL' ? <Pressable accessibilityRole="button" disabled={mutation.isPending} className="min-h-14 flex-row items-center justify-center gap-2 rounded-lg bg-surface px-4 py-3"
      onPress={() => setAction(row.sellerStatus === 'ACTIVE' ? 'stop' : 'restore')}>
      {row.sellerStatus === 'ACTIVE' ? <PauseCircle size={18} color={colors.danger} /> : <PlayCircle size={18} color={colors.primary} />}
      <Text className={`font-vietnam text-label-md ${row.sellerStatus === 'ACTIVE' ? 'text-danger' : 'text-primary'}`}>{row.sellerStatus === 'ACTIVE' ? 'Tạm ngừng kho' : 'Khôi phục hoạt động'}</Text>
    </Pressable> : null}
    <ConfirmModal visible={action !== null} title={action === 'stop' ? 'Tạm ngừng kho?' : action === 'restore' ? 'Khôi phục kho?' : 'Đổi kho mặc định?'}
      message={action === 'stop' ? 'Kho sẽ ngừng phục vụ. Sản phẩm đang bán có thể bị tạm ngừng nếu không còn kho phù hợp.' : action === 'restore' ? 'Khôi phục kho không tự mở bán lại các sản phẩm đã tạm ngừng.' : `Đặt “${row.name}” làm kho mặc định ${action === 'DISPATCH' ? 'lấy hàng' : 'trả hàng'}.`}
      variant={action === 'stop' ? 'danger' : 'default'} confirmLabel="Xác nhận" cancelLabel="Để sau" onClose={() => { setAction(null); mutation.reset(); }} onConfirm={run}
      errorMessage={mutation.error ? logisticsError(mutation.error) : undefined} />
  </View>;
}
