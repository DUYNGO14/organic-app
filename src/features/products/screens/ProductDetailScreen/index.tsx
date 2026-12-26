import { PrimaryBtn } from "@/components/common";
import { ScreenSkeleton, type ScreenLoadingProps } from "@/components/feedback/Skeleton/ScreenSkeleton";
import { StackHeader } from "@/components/layout";
import { productKeys } from "@/features/products/hooks/products.queries";
import { ProductDetailContent } from "@/features/products/screens/ProductDetailScreen/ProductDetailContent";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import { useAppTranslation } from "@/localization/content";
import type { CatalogProduct } from "@/types/product";
import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function ProductDetailScreen({ isLoading = false }: ScreenLoadingProps = {}) {
  const { t } = useAppTranslation();
  const { productId } = useLocalSearchParams<{ productId: string }>();
  const queryClient = useQueryClient();
  const product = queryClient.getQueryData<CatalogProduct>(productKeys.detail(productId))
    ?? catalogProducts.find((item) => item.id === productId);

  function goBack() {
    if(router.canGoBack()) router.back();
    else router.replace("/(tabs)/categories");
  }
  if(isLoading) return (
    <View className="flex-1 bg-canvas">
      <StackHeader title={t("products.productDetails")} onBack={goBack} />
      <ScreenSkeleton variant="product" />
    </View>
  );
  if(!product) return (
    <View className="flex-1 bg-canvas">
      <StackHeader title={t("products.productDetails")} onBack={goBack} />
      <View className="flex-1 items-center justify-center px-6">
        <Text className="font-vietnam text-headline-sm text-ink">{t("products.productNotFound")}</Text>
        <PrimaryBtn className="mt-4" title={t("common.back")} onPress={goBack} />
      </View>
    </View>
  );
  return <ProductDetailContent key={product.id} product={product} onBack={goBack} />;
}
