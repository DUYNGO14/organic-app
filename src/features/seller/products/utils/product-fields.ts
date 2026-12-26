import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import type { SellerProductFormSchema } from '@/features/seller/products/schemas/seller-product.schema';
export type ResolvedProductField = SellerProductFormSchema['fields'][number];
export function productChoices(field: ResolvedProductField['field']) {
  const options = field.options.map(o => ({ key: o.id, label: o.label, value: o.id }));
  for (const value of field.defaultValue ?? []) if (!field.options.some(o => o.id === value || o.value === value || o.label === value)) options.push({ key: value, label: value, value });
  return options;
}
function choice(value: unknown, field: ResolvedProductField['field']): unknown {
  if (typeof value === 'string') return field.options.find(o => o.id === value || o.label === value || o.value === value)?.id ?? (field.defaultValue?.includes(value) ? value : undefined);
  if (value && typeof value === 'object' && 'customLabel' in value && typeof value.customLabel === 'string' && field.allowCustomValue) return { customLabel: value.customLabel };
}
export function remapProductFields(values: ProductDraft['attributes'], previous: SellerProductFormSchema | undefined, next: SellerProductFormSchema, section: string) {
  return next.fields.filter(row => row.field.section === section).flatMap(row => {
    const old = previous?.fields.find(f => f.fieldId === row.fieldId);
    if (old && old.field.dataType !== row.field.dataType) return [];
    let value = values.find(v => v.fieldId === row.fieldId)?.value;
    if (row.field.dataType === 'SELECT') value = choice(value, row.field);
    if (row.field.dataType === 'MULTI_SELECT') value = Array.isArray(value) ? value.map(v => choice(v, row.field)).filter(v => v !== undefined) : undefined;
    return value === undefined ? [] : [{ fieldId: row.fieldId, value }];
  });
}

export function applyProductFormSchema(draft: ProductDraft, next: SellerProductFormSchema, previous?: SellerProductFormSchema): ProductDraft {
  return { ...draft, schemaVersion: next.schemaVersion,
    brand: previous && previous.categoryId !== next.categoryId ? null : draft.brand,
    attributes: remapProductFields(draft.attributes, previous, next, 'ATTRIBUTE'),
    compliance: remapProductFields(draft.compliance, previous, next, 'COMPLIANCE') };
}
