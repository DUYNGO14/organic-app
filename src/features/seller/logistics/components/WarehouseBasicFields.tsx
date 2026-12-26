import { Text, View } from 'react-native';
import { useFormContext, useWatch } from 'react-hook-form';
import { Checkbox, ControlledTextInput } from '@/components/common';
import { PackageCheck, UserRound } from 'lucide-react-native';
import { useAppColors } from '@/hooks/use-app-colors';
import type { WarehouseForm } from '@/features/seller/logistics/schemas/logistics-form.schema';
import type { WarehousePurpose } from '@/features/seller/logistics/schemas/warehouse.schema';
import { purposeLabels } from '@/features/seller/logistics/utils/logistics-display';

export function WarehouseBasicFields({ disabled }: { disabled: boolean }) {
  const { control, setValue, formState: { errors } } = useFormContext<WarehouseForm>();
  const purposes = useWatch({ control, name: 'purposes' });
  const colors = useAppColors();
  return <View className="gap-4">
    <View className="gap-3 rounded-lg bg-surface p-4">
      <View className="flex-row items-center gap-2"><PackageCheck size={18} color={colors.primary} /><Text className="font-vietnam text-title-md text-ink">Thông tin kho</Text></View>
      <ControlledTextInput control={control} name="name" label="Tên kho" required maxLength={50} placeholder="Ví dụ: Kho Đà Lạt" disabled={disabled} />
      <Text className="pt-1 font-vietnam text-label-md text-ink">Kho này dùng để *</Text>
      {(Object.keys(purposeLabels) as WarehousePurpose[]).map(purpose => <Checkbox key={purpose} label={purposeLabels[purpose]} disabled={disabled} checked={purposes.includes(purpose)}
        onCheckedChange={checked => setValue('purposes', checked ? [...purposes, purpose] : purposes.filter(value => value !== purpose), { shouldDirty: true, shouldValidate: true })} />)}
      {errors.purposes ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{errors.purposes.message}</Text> : null}
    </View>
    <View className="gap-3 rounded-lg bg-surface p-4">
      <View className="flex-row items-center gap-2"><UserRound size={18} color={colors.primary} /><Text className="font-vietnam text-title-md text-ink">Người liên hệ</Text></View>
      <ControlledTextInput control={control} name="contact.name" label="Họ và tên" required maxLength={100} disabled={disabled} />
      <ControlledTextInput control={control} name="contact.phone" label="Số điện thoại" required type="phone" maxLength={20} disabled={disabled} />
    </View>
  </View>;
}
