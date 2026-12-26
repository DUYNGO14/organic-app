import { type ResolvedProductField, productChoices } from "@/features/seller/products/utils/product-fields";
import { normalizedLabel } from '@/features/seller/products/utils/product-draft';
export const emptyProductValue = (v: unknown) => v == null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length);
export function productFieldError(value: unknown, row: ResolvedProductField, required = true, pending = 0): string | undefined {
  if (pending > 0 && ['IMAGE', 'FILE'].includes(row.field.dataType)) {
    const values = Array.isArray(value) ? value : [], rules = row.field.validation ?? {};
    const min = typeof rules.minItems === 'number' ? rules.minItems : required && (row.required || row.group === 'REQUIRED') ? 1 : 0;
    const max = typeof rules.maxItems === 'number' ? rules.maxItems : Infinity;
    if (values.length + pending < min || values.length + pending > max || !validProductField(values, { ...row.field, validation: { ...rules, minItems: 0 } })) return `${row.field.name}: giá trị không hợp lệ.`;
    return;
  }
  if (emptyProductValue(value)) return required && (row.required || row.group === 'REQUIRED') ? `Nhập ${row.field.name}.` : undefined;
  if (!validProductField(value, row.field)) return `${row.field.name}: giá trị không hợp lệ.`;
}
function validChoice(value: unknown, field: ResolvedProductField['field']): string | undefined {
  if (typeof value === 'string' && productChoices(field).some(o => o.value === value)) return value;
  if (field.allowCustomValue && value && typeof value === 'object' && 'customLabel' in value && typeof value.customLabel === 'string') return normalizedLabel(value.customLabel) || undefined;
}
export function validProductField(value: unknown, field: ResolvedProductField['field']): boolean {
  const r = field.validation ?? {};
  const range = (n: number, min: unknown, max: unknown) => (typeof min !== 'number' || n >= min) && (typeof max !== 'number' || n <= max);
  const numeric = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && range(v, r.min, r.max) && (typeof r.precision !== 'number' || (String(v).split('.')[1]?.length ?? 0) <= r.precision);
  switch (field.dataType) {
    case 'TEXT': case 'TEXTAREA': return typeof value === 'string' && range(value.length, r.minLength, r.maxLength);
    case 'INTEGER': return numeric(value) && Number.isSafeInteger(value);
    case 'DECIMAL': return numeric(value);
    case 'BOOLEAN': return typeof value === 'boolean';
    case 'DATE': { const d = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : undefined; return !!d && !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value; }
    case 'NUMBER_WITH_UNIT': return !!value && typeof value === 'object' && 'amount' in value && 'unit' in value && numeric(value.amount) && !!field.unitConfig?.units.some(u => u.code === value.unit);
    case 'SELECT': return !!validChoice(value, field);
    case 'MULTI_SELECT': { if (!Array.isArray(value)) return false; const keys = value.map(v => validChoice(v, field)); return keys.every(Boolean) && new Set(keys).size === keys.length && range(keys.length, r.minItems, r.maxItems); }
    case 'IMAGE': case 'FILE': return Array.isArray(value) && value.every(v => typeof v === 'string' && v.length > 0) && new Set(value).size === value.length && range(value.length, r.minItems, r.maxItems);
  }
}
