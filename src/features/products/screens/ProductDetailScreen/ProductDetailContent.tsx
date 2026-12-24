import { requestSignIn, useAuthStore } from "@/features/auth";
import { CheckoutBottomSheet, type CartLine } from "@/features/cart";
import type { Product } from "@/types/product";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { getProductDetailSpec } from "../../api/fixtures/product-detail.data";
import { ProductDetailBody } from "../../components/product-detail/ProductDetailBody";
import { ProductDetailHeader } from "../../components/product-detail/ProductDetailHeader";
import { ProductPurchaseBar } from "../../components/product-detail/ProductPurchaseBar";
import { useProductDetailNavigation } from "../../hooks/use-product-detail-navigation";
import { resolveProductPack } from "../../utils/purchasable-product";

export function ProductDetailContent({ product, onBack }: { product: Product; onBack: () => void }) {
  const session = useAuthStore((state) => state.session);
  const spec = useMemo(() => {
    const detail = getProductDetailSpec(product);
    return { ...detail, packages: detail.packages.map((pack) => resolveProductPack(product, pack).sku ?? pack) };
  }, [product]);
  const navigation = useProductDetailNavigation();
  const [imageIndex, setImageIndex] = useState(0);
  const [packageIndex, setPackageIndex] = useState(() => Math.max(0, spec.packages.findIndex((pack) => pack.stock !== 0)));
  const [quantity, setQuantity] = useState(1);
  const [buyNowLine, setBuyNowLine] = useState<CartLine | null>(null);
  const activeCheckoutLine = session ? buyNowLine : null;
  const selectedPackage = spec.packages[packageIndex] ?? spec.packages[0];
  const resolved = resolveProductPack(product, selectedPackage);

  function selectPackage(index: number) {
    const pack = spec.packages[index];
    if (!pack || pack.stock === 0) return;
    setPackageIndex(index);
    setQuantity((current) => Math.min(current, pack.stock ?? 99));
  }
  function buyNow() {
    if (product.available === false || selectedPackage.stock === 0) return;
    const line: CartLine = { id: product.id, product: resolved.product,
      pack: resolved.sku ?? selectedPackage, quantity, selected: true };
    requestSignIn(() => setBuyNowLine(line));
  }
  return (
    <>
      <View testID="product-detail-screen" nativeID={`product-detail-${product.id}`} className="flex-1 bg-surface-soft"
        accessibilityElementsHidden={activeCheckoutLine !== null}
        importantForAccessibility={activeCheckoutLine ? "no-hide-descendants" : "auto"}>
        <ProductDetailHeader product={product} selectedPackage={selectedPackage} onBack={onBack} navigation={navigation} />
        <ProductDetailBody product={product} spec={spec} navigation={navigation}
          selection={{ imageIndex, packageIndex, quantity }} onSelectImage={setImageIndex}
          onSelectPackage={selectPackage} onQuantityChange={setQuantity} />
        <ProductPurchaseBar product={product} selectedPackage={selectedPackage} quantity={quantity} onBuyNow={buyNow} />
      </View>
      {activeCheckoutLine ? (
        <CheckoutBottomSheet lines={[activeCheckoutLine]} onClose={() => setBuyNowLine(null)}
          onQuantityChange={(_, nextQuantity) => {
            const next = Math.max(1, Math.min(nextQuantity, activeCheckoutLine.pack.stock ?? 99));
            setQuantity(next);
            setBuyNowLine((line) => line && { ...line, quantity: next });
          }} />
      ) : null}
    </>
  );
}
