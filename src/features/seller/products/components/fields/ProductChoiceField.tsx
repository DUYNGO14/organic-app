import { SelectInput, MultiSelectInput } from '@/components/forms';
import { productChoices, type ResolvedProductField } from '@/features/seller/products/utils/product-fields';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
const keyOf = (value: unknown): string => typeof value === 'string' ? value : value && typeof value === 'object' && 'customLabel' in value ? `custom:${value.customLabel}` : '';
export function ProductChoiceField({ field, value, onChange }: { field: ResolvedProductField['field']; value: unknown; onChange: (v: unknown) => void }) {
  const { disabled } = useProductEditor(), multi = field.dataType === 'MULTI_SELECT';
  const values: unknown[] = multi ? Array.isArray(value) ? value : [] : value == null ? [] : [value];
  const options = productChoices(field).map(o => ({ value: o.value, label: o.label }));
  for (const v of values) if (keyOf(v) && !options.some(o => o.value === keyOf(v))) options.push({ value: keyOf(v), label: typeof v === 'string' ? v : String((v as { customLabel: string }).customLabel) });
  const decode = (key: string): unknown => values.find(v => keyOf(v) === key) ?? (key.startsWith('custom:') ? { customLabel: key.slice(7) } : key);
  const common = { options, disabled, searchable: true, clearable: true, accessibilityLabel: field.name, placeholder: `Chọn ${field.name.toLocaleLowerCase('vi')}`,
    onCreateOption: field.allowCustomValue ? (label: string) => ({ value: `custom:${label}`, label }) : undefined };
  return multi ? <MultiSelectInput {...common} value={values.map(keyOf).filter(Boolean)} onChange={keys => onChange(keys.map(decode))} />
    : <SelectInput {...common} value={keyOf(value) || null} onChange={key => onChange(key == null ? undefined : decode(key))} />;
}
