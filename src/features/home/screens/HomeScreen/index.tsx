import { PrimaryBtn } from "@/components/common";
import {
  ScreenSkeleton,
  type ScreenLoadingProps,
} from "@/components/common/Skeleton/ScreenSkeleton";
import { useAuthStore } from "@/features/auth";
import { addToCart, formatDeliveryAddress, useCartStore } from "@/features/cart";
import { CategorySection } from "@/features/home/components/CategorySection";
import { DealSection } from "@/features/home/components/DealProductCard";
import { NewsCarousel } from "@/features/home/components/NewsCarousel";
import { QualityPromise } from "@/components/product/QualityPromise";
import { RecommendationSection } from "@/features/home/components/RecommendedProductCard";
import { TraceabilityCard } from "@/features/home/components/TraceabilityCard";
import {
  dealEndsAt,
  dealProducts,
  homeBanners,
  homeCategories,
  recommendedProducts,
} from "@/features/home/api/fixtures/home.data";
import { ProductSearchBar } from "@/components/product/ProductSearchBar";
import { StoreLocatorSheet } from "@/features/stores";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import { ChevronRight, Store } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, ScrollView, View } from "react-native";

function HomeStoreLocator({ onClose }: { onClose: () => void }) {
  const isSignedIn = useAuthStore((state) => Boolean(state.session));
  const addresses = useCartStore((state) => state.addresses);
  return (
    <StoreLocatorSheet
      savedAddresses={isSignedIn
        ? addresses.map((address) => ({ id: address.id, label: formatDeliveryAddress(address) }))
        : []}
      onClose={onClose}
    />
  );
}

export default function HomeScreen({
  isLoading = false,
}: ScreenLoadingProps = {}) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const [search, setSearch] = useState("");
  const [showStores, setShowStores] = useState(false);

  const openProduct = (product: (typeof dealProducts)[number]) => {
    router.push({
      pathname: "/(product)/product/[productId]",
      params: { productId: product.id },
    });
  };
  const openScanner = () => {
    Keyboard.dismiss();
    router.push("/scan-qr");
  };

  function submitSearch(text: string) {
    const query = text.trim();
    if (!query) return;
    Keyboard.dismiss();
    router.push({ pathname: "/(tabs)/categories", params: { query } });
  }

  if (isLoading) return <ScreenSkeleton variant="home" />;

  return (
    <View className="flex-1 bg-canvas">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 28 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ProductSearchBar
          value={search}
          onChangeText={setSearch}
          onScanPress={openScanner}
          onSubmitSearch={submitSearch}
        />
        <View className="mx-4 mt-2">
          <PrimaryBtn
            fullWidth
            variant="secondary"
            title={t("stores.findStores")}
            leadingIcon={<Store color={colors.primary} size={19} />}
            trailingIcon={<ChevronRight color={colors.primary} size={16} />}
            onPress={() => {
              Keyboard.dismiss();
              setShowStores(true);
            }}
          />
        </View>
        <View className="mt-2">
          <NewsCarousel
            banners={homeBanners}
            onBannerPress={(banner) =>
              router.push(
                banner.id === "traceability"
                  ? "/(tabs)/farm"
                  : "/(tabs)/categories",
              )
            }
          />
        </View>
        <CategorySection
          categories={homeCategories}
          onCategoryPress={({ id }) => {
            if (id === "farms") {
              router.push("/(tabs)/farm");
              return;
            }

            router.push({
              pathname: "/(tabs)/categories",
              params: { categoryId: id },
            });
          }}
          onSeeAll={() =>
            router.push({
              pathname: "/(tabs)/categories",
              params: { resetId: String(Date.now()) },
            })
          }
        />
        <DealSection
          endsAt={dealEndsAt}
          onAddProduct={addToCart}
          onProductPress={openProduct}
          products={dealProducts}
        />
        <TraceabilityCard
          onScanPress={openScanner}
          onJournalPress={() => router.push("/(tabs)/farm")}
        />
        <RecommendationSection
          onAddProduct={addToCart}
          onProductPress={openProduct}
          onSeeMore={() => router.push("/(tabs)/categories")}
          products={recommendedProducts}
        />
        <QualityPromise />
      </ScrollView>
      {showStores ? <HomeStoreLocator onClose={() => setShowStores(false)} /> : null}
    </View>
  );
}
