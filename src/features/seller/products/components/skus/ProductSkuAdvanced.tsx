import { useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { useFormContext, useWatch } from 'react-hook-form';
import { useAppColors } from '@/hooks/use-app-colors';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { ProductFormInput } from '@/features/seller/products/components/fields/ProductFormInput';
import { SelectInput } from '@/components/forms';
import { useProductFieldError } from '@/features/seller/products/hooks/use-product-field-error';
export function ProductSkuAdvanced({ index }: { index: number }) {
  const { control, setValue } = useFormContext<ProductDraft>(), sku = useWatch({ control, name: `skus.${index}` });
  const { disabled, issues } = useProductEditor(), [expanded, setExpanded] = useState(false), colors = useAppColors();
  const unitError = useProductFieldError(`skus.${index}.shippingOverride.weightUnit`);
  const open = expanded || issues.some(issue => issue.fieldPath.startsWith(`skus.${index}.shippingOverride`));
  const value = sku.shippingOverride;
  return <View className="gap-3"><Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setExpanded(!open)} className="min-h-12 justify-center rounded border border-border bg-surface-container px-3">
    <Text className="font-vietnam text-label-md text-primary">{open ? 'Ẩn cài đặt SKU bổ sung ▴' : 'Cài đặt SKU bổ sung ▾'}</Text>
  </Pressable>
    {open ? <><View className="flex-row items-center justify-between"><Text className="font-vietnam text-label-md text-ink">Bật SKU</Text><Switch accessibilityLabel="Bật SKU" value={sku.active} disabled={disabled} trackColor={{ false: colors.border, true: colors.primary }} onValueChange={active => setValue(`skus.${index}.active`, active, { shouldDirty: true })} /></View>
      <View className="gap-2">
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: !!value, disabled }} disabled={disabled}
          onPress={() => setValue(`skus.${index}.shippingOverride`, value ? undefined : { weightUnit: 'kg' }, { shouldDirty: true })}
          className={`min-h-12 justify-center rounded border px-3 py-3 ${value ? 'border-primary bg-primary-container' : 'border-border bg-surface'} ${disabled ? 'opacity-50' : ''}`}>
          <Text maxFontSizeMultiplier={1.2} className={`font-vietnam text-body-md ${value ? 'text-on-primary-container' : 'text-ink'}`}>{value ? '✓ ' : ''}Kiện hàng riêng cho SKU</Text>
        </Pressable>
        {value ? <>
          <ProductFormInput name={`skus.${index}.shippingOverride.weight`} label="Cân nặng riêng" numeric />
          <SelectInput label="Đơn vị" value={value.weightUnit ?? 'kg'} error={unitError} options={[{ value: 'g', label: 'g' }, { value: 'kg', label: 'kg' }]} disabled={disabled}
            onChange={unit => { if (unit === 'g' || unit === 'kg') setValue(`skus.${index}.shippingOverride.weightUnit`, unit, { shouldDirty: true }); }} />
          <ProductFormInput name={`skus.${index}.shippingOverride.lengthCm`} label="Dài (cm)" numeric />
          <ProductFormInput name={`skus.${index}.shippingOverride.widthCm`} label="Rộng (cm)" numeric />
          <ProductFormInput name={`skus.${index}.shippingOverride.heightCm`} label="Cao (cm)" numeric />
        </> : null}
      </View>
    </> : null}
  </View>;
}
