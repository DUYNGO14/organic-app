import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFormContext } from 'react-hook-form';
import { AppTextInput } from '@/components/common';
import { useWarehouseAddressSearch } from '@/features/seller/logistics/hooks/use-logistics';
import type { WarehouseForm } from '@/features/seller/logistics/schemas/logistics-form.schema';
import { reuseWarehouseAddress } from '@/features/seller/logistics/utils/warehouse-address-form';
import { logisticsError } from '@/features/seller/logistics/utils/logistics-errors';

export function WarehouseAddressReuse({ disabled }: { disabled: boolean }) {
  const form = useFormContext<WarehouseForm>();
  const [open, setOpen] = useState(false), [search, setSearch] = useState('');
  const query = useWarehouseAddressSearch(open ? search : '');
  const results = query.settled && query.eligible ? query.data?.items ?? [] : [];
  return <View>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: open, disabled }} disabled={disabled}
      onPress={() => { setOpen(!open); setSearch(''); }} className="min-h-12 justify-center">
      <Text className="font-vietnam text-label-md text-primary">{open ? 'Đóng địa chỉ đã có' : 'Dùng lại địa chỉ kho đã có'}</Text>
    </Pressable>
    {open ? <View className="gap-2 rounded-md bg-surface-container-low p-3">
      <AppTextInput accessibilityLabel="Tìm địa chỉ kho đã có" placeholder="Tìm địa chỉ, từ 3 ký tự" maxLength={200} value={search} onChangeText={setSearch} disabled={disabled} />
      {query.isFetching ? <Text className="font-vietnam text-body-sm text-muted">Đang tìm địa chỉ…</Text> : null}
      {results.map(row => <Pressable key={row.id} accessibilityRole="button" accessibilityLabel={`Dùng địa chỉ ${row.label}`} disabled={disabled}
        className="min-h-12 justify-center border-b border-border py-3" onPress={() => {
          void reuseWarehouseAddress(form, { provinceCode: row.address.provinceCode, wardCode: row.address.wardCode, addressLine: row.address.addressLine });
          setOpen(false); setSearch('');
        }}>
        <Text className="font-vietnam text-body-md text-ink">{row.label}</Text>
      </Pressable>)}
      {query.eligible && query.settled && !query.isFetching && !query.isError && query.data && !results.length ? <Text className="font-vietnam text-body-sm text-muted">Chưa có địa chỉ phù hợp. Bạn có thể nhập bên dưới.</Text> : null}
      {query.eligible && query.isError ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{logisticsError(query.error)}</Text> : null}
    </View> : null}
  </View>;
}
