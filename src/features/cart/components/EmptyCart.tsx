import { CommerceEmptyState } from "@/components/feedback/CommerceEmptyState";
import { EmptyCartSuggestion } from "@/features/cart/components/EmptyCartSuggestion";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { toProductCardModel } from "@/utils/products/product-card-model";
import { router } from "expo-router";
import { Star } from "lucide-react-native";
import { Platform, ScrollView, Text, View } from "react-native";

export function openCatalog() {
  router.navigate("/(tabs)/categories");
}

export function EmptyCart() {
  const colors = useAppColors();
  const suggestions = ["tomatoes", "kale"].flatMap((id) => {
    const product = catalogProducts.find((item) => item.id === id);
    return product && toProductCardModel(product).available ? [product] : [];
  });
  return <ScrollView testID="cart-empty" showsVerticalScrollIndicator={false}
    contentContainerStyle={{ flexGrow: 1, paddingBottom: Platform.OS === "android" ? 112 : 24 }}>
    <CommerceEmptyState kind="cart" title="Giỏ hàng của bạn đang trống"
      description={"Hiện chưa có sản phẩm nào trong giỏ hàng.\nKhám phá những lựa chọn tươi mới cho hôm nay!"}
      actionLabel="Mua sắm ngay" onAction={openCatalog} />
    {suggestions.length ? <View className="gap-3 pt-3">
      <View className="flex-row items-center gap-2 px-3"><Star size={15} color={colors.primary} />
        <Text className="font-vietnam text-label-sm text-ink">Gợi ý cho bạn</Text></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
        {suggestions.map((product) => <EmptyCartSuggestion key={product.id} product={product} />)}
      </ScrollView>
    </View> : null}
  </ScrollView>;
}
