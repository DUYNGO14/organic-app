import { Pressable, Switch, Text, View } from 'react-native';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { PrimaryBtn } from '@/components/common';
import type { ProductDraft, ProductAxis } from '@/features/seller/products/schemas/product-draft.schema';
import { reconcileSkus } from '@/features/seller/products/utils/product-draft';
import { removesSkuData } from '@/features/seller/products/utils/product-variant-draft';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { ProductSection } from '@/features/seller/products/components/shared/ProductSection';
import { ProductSkuFields } from '@/features/seller/products/components/skus/ProductSkuFields';
import { ProductSkuSummary } from '@/features/seller/products/components/skus/ProductSkuSummary';
import { ProductSkuEditorSheet } from '@/features/seller/products/components/skus/ProductSkuEditorSheet';
import { ProductVariantsSheet } from '@/features/seller/products/components/variants/ProductVariantsSheet';
import { useAppColors } from '@/hooks/use-app-colors';
import { useProductFieldError } from '@/features/seller/products/hooks/use-product-field-error';
export function ProductVariantsSection() {
  const { control, getValues, setValue } = useFormContext<ProductDraft>(), axes = useWatch({ control, name: 'variantAxes' }), skus = useWatch({ control, name: 'skus' });
  const { disabled, config, onError, requestConfirm, issues, product } = useProductEditor();
  const [sheetOpen, setSheetOpen] = useState(false), colors = useAppColors();
  const [editing, setEditing] = useState<{ id?: string; issueSignature?: string }>({});
  const skuIssues = issues.filter(issue => issue.fieldPath.startsWith('skus.'));
  const axisError = useProductFieldError('variantAxes', undefined, true);
  const skuError = useProductFieldError('skus'), salesError = useProductFieldError('sales');
  const groupError = axisError || skuError || salesError;
  const issueSignature = JSON.stringify(skuIssues);
  const errorSkuId = skus[Number(skuIssues[0]?.fieldPath.split('.')[1])]?.id;
  const editingId = errorSkuId && editing.issueSignature !== issueSignature ? errorSkuId : editing.id;
  const editingIndex = skus.findIndex(sku => sku.id === editingId);
  // Keep the chosen SKU open after live validation clears its last error.
  if (errorSkuId && editing.issueSignature !== issueSignature) setEditing({ id: errorSkuId, issueSignature });
  const update = (next: ProductAxis[]) => {
    try {
      const old = getValues('skus'), rows = reconcileSkus(next, old, config.maxSkus);
      const apply = () => { setValue('variantAxes', next, { shouldDirty: true }); setValue('skus', rows, { shouldDirty: true }); setSheetOpen(false); };
      if (removesSkuData(old, rows, product?.inventory)) requestConfirm({ title: 'Thay đổi lựa chọn bán?', message: 'Các SKU bị loại cùng giá, ảnh và thiết lập riêng sẽ không còn trong bản nháp. Tồn kho cũ không được chuyển sang SKU mới.', cancelLabel: 'Hủy', confirmLabel: 'Tiếp tục', variant: 'danger', onConfirm: apply });
      else apply();
    } catch (e) { onError(e instanceof Error ? e.message : 'Không thể cập nhật phân loại.'); }
  };
  return <ProductSection path="sales" title="Thông tin bán hàng" subtitle="Thiết lập giá bán lẻ, tồn kho và phân loại biến thể.">
    <View className="flex-row items-center gap-3 rounded-md border border-border bg-surface p-4"><View className="flex-1 gap-1"><Text className="font-vietnam text-label-lg text-ink">Phân loại sản phẩm</Text><Text className="font-vietnam text-body-sm text-muted">Thiết lập các lựa chọn và nhập giá, tồn kho riêng cho từng phân loại.</Text></View>
      <Switch accessibilityLabel="Bật phân loại sản phẩm" value={axes.length > 0} disabled={disabled || config.maxAxes < 1} thumbColor={colors.onPrimary} trackColor={{ false: colors.border, true: colors.primary }} onValueChange={enabled => enabled ? setSheetOpen(true) : update([])} />
    </View>
    {axes.length ? <View className="gap-3 rounded-md border border-border bg-surface p-3">{axes.map(axis => <Pressable key={axis.id} accessibilityRole="button" disabled={disabled} onPress={() => setSheetOpen(true)} className="gap-1"><Text className="font-vietnam text-label-md text-ink">{axis.name}</Text><Text className="font-vietnam text-body-sm text-muted">{axis.options.map(option => option.label).join(' · ')}</Text></Pressable>)}
      <PrimaryBtn title="Sửa phân loại" variant="secondary" className="rounded" labelClassName="text-label-md" disabled={disabled} onPress={() => setSheetOpen(true)} />
    </View> : null}
    <View className="gap-1"><Text className="font-vietnam text-label-lg text-ink">{axes.length ? `Thông tin từng phân loại (${skus.length} SKU)` : 'Giá và hàng có sẵn'}</Text>
      {axes.length ? <Text className="font-vietnam text-body-sm text-muted">Chạm vào phân loại để nhập giá, tồn kho và ảnh riêng.</Text> : null}</View>
    {groupError ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{groupError}</Text> : null}
    {axes.length ? skus.map((sku, index) => <ProductSkuSummary key={sku.id} sku={sku} axes={axes} index={index} onEdit={() => setEditing({ id: sku.id, issueSignature })} />) : skus.length ? <ProductSkuFields key={skus[0].id} index={0} /> : null}
    {axes.length > 0 && editingIndex >= 0 ? <ProductSkuEditorSheet key={editingId} index={editingIndex} onClose={() => setEditing({ issueSignature })} /> : null}
    {sheetOpen ? <ProductVariantsSheet axes={getValues('variantAxes')} maxAxes={config.maxAxes} maxSkus={config.maxSkus} onClose={() => setSheetOpen(false)} onConfirm={update} /> : null}
  </ProductSection>;
}
