import { PrimaryBtn, ScrollToTopButton } from "@/components/common";
import {
  ScreenSkeleton,
  type ScreenLoadingProps,
} from "@/components/common/Skeleton/ScreenSkeleton";
import { useAppColors } from "@/hooks/use-app-colors";
import { useScrollToTopVisibility } from "@/hooks/use-scroll-to-top-visibility";
import { useAppTranslation } from "@/localization/content";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { ClipboardList, PackageSearch } from "lucide-react-native";
import { usePostHog } from "posthog-react-native";
import { useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Toast from "react-native-toast-message";
import { OrderCard } from "../../components/OrderCard";
import { OrderDetailSheet } from "../../components/OrderDetailSheet";
import { OrderReviewSheet, type OrderReview } from "../../components/OrderReviewSheet";
import {
  demoOrders,
  orderFilters,
  type CustomerOrder,
  type OrderFilter,
} from "../../api/fixtures/orders.data";

export default function OrdersScreen({
  isLoading = false,
}: ScreenLoadingProps = {}) {
  const { t, localize } = useAppTranslation();
  const colors = useAppColors();
  const posthog = usePostHog();
  const listRef = useRef<FlashListRef<CustomerOrder>>(null);
  const scrollToTop = useScrollToTopVisibility();
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [detailOrder, setDetailOrder] = useState<CustomerOrder | null>(null);
  const [reviewOrder, setReviewOrder] = useState<CustomerOrder | null>(null);
  const [reviews, setReviews] = useState<Partial<Record<string, OrderReview>>>(
    {},
  );

  const visibleOrders = useMemo(
    () =>
      demoOrders.filter((order) => {
        if (filter !== "all" && order.status !== filter) return false;
        return (
          order.status !== "review" || !reviews[order.id] || filter === "all"
        );
      }),
    [filter, reviews],
  );

  function countForFilter(nextFilter: OrderFilter) {
    if (nextFilter === "all") return demoOrders.length;
    return demoOrders.filter(
      (order) => order.status === nextFilter && !reviews[order.id],
    ).length;
  }

  function selectFilter(nextFilter: OrderFilter) {
    if (nextFilter === filter) return;
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
    scrollToTop.hide();
    setFilter(nextFilter);
  }

  function handleOrderAction(order: CustomerOrder) {
    if (order.status === "review") {
      setReviewOrder(order);
      return;
    }

    if (order.status !== "pending-payment") {
      setDetailOrder(order);
      return;
    }

    Toast.show({
      type: "success",
      text1: order.statusLabel,
      text2: order.statusDetail,
    });
  }

  function submitReview(review: OrderReview) {
    posthog?.capture("order_review_submitted", {
      order_id: review.orderId,
      rating: review.rating,
      has_comment: review.comment.length > 0,
      photo_count: review.photoUris.length,
    });
    setReviews((current) => ({ ...current, [review.orderId]: review }));
    setReviewOrder(null);
    Toast.show({
      type: "success",
      text1: t("orders.reviewSubmitted"),
      text2: t("orders.thanksForYourStarReview", { rating: review.rating }),
    });
  }

  if (isLoading) return <ScreenSkeleton variant="orders" />;

  return (
    <View className="flex-1 bg-canvas">
      <View
        className="border-b border-border bg-canvas pb-3 pt-2"
        accessibilityElementsHidden={
          reviewOrder !== null || detailOrder !== null
        }
        importantForAccessibility={
          reviewOrder || detailOrder ? "no-hide-descendants" : "auto"
        }
      >
        <View className="flex-row items-center gap-3 px-4 pb-3">
          <View className="h-11 w-11 items-center justify-center rounded-full bg-primary-container">
            <ClipboardList color={colors.onPrimaryContainer} size={22} />
          </View>
          <View className="min-w-0 flex-1">
            <Text
              accessibilityRole="header"
              className="font-vietnam text-headline-sm text-ink"
            >
              {t("orders.yourOrders")}
            </Text>
            <Text className="font-vietnam text-body-sm text-muted">
              {t("orders.trackDeliveriesAndReviewYourPurchases")}
            </Text>
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        >
          {orderFilters.map(({ id, label }) => {
            const selected = filter === id;
            const count = countForFilter(id);
            return (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                className={`min-h-12 flex-row items-center gap-2 rounded-full border px-4 ${selected ? "border-primary bg-primary" : "border-border bg-surface active:bg-surface-soft"}`}
                onPress={() => selectFilter(id)}
              >
                <Text
                  className={`font-vietnam text-label-md ${selected ? "text-on-primary" : "text-ink"}`}
                >
                  {localize(label)}
                </Text>
                <View
                  className={`min-w-5 items-center rounded-full px-1.5 py-0.5 ${selected ? "bg-on-primary/20" : "bg-surface-container"}`}
                >
                  <Text
                    className={`font-vietnam text-label-sm ${selected ? "text-on-primary" : "text-muted"}`}
                  >
                    {count}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlashList
        ref={listRef}
        className="flex-1 bg-canvas"
        contentContainerStyle={{ padding: 16, paddingBottom: 72 }}
        data={visibleOrders}
        onScroll={scrollToTop.onScroll}
        scrollEventThrottle={32}
        keyExtractor={(order) => order.id}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            review={reviews[item.id]}
            onAction={handleOrderAction}
          />
        )}
        ItemSeparatorComponent={() => <View className="h-3" />}
        ListEmptyComponent={
          <View className="items-center gap-3 px-6 py-16">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-surface-container">
              <PackageSearch color={colors.primary} size={30} />
            </View>
            <Text className="text-center font-vietnam text-title-md text-ink">
              {t("orders.noOrdersWithThisStatusYet")}
            </Text>
            <Text className="text-center font-vietnam text-body-sm text-muted">
              {t("orders.newOrdersWillAppearHereWhen")}
            </Text>
            <PrimaryBtn
              title={t("orders.viewAllOrders")}
              variant="secondary"
              onPress={() => selectFilter("all")}
            />
          </View>
        }
      />

      {scrollToTop.visible && !reviewOrder && !detailOrder ? (
        <ScrollToTopButton onPress={(animated) => listRef.current?.scrollToOffset({ offset: 0, animated })} />
      ) : null}
      {reviewOrder ? (
        <OrderReviewSheet
          order={reviewOrder}
          onClose={() => setReviewOrder(null)}
          onSubmit={submitReview}
        />
      ) : null}
      {detailOrder ? (
        <OrderDetailSheet
          order={detailOrder}
          onClose={() => setDetailOrder(null)}
        />
      ) : null}
    </View>
  );
}
