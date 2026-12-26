import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MapPin, RefreshCw } from 'lucide-react-native';
import { useFormContext, useWatch } from 'react-hook-form';
import { ControlledTextInput, IconButton, SelectInput } from '@/components/common';
import { useAppColors } from '@/hooks/use-app-colors';
import type { WarehouseForm } from '@/features/seller/logistics/schemas/logistics-form.schema';
import type { AddressCatalog } from '@/features/seller/logistics/schemas/warehouse.schema';
import { useWarehouseAddresses } from '@/features/seller/logistics/hooks/use-logistics';
import { addressIsCurrent } from '@/features/seller/logistics/utils/logistics-payload';
import { logisticsError } from '@/features/seller/logistics/utils/logistics-errors';
import { selectWarehouseProvince, selectWarehouseWard } from '@/features/seller/logistics/utils/warehouse-address-form';
import { WarehouseAddressReuse } from '@/features/seller/logistics/components/WarehouseAddressReuse';

export function WarehouseAddressFields({ catalog, disabled }: { catalog: AddressCatalog; disabled: boolean }) {
  const form = useFormContext<WarehouseForm>(), colors = useAppColors(), addresses = useWarehouseAddresses();
  const { errors } = form.formState;
  const address = useWatch({ control: form.control, name: 'address' });
  const [sourceVisible, setSourceVisible] = useState(false);
  return <View className="gap-3 rounded-lg bg-surface p-4">
    <View className="flex-row items-center gap-2">
      <MapPin size={18} color={colors.primary} />
      <Text className="flex-1 font-vietnam text-title-md text-ink">Địa chỉ kho</Text>
      <Text className="rounded-full bg-surface-container-low px-3 py-1 font-vietnam text-label-sm text-muted">Việt Nam</Text>
    </View>
    <SelectInput label="Tỉnh/thành phố" placeholder="Chọn tỉnh/thành phố" required searchable disabled={disabled} value={address.provinceCode || null}
      options={catalog.units.filter(row => row.level === 'PROVINCE').map(row => ({ value: row.code, label: row.name }))}
      error={errors.address?.provinceCode?.message} onChange={value => selectWarehouseProvince(form, value)} />
    <SelectInput label="Xã/phường" placeholder={address.provinceCode ? 'Chọn xã/phường' : 'Chọn tỉnh/thành phố trước'} required searchable disabled={disabled || !address.provinceCode}
      value={address.wardCode || null} error={errors.address?.wardCode?.message}
      options={catalog.units.filter(row => row.level === 'WARD' && row.parentCode === address.provinceCode).map(row => ({ value: row.code, label: row.name }))}
      onChange={value => void selectWarehouseWard(form, value)} />
    <ControlledTextInput control={form.control} name="address.addressLine" label="Địa chỉ chi tiết" required multiline numberOfLines={2} maxLength={200} disabled={disabled} placeholder="Số nhà, tên đường, thôn/xóm…" />
    <WarehouseAddressReuse disabled={disabled} />
    {address.provinceCode && address.wardCode && !addressIsCurrent(address, catalog) ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">Địa chỉ không thuộc danh mục hiện hành. Vui lòng chọn lại tỉnh/xã.</Text> : null}
    {!catalog.units.length || addresses.isRefetchError ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{addresses.error ? logisticsError(addresses.error) : 'Danh mục địa chỉ chưa có dữ liệu. Hãy thử tải lại.'}</Text> : null}
    <View className="flex-row items-center border-t border-border pt-1">
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: sourceVisible }} onPress={() => setSourceVisible(!sourceVisible)} className="min-h-12 flex-1 justify-center">
        <Text className="font-vietnam text-label-sm text-muted">Dữ liệu địa chỉ · {catalog.license || 'Adigo'} ⓘ</Text>
      </Pressable>
      <IconButton label="Tải lại danh mục địa chỉ" disabled={disabled || addresses.isFetching} icon={<RefreshCw size={17} color={colors.muted} />} onPress={() => void addresses.refetch()} className="min-h-12 min-w-12" />
    </View>
    {sourceVisible ? <Text className="font-vietnam text-body-sm text-muted">Nguồn: {catalog.source || 'Danh mục Adigo'}{catalog.license ? ` · ${catalog.license}` : ''}</Text> : null}
  </View>;
}
