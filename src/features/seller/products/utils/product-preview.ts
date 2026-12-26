import type { ProductDraft, ProductSku } from '@/features/seller/products/schemas/product-draft.schema';
import type { ResolvedProductField } from '@/features/seller/products/utils/product-fields';

export function previewSkuPrice(sku?: ProductSku) {
  if (sku?.price == null || !Number.isFinite(sku.price)) return undefined;
  return Math.max(1, Math.round(sku.price * (1 - (sku.discountPercent ?? 0) / 100)));
}

export function previewAttributeRows(draft: ProductDraft, fields: ResolvedProductField[]) {
  return draft.attributes.flatMap(item => {
    const field = fields.find(row => row.fieldId === item.fieldId)?.field;
    if (!field || item.value == null || item.value === '') return [];
    const display = (value: unknown): string => {
      if (typeof value === 'boolean') return value ? 'Có' : 'Không';
      if (typeof value === 'string') return field.options.find(option => option.id === value)?.label ?? value;
      if (typeof value === 'number') return String(value);
      if (Array.isArray(value)) return value.map(display).filter(Boolean).join(', ');
      if (typeof value === 'object' && value) {
        if ('customLabel' in value) return String(value.customLabel);
        if ('amount' in value && typeof value.amount === 'number') {
          const unit = 'unit' in value ? String(value.unit ?? '') : '';
          return `${value.amount} ${field.unitConfig?.units.find(item => item.code === unit)?.symbol ?? unit}`.trim();
        }
      }
      return '';
    };
    // Private compliance documents and media identifiers are never customer content.
    const value = ['FILE', 'IMAGE'].includes(field.dataType) ? '' : display(item.value);
    return value ? [{ id: item.fieldId, label: field.name, value }] : [];
  });
}
