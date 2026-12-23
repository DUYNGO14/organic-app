import { ProductSection } from '../shared/ProductSection';
import { ProductPackageFields } from './ProductPackageFields';
import { ProductShippingServices } from './ProductShippingServices';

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
