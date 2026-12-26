import { ProductSection } from '@/features/seller/products/components/shared/ProductSection';
import { ProductPackageFields } from '@/features/seller/products/components/editor/ProductPackageFields';
import { ProductShippingServices } from '@/features/seller/products/components/editor/ProductShippingServices';

export function ProductShippingSection() {
  return (
    <ProductSection
      path="shipping"
      title="Vận chuyển"
      subtitle="Trọng lượng, kích thước và dịch vụ giao hàng cho sản phẩm."
    >
      <ProductPackageFields />
      <ProductShippingServices />
    </ProductSection>
  );
}
