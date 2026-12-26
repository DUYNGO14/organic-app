import { Text, View } from 'react-native';
import { useFormContext, useWatch } from 'react-hook-form';
import { Input, PrimaryBtn } from '@/components/common';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import type { ResolvedProductField } from '@/features/seller/products/utils/product-fields';
import { ProductChoiceField } from '@/features/seller/products/components/fields/ProductChoiceField';
import { ProductMediaField } from '@/features/seller/products/components/fields/ProductMediaField';
import { ProductNumericInput } from '@/features/seller/products/components/fields/ProductNumericInput';
import { DateTimeInput, formatApiDate, SelectInput } from '@/components/forms';
import { parseProductDate } from '@/features/seller/products/utils/product-date';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { productFieldError } from '@/features/seller/products/utils/validate-product-field';
export function ProductDynamicField({ row, section, compact = false }: { row: ResolvedProductField; section: 'attributes' | 'compliance'; compact?: boolean }) {
  const { control, getValues, setValue } = useFormContext<ProductDraft>();
  const values = useWatch({ control, name: section }), value = values.find(v => v.fieldId === row.fieldId)?.value;
  const { disabled, issues, uploads } = useProductEditor(), field = row.field;
  const reported = issues.find(i => i.fieldPath === `${section}.${row.fieldId}`);
  const error = reported?.code === 'INVALID_VALUE' ? productFieldError(value, row, true, uploads?.pending[`${section}.${row.fieldId}`]) : reported?.message;
  const change = (v: unknown) => setValue(section, [...getValues(section).filter(item => item.fieldId !== row.fieldId), { fieldId: row.fieldId, value: v }], { shouldDirty: true });
  let content;
  if (field.dataType === 'SELECT' || field.dataType === 'MULTI_SELECT') content = <ProductChoiceField field={field} value={value} onChange={change} />;
  else if (field.dataType === 'IMAGE' || field.dataType === 'FILE') content = <ProductMediaField row={row} value={value} />;
  else if (field.dataType === 'BOOLEAN') content = <SelectInput value={typeof value === 'boolean' ? String(value) : null} onChange={key => change(key == null ? undefined : key === 'true')} options={[{ value: 'true', label: 'Có' }, { value: 'false', label: 'Không' }]} disabled={disabled} clearable accessibilityLabel={field.name} />;
  else if (field.dataType === 'DATE') content = <View className="gap-1">
    <DateTimeInput mode="date" value={parseProductDate(value)} onChange={date => change(date ? formatApiDate(date) : undefined)}
      disabled={disabled} placeholder="Chọn ngày" pickerTitle={field.name} confirmLabel="Xác nhận" cancelLabel="Hủy" pickerLocale="vi-VN" accessibilityLabel={field.name} />
    {value ? <PrimaryBtn title="Xóa ngày" variant="ghost" disabled={disabled} onPress={() => change(undefined)} /> : null}
  </View>;
  else if (field.dataType === 'NUMBER_WITH_UNIT') {
    const measured = value && typeof value === 'object' ? value as { amount?: number; unit?: string } : {};
    content = <View className="gap-2"><ProductNumericInput label="Giá trị" value={measured.amount} disabled={disabled} onChange={amount => change({ amount, unit: measured.unit ?? field.unitConfig?.defaultUnit ?? field.unitConfig?.units[0]?.code })} />
      <SelectInput label="Đơn vị" value={measured.unit ?? null} options={(field.unitConfig?.units ?? []).map(u => ({ value: u.code, label: u.name || u.symbol }))} disabled={disabled} onChange={unit => change({ ...measured, unit })} /></View>;
  } else if (field.dataType === 'INTEGER' || field.dataType === 'DECIMAL') content = <ProductNumericInput label="" placeholder={field.name} value={typeof value === 'number' ? value : undefined} disabled={disabled} onChange={change} />;
  else content = <Input value={typeof value === 'string' ? value : ''} onChangeText={change} editable={!disabled} multiline={field.dataType === 'TEXTAREA'} inputClassName={field.dataType === 'TEXTAREA' ? 'min-h-20' : undefined} textAlignVertical={field.dataType === 'TEXTAREA' ? 'top' : undefined} placeholder={field.placeholder} />;
  return <View className="min-w-0 gap-2"><Text accessibilityLabel={field.name} numberOfLines={compact ? 2 : undefined} ellipsizeMode="tail" maxFontSizeMultiplier={1.2} style={compact ? { minHeight: 44, textAlignVertical: 'bottom' } : undefined} className="font-vietnam text-label-md text-ink">{field.name}{row.required || row.group === 'REQUIRED' ? ' *' : ''}</Text>
    {content}{field.helpText ? <Text className="font-vietnam text-body-sm text-muted">{field.helpText}</Text> : null}
    {error ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{error}</Text> : null}
  </View>;
}
