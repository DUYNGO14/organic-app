import { PrimaryBtn, ScrollToTopButton } from "@/components/common";
import {
  ScreenSkeleton,
  type ScreenLoadingProps,
} from "@/components/common/Skeleton/ScreenSkeleton";
import { QualityPromise } from "@/components/product/QualityPromise";
import { useAuthStore } from "@/features/auth";
import {
  addToCart,
  formatDeliveryAddress,
  useCartStore,
  WELCOME_VOUCHER,
} from "@/features/cart";
import {
  dealEndsAt,
  dealProducts,
  homeBanners,
  homeCategories,
  recommendedProducts,
} from "@/features/home/api/fixtures/home.data";
import { CategorySection } from "@/features/home/components/CategorySection";
import { DealSection } from "@/features/home/components/DealProductCard";
import { NewsCarousel } from "@/features/home/components/NewsCarousel";
import { RecommendationSection } from "@/features/home/components/RecommendedProductCard";
import { TraceabilityCard } from "@/features/home/components/TraceabilityCard";
import { WelcomeVoucherModal } from "@/features/home/components/WelcomeVoucherModal";
import { StoreLocatorSheet } from "@/features/stores";
import { useAppColors } from "@/hooks/use-app-colors";
import { useScrollToTopVisibility } from "@/hooks/use-scroll-to-top-visibility";
import { mmkvStorage } from "@/utils/mmkv";
import { router } from "expo-router";
import { ChevronRight, Store } from "lucide-react-native";
import { useRef, useState, type ComponentRef } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, Platform, ScrollView, View } from "react-native";

const newCustomerVoucherSeenKey = "home.thien-thao-chicken-popup.seen";

function HomeStoreLocator({ onClose }: { onClose: () => void }) {
  const isSignedIn = useAuthStore((state) => Boolean(state.session));
  const addresses = useCartStore((state) => state.addresses);
  return (
    <StoreLocatorSheet
      savedAddresses={
        isSignedIn
          ? addresses.map((address) => ({
              id: address.id,
              label: formatDeliveryAddress(address),
            }))
          : []
      }
      onClose={onClose}
    />
  );
}

export default function HomeScreen({
  isLoading = false,
}: ScreenLoadingProps = {}) {
  // const { t } = useTranslation();
  // const colors = useAppColors();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollToTop = useScrollToTopVisibility();
  const [showStores, setShowStores] = useState(false);
  const appliedVouchers = useCartStore((state) => state.appliedVouchers);
  const setAppliedVouchers = useCartStore((state) => state.setAppliedVouchers);
  const [showWelcomeVoucher, setShowWelcomeVoucher] = useState(
    () => mmkvStorage.getItem(newCustomerVoucherSeenKey) !== "true",
  );

  function dismissWelcomeVoucher() {
    mmkvStorage.setItem(newCustomerVoucherSeenKey, "true");
    setShowWelcomeVoucher(false);
  }

  function useWelcomeVoucher() {
    setAppliedVouchers({ ...appliedVouchers, product: WELCOME_VOUCHER.code });
    dismissWelcomeVoucher();
    router.push({
      pathname: "/(product)/product/[productId]",
      params: { productId: "thien-thao-chicken" },
    });
  }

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

  if (isLoading) return <ScreenSkeleton variant="home" />;

  return (
    <View className="flex-1 bg-canvas">
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={{ paddingBottom: Platform.OS === "android" ? 112 : 72 }}
        keyboardShouldPersistTaps="handled"
        onScroll={scrollToTop.onScroll}
        scrollEventThrottle={32}
        showsVerticalScrollIndicator={false}
      >
        {/* <View className="mx-4 mt-2">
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
        </View> */}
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
        {/* <FeaturedChickenCard /> */}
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
        {/* <QualityPromise /> */}
      </ScrollView>
      {scrollToTop.visible && !showStores ? (
        <ScrollToTopButton
          onPress={(animated) =>
            scrollRef.current?.scrollTo({ y: 0, animated })
          }
        />
      ) : null}
      {showStores ? (
        <HomeStoreLocator onClose={() => setShowStores(false)} />
      ) : null}
      <WelcomeVoucherModal
        visible={showWelcomeVoucher && !showStores}
        onClose={dismissWelcomeVoucher}
        onUse={useWelcomeVoucher}
      />
    </View>
  );
}
