import { ProductAdditionalInfo } from "@/features/products/components/product-detail/ProductAdditionalInfo";
import { ProductDetailPromotions } from "@/features/products/components/product-detail/ProductDetailPromotions";
import { ProductFulfillmentCard } from "@/features/products/components/product-detail/ProductFulfillmentCard";
import { ProductGallery } from "@/features/products/components/product-detail/ProductGallery";
import { ProductInfoCard } from "@/features/products/components/product-detail/ProductInfoCard";
import { ProductPackageSelector } from "@/features/products/components/product-detail/ProductPackageSelector";
import { ProductReviewsCard } from "@/features/products/components/product-detail/ProductReviewsCard";
import { ProductSellerCard } from "@/features/products/components/product-detail/ProductSellerCard";
import type { ProductDetailNavigation } from "@/features/products/hooks/use-product-detail-navigation";
import { useProductDetailOffers } from "@/features/products/hooks/use-product-detail-offers";
import { type ProductDetailSpec } from "@/fixtures/products/product-detail.types";
import type { Product } from "@/types/product";
import { ScrollView, View } from "react-native";

type ProductDetailBodyProps = {
  product: Product;
  spec: ProductDetailSpec;
  navigation: ProductDetailNavigation;
  selection: { imageIndex: number; packageIndex: number; quantity: number };
  onSelectImage: (index: number) => void;
  onSelectPackage: (index: number) => void;
  onQuantityChange: (quantity: number) => void;
};

export function ProductDetailBody({ product, spec, navigation: { attachScrollView, onScroll, onScrollBeginDrag, recordSection }, selection,
  onSelectImage, onSelectPackage, onQuantityChange }: ProductDetailBodyProps) {
  const { imageIndex, packageIndex, quantity } = selection;
  const selectedPackage = spec.packages[packageIndex] ?? spec.packages[0];
  const offers = useProductDetailOffers(product, selectedPackage);
  return (
    <ScrollView ref={attachScrollView} testID="product-detail-scroll" className="flex-1"
      onScroll={onScroll} onScrollBeginDrag={onScrollBeginDrag} scrollEventThrottle={32} showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 24, gap: 8 }}>
      <View onLayout={(event) => recordSection("overview", event)}>
        <ProductGallery product={product} spec={spec} imageIndex={imageIndex} onImageSelect={onSelectImage} />
        <ProductDetailPromotions offers={offers} />
        <View className="gap-2 px-3 pt-2">
          <ProductInfoCard product={product} selectedPackage={selectedPackage}
            compareAtPrice={offers.compareAtPrice} discount={offers.discount} />
          <ProductPackageSelector spec={spec} general={product.kind === "general"} packageIndex={packageIndex}
            onPackageChange={onSelectPackage} quantity={quantity} onQuantityChange={onQuantityChange} unavailable={!offers.available} />
          <ProductFulfillmentCard product={product} spec={spec} />
        </View>
      </View>
      <View testID="product-detail-section-seller" className="px-3" onLayout={(event) => recordSection("seller", event)}>
        <ProductSellerCard product={product} />
      </View>
      <View testID="product-detail-section-reviews" className="px-3" onLayout={(event) => recordSection("reviews", event)}>
        <ProductReviewsCard product={product} />
      </View>
      <View testID="product-detail-section-details" className="px-3" onLayout={(event) => recordSection("details", event)}>
        <ProductAdditionalInfo product={product} spec={spec} />
      </View>
    </ScrollView>
  );
}
