import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Checkbox, ConfirmModal, PrimaryBtn } from '@/components/common';
import type { Warehouse } from '@/features/seller/logistics/schemas/warehouse.schema';
import type { ShippingChange, ShippingConfig, ShippingTemplate } from '@/features/seller/logistics/schemas/shipping.schema';
import { useShippingChange } from '@/features/seller/logistics/hooks/use-logistics-mutations';
import { isWarehouseAvailable } from '@/features/seller/logistics/utils/logistics-display';
import { hasRemainingMethod, shippingAvailability } from '@/features/seller/logistics/utils/shipping-display';
import { logisticsError } from '@/features/seller/logistics/utils/logistics-errors';
import { ShippingMethodCard } from '@/features/seller/logistics/components/ShippingMethodCard';

export function WarehouseShippingPanel({ warehouse, config, template, refresh }: { warehouse: Warehouse; config: ShippingConfig; template?: ShippingTemplate; refresh: () => void }) {
  const mutation = useShippingChange(warehouse.id);
  const [change, setChange] = useState<ShippingChange | null>(null), [label, setLabel] = useState(''), [error, setError] = useState('');
  const available = isWarehouseAvailable(warehouse);
  const request = (value: ShippingChange, name: string) => {
    setError('');
    if (!value.enabled && !hasRemainingMethod(template, value.kind, value.kind === 'service' ? value.serviceId : undefined)) {
      setError('Cần giữ ít nhất một dịch vụ giao hàng hoặc nhận tại kho.'); return;
    }
    setLabel(name); setChange(value);
  };
  const stale = template?.services.filter(row => row.enabled && !config.services.some(service => service.id === row.serviceId)) ?? [];
  return <View className="gap-4">
    <View className="gap-2 rounded-lg bg-surface-container-low p-4">
      <Text className="font-vietnam text-title-md text-ink">{warehouse.name}</Text>
      <Text className="font-vietnam text-body-sm text-muted">Phí, thời gian dự kiến và giới hạn kiện do Adigo thiết lập. Bạn chọn phương thức áp dụng cho kho này.</Text>
      {!warehouse.fulfillment?.workingHours.length ? <Text className="font-vietnam text-body-sm text-warning">Cần cấu hình giờ hoạt động trước khi ước tính hoặc gửi sản phẩm duyệt.</Text> : null}
      {!available ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">Kho đang ngừng hoặc bị đình chỉ. Các thay đổi đã bị khóa.</Text> : null}
    </View>
    {config.services.map(service => {
      const selection = template?.services.find(row => row.serviceId === service.id), enabled = selection?.enabled === true;
      const reason = shippingAvailability(warehouse, service) ?? (selection?.available === false ? 'Lựa chọn đã lưu hiện không khả dụng.' : undefined);
      return <ShippingMethodCard key={service.id} service={service} enabled={enabled} reason={reason} disabled={mutation.isPending || !available || (!enabled && !!reason)}
        onChange={next => request({ kind: 'service', serviceId: service.id, enabled: next }, service.name)} />;
    })}
    {!config.services.length ? <Text className="font-vietnam text-body-md text-muted">Chưa có dịch vụ giao hàng khả dụng.</Text> : null}
    <View className="gap-2 rounded-lg border border-card-border bg-surface p-4">
      <Checkbox label="Nhận hàng tại kho" description="Miễn phí · Khách đến nhận khi hàng sẵn sàng" checked={template?.pickup?.enabled === true}
        disabled={!available || mutation.isPending || (!template?.pickup?.enabled && !warehouse.purposes.includes('CUSTOMER_PICKUP'))}
        onCheckedChange={enabled => request({ kind: 'pickup', enabled }, 'Nhận hàng tại kho')} />
      {!warehouse.purposes.includes('CUSTOMER_PICKUP') ? <Text className="font-vietnam text-body-sm text-muted">Thêm mục đích “Nhận tại kho” trong thông tin kho để bật phương thức này.</Text> : null}
    </View>
    {stale.map(row => <PrimaryBtn key={row.serviceId} title="Tắt dịch vụ không còn trong danh mục" variant="secondary" disabled={!available || mutation.isPending} onPress={() => request({ kind: 'service', serviceId: row.serviceId, enabled: false }, 'Dịch vụ không còn khả dụng')} />)}
    {error ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{error}</Text> : null}
    <PrimaryBtn fullWidth title="Kiểm tra phí dự kiến" disabled={!available || mutation.isPending} onPress={() => router.push({ pathname: '/seller-warehouse-estimate', params: { warehouseId: warehouse.id } })} />
    <PrimaryBtn fullWidth title="Tải lại cấu hình" variant="ghost" disabled={mutation.isPending} onPress={refresh} />
    <ConfirmModal visible={!!change} title={`${change?.enabled ? 'Bật' : 'Tắt'} phương thức?`} message={`${label}. Thay đổi có thể ảnh hưởng điều kiện bán của sản phẩm trong shop.`} confirmLabel="Xác nhận" cancelLabel="Để sau"
      onClose={() => { setChange(null); mutation.reset(); }} onConfirm={async () => { if (change) await mutation.mutateAsync(change); }} errorMessage={mutation.error ? logisticsError(mutation.error) : undefined} />
  </View>;
}
