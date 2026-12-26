import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { SelectInput } from '@/components/forms';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import { useProductLookups } from '@/features/seller/products/hooks/use-product-lookups';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
export function ProductLookupField({ type }: { type: 'brand' | 'origin' }) {
  const { control, setValue } = useFormContext<ProductDraft>(), { disabled } = useProductEditor();
  const value = useWatch({ control, name: type }), categoryId = useWatch({ control, name: 'categoryId' });
  const [search, setSearch] = useState(''), query = useProductLookups(type, categoryId, search);
  const options = (query.data ?? []).map(item => ({ value: item.id, label: item.label }));
  const selected = value ? value.id ?? `custom:${value.label}` : null;
  if (value && !options.some(o => o.value === selected)) options.push({ value: selected!, label: value.label });
  return <SelectInput label={type === 'brand' ? 'Thương hiệu' : 'Xuất xứ'} value={selected} options={options} searchable clearable disabled={disabled}
    onSearchChange={setSearch} loading={query.isFetching} emptyMessage={query.isError ? 'Chưa tải được gợi ý. Bạn có thể nhập tên mới.' : undefined}
    onCreateOption={label => ({ value: `custom:${label}`, label })} onChange={key => {
      const found = query.data?.find(item => item.id === key);
      setValue(type, key == null ? null : found ?? (key === selected ? value : { label: key.startsWith('custom:') ? key.slice(7) : options.find(o => o.value === key)?.label ?? key }), { shouldDirty: true });
    }} />;
}
