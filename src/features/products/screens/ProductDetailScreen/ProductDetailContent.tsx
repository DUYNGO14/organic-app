import { requestSignIn } from "@/features/auth/public";
import { type CartLine } from "@/features/cart/public";
import { useDemoOrderStore } from "@/features/marketplace/public";
import { ProductDetailBody } from "@/features/products/components/product-detail/ProductDetailBody";
import { ProductDetailHeader } from "@/features/products/components/product-detail/ProductDetailHeader";
import { ProductPurchaseBar } from "@/features/products/components/product-detail/ProductPurchaseBar";
import { useProductDetailNavigation } from "@/features/products/hooks/use-product-detail-navigation";
import { getProductDetailSpec } from "@/fixtures/products/product-detail.data";
import type { Product } from "@/types/product";
import { resolveProductPack } from "@/utils/products/purchasable-product";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { View } from "react-native";

export function ProductDetailContent({ product, onBack }: { product: Product; onBack: () => void }) {
  const spec = useMemo(() => {
    const detail = getProductDetailSpec(product);
    return { ...detail, packages: detail.packages.map((pack) => resolveProductPack(product, pack).sku ?? pack) };
  }, [product]);
  const navigation = useProductDetailNavigation();
  const [imageIndex, setImageIndex] = useState(0);
  const [packageIndex, setPackageIndex] = useState(() => Math.max(0, spec.packages.findIndex((pack) => pack.stock !== 0)));
  const [quantity, setQuantity] = useState(1);
  const selectedPackage = spec.packages[packageIndex] ?? spec.packages[0];
  const resolved = resolveProductPack(product, selectedPackage);

  function selectPackage(index: number) {
    const pack = spec.packages[index];
    if(!pack || pack.stock === 0) return;
    setPackageIndex(index);
    setQuantity((current) => Math.min(current, pack.stock ?? 99));
  }
  function buyNow() {
    if(product.available === false || selectedPackage.stock === 0) return;
    const line: CartLine = {
      id: product.id, product: resolved.product,
      pack: resolved.sku ?? selectedPackage, quantity, selected: true
    };
    requestSignIn(() => {
      useDemoOrderStore.getState().startCheckout([line], false);
      router.push("/checkout");
    });
  }
  return (
    <>
      <View testID="product-detail-screen" nativeID={`product-detail-${product.id}`} className="flex-1 bg-surface-soft">
        <ProductDetailHeader product={product} selectedPackage={selectedPackage} onBack={onBack} navigation={navigation} />
        <ProductDetailBody product={product} spec={spec} navigation={navigation}
          selection={{ imageIndex, packageIndex, quantity }} onSelectImage={setImageIndex}
          onSelectPackage={selectPackage} onQuantityChange={setQuantity} />
        <ProductPurchaseBar product={product} selectedPackage={selectedPackage} quantity={quantity} onBuyNow={buyNow} />
      </View>
    </>
  );
}
