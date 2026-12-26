import type { ProductDraftInput } from '@/features/seller/products/schemas/product-draft.schema';
import type { SellerProduct, SellerProductFormSchema } from '@/features/seller/products/schemas/seller-product.schema';
import { draftFromProduct, draftPayload, newProductId } from '@/features/seller/products/utils/product-draft';
import { productError } from '@/features/seller/products/utils/product-error';
import { applyProductFormSchema } from '@/features/seller/products/utils/product-fields';
type Dependencies = {
  create: (body: ProductDraftInput) => Promise<SellerProduct>;
  save: (id: string, body: ProductDraftInput) => Promise<SellerProduct>;
  submit: (id: string, version: number, schemaVersion: string) => Promise<SellerProduct>;
  onSaved: (product: SellerProduct) => void;
};
export type ProductSaveResult = { status: 'saved' | 'unchanged' | 'submitted' | 'saved-submit-failed'; product: SellerProduct; error?: unknown };

function saveBodyKey(body: ProductDraftInput, product?: SellerProduct) {
  const inventory = new Set(product?.inventory?.map(row => row.skuId) ?? []);
  const skus = body.skus?.map(sku => inventory.has(sku.id) ? { ...sku, initialStock: undefined } : sku);
  return JSON.stringify({ ...body, skus, expectedVersion: undefined, idempotencyKey: undefined }, (_key, value) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value);
}
function initialBodyKey(initial?: SellerProduct, schema?: SellerProductFormSchema) {
  if (!initial) return;
  const draft = draftFromProduct(initial);
  const baseline = schema && schema.categoryId === draft.categoryId ? applyProductFormSchema(draft, schema) : draft;
  return saveBodyKey(draftPayload(baseline, initial.inventory), initial);
}
async function submitSavedDraft(product: SellerProduct, deps: Dependencies): Promise<ProductSaveResult> {
  try {
    if (!product.workingRevision.schemaVersion) throw new Error('Bản nháp thiếu phiên bản biểu mẫu. Vui lòng tải lại sản phẩm.');
    const submitted = await deps.submit(product.id, product.version, product.workingRevision.schemaVersion);
    deps.onSaved(submitted);
    return { status: 'submitted', product: submitted };
  } catch (error) { return { status: 'saved-submit-failed', product, error }; }
}
export function createProductSaveSession(initial?: SellerProduct, schema?: SellerProductFormSchema) {
  let saved = initial, createKey = newProductId();
  let pendingCreate: ProductDraftInput | undefined;
  let lastBody = initialBodyKey(initial, schema);
  let running: Promise<ProductSaveResult> | undefined;
  async function persist(body: ProductDraftInput, deps: Dependencies) {
    if (!saved) {
      pendingCreate ??= JSON.parse(JSON.stringify(body)) as ProductDraftInput;
      try { saved = await deps.create({ ...pendingCreate, idempotencyKey: createKey }); }
      catch (error) {
        const status = (error as { response?: { status?: number } }).response?.status;
        if ((status && status >= 400 && status < 500 && status !== 408 && status !== 409) || productError(error).code === 'SCHEMA_CHANGED') { pendingCreate = undefined; createKey = newProductId(); }
        throw error;
      }
      lastBody = saveBodyKey(pendingCreate!, saved); pendingCreate = undefined;
      deps.onSaved(saved);
    }
    if (lastBody !== saveBodyKey(body, saved)) {
      const inventory = new Set(saved.inventory?.map(row => row.skuId) ?? []);
      const skus = body.skus?.map(sku => { const copy = { ...sku }; if (inventory.has(sku.id)) delete copy.initialStock; return copy; });
      saved = await deps.save(saved.id, { ...body, skus, expectedVersion: saved.version });
      lastBody = saveBodyKey(body, saved); deps.onSaved(saved);
    }
    return saved;
  }
  async function execute(body: ProductDraftInput, submit: boolean, deps: Dependencies): Promise<ProductSaveResult> {
    if (submit && saved && body.schemaVersion && body.schemaVersion !== saved.workingRevision.schemaVersion) lastBody = undefined;
    const unchanged = !!saved && lastBody === saveBodyKey(body, saved);
    const product = await persist(body, deps);
    if (!submit) return { status: unchanged ? 'unchanged' : 'saved', product };
    const result = await submitSavedDraft(product, deps);
    saved = result.product;
    return result;
  }
  return { run(body: ProductDraftInput, submit: boolean, deps: Dependencies) {
    running ??= execute(body, submit, deps).finally(() => { running = undefined; });
    return running;
  } };
}
