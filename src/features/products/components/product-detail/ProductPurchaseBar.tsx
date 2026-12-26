import { useTranslation } from "react-i18next";
import { PrimaryBtn } from "@/components/common";
import { addToCart } from "@/features/cart/public";
import type { PackageOption, Product } from "@/types/product";
import { useAppColors } from "@/hooks/use-app-colors";
import { MessageCircle, ShoppingCart, Store } from "lucide-react-native";
import { router } from "expo-router";
import { Alert, Pressable, Text, View, useWindowDimensions } from "react-native";
import { useProductSeller } from "@/features/products/hooks/use-product-seller";

type ProductPurchaseBarProps = {
  product: Product;
  selectedPackage: PackageOption;
  quantity: number;
  onBuyNow: () => void;
};

export function ProductPurchaseBar({ product, selectedPackage, quantity, onBuyNow }: ProductPurchaseBarProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const { shop } = useProductSeller(product);
  const { width, fontScale } = useWindowDimensions();
  const unavailable = product.available === false || selectedPackage.stock === 0;
  return (
    <View testID="product-detail-purchase-bar" className="flex-row flex-wrap items-center gap-2 border-t border-card-border bg-surface px-3 py-2">
      {shop ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Cửa hàng" className="min-h-12 w-10 items-center justify-center gap-0.5"
          onPress={() => router.push({ pathname: "/shop/[shopId]", params: { shopId: shop.id } })}>
          <Store size={19} color={colors.ink} />
          <Text className="font-vietnam text-card-meta text-muted">Shop</Text>
        </Pressable>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel={t("products.productSupport")}
        onPress={() => Alert.alert(t("products.productSupport"), t("products.theAdigoTeamWillHelpYou"))}
        className="min-h-12 w-10 items-center justify-center gap-0.5">
        <MessageCircle color={colors.ink} size={19} />
        <Text className="font-vietnam text-card-meta text-muted">Hỗ trợ</Text>
      </Pressable>
      <PrimaryBtn testID="product-detail-add-to-cart" title={t("products.addToCart")} disabled={unavailable}
        variant="secondary" className="min-w-24 flex-1" labelClassName="text-label-sm"
        style={{ paddingHorizontal: 6, gap: 4 }}
        leadingIcon={width >= 360 && fontScale <= 1.15 ? <ShoppingCart color={colors.primary} size={16} /> : undefined}
        onPress={() => addToCart(product, selectedPackage, quantity)} />
      <PrimaryBtn testID="product-detail-buy-now" title={unavailable ? "Hết hàng" : "Mua ngay"} disabled={unavailable}
        variant="primary" className="min-w-24 flex-1" labelClassName="text-label-sm"
        style={{ paddingHorizontal: 8 }} onPress={onBuyNow} />
    </View>
  );
}
