import { Text, View } from 'react-native';
import { PrimaryBtn } from '@/components/common';
import type { ResolvedProductField } from '@/features/seller/products/utils/product-fields';
import { useProductFieldUpload } from '@/features/seller/products/hooks/use-product-field-upload';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { ProductUploadTask } from '@/features/seller/products/components/media/ProductUploadTask';
export function ProductMediaField({ row, value }: { row: ResolvedProductField; value: unknown }) {
  const ids = Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
  const model = useProductFieldUpload(row);
  const { disabled } = useProductEditor();
  return <View className="gap-2">
    {ids.map((id, i) => <PrimaryBtn key={id} title={`Xóa tệp ${i + 1}`} variant="ghost" disabled={disabled} onPress={() => model.remove(id)} />)}
    <PrimaryBtn title={`Chọn tệp (${ids.length + model.jobs.length}/${model.max})`} variant="secondary" loading={model.picking} disabled={disabled || ids.length + model.jobs.length >= model.max} onPress={() => void model.pick()} />
    {model.jobs.map(job => <ProductUploadTask key={job.key} job={job} disabled={disabled} onCancel={() => model.cancel(job.key)} onRetry={() => model.retry(job.key)} />)}
    {model.privateFile ? <Text className="font-vietnam text-body-sm text-muted">Tài liệu riêng tư phục vụ kiểm duyệt.</Text> : null}
    {model.error ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{model.error}</Text> : null}
  </View>;
}
