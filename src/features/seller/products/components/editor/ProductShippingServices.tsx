import { Pressable, Switch, Text, View } from 'react-native';
import { useFormContext, useWatch } from 'react-hook-form';
import { PrimaryBtn } from '@/components/common';
import { MultiSelectInput } from '@/components/forms';
import { useAppColors } from '@/hooks/use-app-colors';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import { useProductLogistics } from '@/features/seller/products/hooks/use-product-logistics';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { useProductFieldError } from '@/features/seller/products/hooks/use-product-field-error';
import { validateShippingOptions } from '@/features/seller/products/utils/product-logistics';

export function ProductShippingServices() {
  const { control, setValue } = useFormContext<ProductDraft>();
  const shipping = useWatch({ control, name: 'shipping' });
  const { disabled, config } = useProductEditor();
  const serviceReported = useProductFieldError('shipping.serviceIds');
  const codReported = useProductFieldError('shipping.codEnabled');
  const options = useProductLogistics(), colors = useAppColors();
  const logisticsErrors = options.isSuccess ? validateShippingOptions(shipping, options.data, config.codAvailable) : undefined;
  const serviceError = serviceReported && (logisticsErrors ? logisticsErrors.find(issue => issue.fieldPath === 'shipping.serviceIds')?.message : serviceReported);
  const codError = codReported && (logisticsErrors ? logisticsErrors.find(issue => issue.fieldPath === 'shipping.codEnabled')?.message : codReported);
  const selected = (options.data ?? []).filter(
    service => shipping.logisticsMode !== 'CUSTOM' || shipping.serviceIds?.includes(service.id),
  );
  const cod = config.codAvailable && selected.some(service => service.codSupported);
  return <>
    <View className="gap-2">
      <Text className="font-vietnam text-label-md text-ink">Cách giao hàng</Text>
      <View className="flex-row gap-3">
        {(['DEFAULT', 'CUSTOM'] as const)
          .filter(mode => mode === 'DEFAULT' || config.deliveryCustomizationAvailable)
          .map(mode => {
            const active = (shipping.logisticsMode ?? 'DEFAULT') === mode;
            return <Pressable key={mode} accessibilityRole="radio"
              accessibilityState={{ checked: active, disabled }} disabled={disabled}
              onPress={() => setValue('shipping.logisticsMode', mode, { shouldDirty: true })}
              className={`min-h-14 flex-1 flex-row items-center gap-2 rounded-md border bg-surface px-3 py-3 ${active ? 'border-primary' : 'border-border-strong'}`}>
              <View className={`h-4 w-4 items-center justify-center rounded-full border ${active ? 'border-primary bg-primary' : 'border-border-strong'}`}>
                {active ? <View className="h-1.5 w-1.5 rounded-full bg-on-primary" /> : null}
              </View>
              <Text className="font-vietnam text-body-md text-ink">{mode === 'DEFAULT' ? 'Mặc định' : 'Tùy chỉnh'}</Text>
            </Pressable>;
          })}
      </View>
    </View>
    {shipping.logisticsMode === 'CUSTOM' ? <MultiSelectInput
      label="Dịch vụ áp dụng" value={shipping.serviceIds ?? []}
      error={serviceError}
      options={(options.data ?? []).map(service => ({ value: service.id, label: service.name }))}
      disabled={disabled} searchable loading={options.isFetching}
      onChange={ids => setValue('shipping.serviceIds', ids, { shouldDirty: true })}
    /> : null}
    {options.isError ? <PrimaryBtn title="Tải lại dịch vụ vận chuyển"
      variant="secondary" onPress={() => void options.refetch()} /> : null}
    <View className="flex-row items-center justify-between rounded-md bg-surface-container p-4">
      <Text className="font-vietnam text-body-sm text-muted">Phí vận chuyển ước tính</Text>
      <Text className="font-vietnam text-label-lg text-ink">—</Text>
    </View>
    <Text className="font-vietnam text-label-md text-ink">Cài đặt bổ sung</Text>
    <View className="flex-row items-center justify-between gap-2 rounded-md border border-border bg-surface p-4">
      <Text className="flex-1 font-vietnam text-body-sm text-ink">Thanh toán khi giao hàng</Text>
      {cod || shipping.codEnabled ? <Switch
        accessibilityLabel="Thanh toán khi giao hàng" value={shipping.codEnabled === true}
        disabled={disabled || (!cod && !shipping.codEnabled)}
        trackColor={{ false: colors.border, true: colors.primary }}
        onValueChange={enabled => setValue('shipping.codEnabled', enabled, { shouldDirty: true })}
      /> : <Text className="rounded-full bg-surface-container px-3 py-1 font-vietnam text-body-sm text-muted">Chưa khả dụng</Text>}
    </View>
    {codError ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{codError}</Text> : null}
    {!cod && shipping.codEnabled ? <Text className="font-vietnam text-body-sm text-warning">
      Dịch vụ hiện tại chưa hỗ trợ COD. Tắt lựa chọn này hoặc đổi dịch vụ trước khi gửi duyệt.
    </Text> : null}
    {!options.isPending && !options.isError && !options.data?.length ? <Text className="font-vietnam text-body-sm text-muted">
      Shop chưa có dịch vụ giao hàng hợp lệ. Bạn có thể lưu nháp và cấu hình kho trước khi gửi duyệt.
    </Text> : null}
  </>;
}
