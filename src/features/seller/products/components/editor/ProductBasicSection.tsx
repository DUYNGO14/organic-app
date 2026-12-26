import { useController } from 'react-hook-form';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { ProductSection } from '@/features/seller/products/components/shared/ProductSection';
import { ProductFormInput } from '@/features/seller/products/components/fields/ProductFormInput';
import { ProductDescriptionEditor } from '@/features/seller/products/components/fields/ProductDescriptionEditor';
import { ProductCategoryPicker } from '@/features/seller/products/components/category/ProductCategoryPicker';
import { ProductLookupField } from '@/features/seller/products/components/fields/ProductLookupField';
import { Text, View } from 'react-native';
import type { ReactNode } from 'react';
import { useProductFieldError } from '@/features/seller/products/hooks/use-product-field-error';
export function ProductBasicSection({ children }: { children?: ReactNode }) {
  const { config } = useProductEditor();
  return <ProductSection path="basic" title="Thông tin cơ bản" subtitle="Giới thiệu rõ ràng để khách hàng dễ nhận biết sản phẩm.">
    {children}<ProductFormInput name="name" label="Tên sản phẩm *" maxLength={config.maxNameLength} />
    <ProductCategoryPicker /><ProductLookupField type="brand" />
    <ProductDescriptionField />
    <View className="rounded-md bg-primary-container p-3"><Text className="font-vietnam text-body-sm text-on-primary-container">Tên sản phẩm nên gồm loại sản phẩm + nguồn gốc + quy cách đóng gói để khách hàng dễ tìm kiếm.</Text></View>
  </ProductSection>;
}

function ProductDescriptionField() {
  const { field, fieldState } = useController<ProductDraft, 'description'>({ name: 'description' });
  const { disabled, resetVersion } = useProductEditor();
  const error = useProductFieldError('description', fieldState.error?.message);
  return <ProductDescriptionEditor key={resetVersion} value={field.value} onChange={field.onChange} disabled={disabled} error={error} />;
}
