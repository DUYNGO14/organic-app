import { IconButton } from "@/components/common";
import { HeaderAction } from "@/components/layout/AppHeader/HeaderAction";
import { productDetailSections, type ProductDetailNavigation } from "@/features/products/hooks/use-product-detail-navigation";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppHeader } from "@/hooks/use-app-header";
import { useAppTranslation } from "@/localization/content";
import type { PackageOption, Product } from "@/types/product";
import { formatPrice } from "@/utils/pricing/format-price";
import { ArrowLeft, Share2, ShoppingCart } from "lucide-react-native";
import { Pressable, ScrollView, Share, Text, View } from "react-native";

type ProductDetailHeaderProps = {
  product: Product;
  selectedPackage: PackageOption;
  onBack: () => void;
  navigation: ProductDetailNavigation;
};

export function ProductDetailHeader({ product, selectedPackage, onBack, navigation }: ProductDetailHeaderProps) {
  const { t, localize } = useAppTranslation();
  const colors = useAppColors();
  const header = useAppHeader();
  return (
    <View className="bg-surface">
      <View className="min-h-12 flex-row items-center border-b border-card-border px-1">
        <IconButton icon={<ArrowLeft color={colors.ink} size={20} />} label={t("common.back")} size="lg" hitSlop={0} onPress={onBack} />
        <ScrollView horizontal accessibilityRole="tablist" showsHorizontalScrollIndicator={false} className="flex-1"
          contentContainerStyle={{ alignItems: "center" }}>
          {productDetailSections.map((section) => (
            <Pressable key={section.id} accessibilityRole="tab" accessibilityState={{ selected: navigation.activeSection === section.id }}
              aria-selected={navigation.activeSection === section.id}
              testID={`product-detail-tab-${section.id}`} onPress={() => navigation.selectSection(section.id)}
              className="min-h-12 min-w-14 justify-center">
              <Text className={navigation.activeSection === section.id
                ? "px-1 py-3 text-center font-vietnam text-label-sm text-primary"
                : "px-1 py-3 text-center font-vietnam text-label-sm text-muted"}>{section.label}</Text>
              <View className={navigation.activeSection === section.id ? "mx-2 h-0.5 rounded-full bg-primary" : "mx-2 h-0.5"} />
            </Pressable>
          ))}
        </ScrollView>
        <IconButton icon={<Share2 color={colors.ink} size={18} />} label={t("products.shareProduct")} size="lg" hitSlop={0}
          onPress={() => void Share.share({ message: `${localize(product.name)} – ${formatPrice(selectedPackage.price)}` })} />
        <HeaderAction icon={ShoppingCart} label={header.quantity ? `Giỏ hàng, ${header.quantity} sản phẩm` : "Giỏ hàng"}
          count={header.quantity} onPress={header.openCart} />
      </View>
    </View>
  );
}
