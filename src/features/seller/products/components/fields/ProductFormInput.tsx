import { useController, type FieldPath } from 'react-hook-form';
import { Input } from '@/components/common';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { ProductNumericInput } from '@/features/seller/products/components/fields/ProductNumericInput';
import { Text, View } from 'react-native';
import { useContext } from 'react';
import { SheetTextInput } from '@/components/forms/Input/SheetTextInput';
import { ProductSkuInputContext } from '@/features/seller/products/contexts/product-sku-input-context';
import { useProductFieldError } from '@/features/seller/products/hooks/use-product-field-error';
export function ProductFormInput({ name, label, numeric, multiline, maxLength, suffix, placeholder }: { name: FieldPath<ProductDraft>; label: string; numeric?: boolean; multiline?: boolean; maxLength?: number; suffix?: string; placeholder?: string }) {
  const { field, fieldState } = useController<ProductDraft>({ name });
  const { disabled } = useProductEditor();
  const inSheet = useContext(ProductSkuInputContext);
  const error = useProductFieldError(name, fieldState.error?.message);
  if (numeric) return <ProductNumericInput label={label} value={field.value as number | undefined} onChange={field.onChange} disabled={disabled} error={error} suffix={suffix} formatThousands={name.endsWith('.price')} placeholder={placeholder} />;
  const text = typeof field.value === 'string' ? field.value : '';
  return <View className="gap-2">{maxLength ? <View className="flex-row items-center justify-between"><Text className="font-vietnam text-label-md text-ink">{label}</Text><Text className="font-vietnam text-body-sm text-muted">{text.length}/{maxLength}</Text></View> : null}
    <Input inputComponent={inSheet ? SheetTextInput : undefined} label={maxLength ? undefined : label} value={text} onChangeText={field.onChange} onBlur={field.onBlur} editable={!disabled} error={error} multiline={multiline} maxLength={maxLength} placeholder={placeholder} />
  </View>;
}
