import { ScrollToTopButton } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { VoucherCard } from "@/features/vouchers/components/VoucherCard";
import { VoucherConditionsSheet } from "@/features/vouchers/components/VoucherConditionsSheet";
import {
  VoucherFilters,
  type VoucherFilter,
} from "@/features/vouchers/components/VoucherFilters";
import { useVoucherNow } from "@/features/vouchers/hooks/use-voucher-now";
import { useVoucherStore } from "@/features/vouchers/store/voucher.store";
import { applyDemoVoucher } from "@/features/vouchers/utils/voucher.actions";
import { demoVouchers } from "@/fixtures/promotions/vouchers.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { useScrollToTopVisibility } from "@/hooks/use-scroll-to-top-visibility";
import { localizeContent } from "@/localization/content";
import { type DemoVoucher } from "@/types/voucher";
import { getVoucherStatus } from "@/utils/promotions/voucher-status";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { router } from "expo-router";
import { Ticket } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function VoucherWalletScreen() {
  useTranslation();
  const colors = useAppColors();
  const listRef = useRef<FlashListRef<DemoVoucher>>(null);
  const scrollToTop = useScrollToTopVisibility();
  const now = useVoucherNow();
  const collectedIds = useVoucherStore((state) => state.collectedIds);
  const usedIds = useVoucherStore((state) => state.usedIds);
  const [filter, setFilter] = useState<VoucherFilter>("all");
  const [selectedVoucher, setSelectedVoucher] = useState<DemoVoucher | null>(
    null,
  );
  const collected = demoVouchers.filter((voucher) =>
    collectedIds.includes(voucher.id),
  );
  const rows = collected.filter(
    (voucher) => filter === "all" || voucher.category === filter,
  );

  function changeFilter(value: VoucherFilter) {
    setFilter(value);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
    scrollToTop.hide();
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <StackHeader
        title={localizeContent("contentText.myVoucherWallet", "Ví Voucher của tôi")}
        onBack={() =>
          router.canGoBack() ? router.back() : router.replace("/(tabs)/profile")
        }
      />
      <FlashList
        ref={listRef}
        data={rows}
        keyExtractor={(voucher) => voucher.id}
        renderItem={({ item: voucher }) => (
          <View className="px-4 pb-3">
            {usedIds.includes(voucher.id) && <Text className="mb-1 font-vietnam text-body-sm text-muted">Đã sử dụng trong đơn thử</Text>}
            <VoucherCard
              voucher={voucher}
              collected
              actionLabel={localizeContent("uiText.useNow", "Dùng ngay")}
              onAction={
                getVoucherStatus(voucher, now) === "active" && !usedIds.includes(voucher.id)
                  ? () => applyDemoVoucher(voucher)
                  : undefined
              }
              onDetails={() => setSelectedVoucher(voucher)}
              now={now}
            />
          </View>
        )}
        extraData={now}
        ListHeaderComponent={
          <View>
            <View className="mx-4 mt-4 flex-row items-center gap-3 rounded-lg border border-card-border bg-surface p-4">
              <View className="h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-container">
                <Ticket color={colors.onPrimaryContainer} size={25} />
              </View>
              <View className="min-w-0 flex-1">
                <Text className="font-vietnam text-body-emphasis text-ink">{localizeContent("Mã ưu đãi đã lưu")}</Text>
                <Text className="font-vietnam text-body-sm text-muted">{localizeContent("Sưu tầm và dùng cho đơn hàng tiếp theo.")}</Text>
              </View>
              <Text className="font-vietnam text-headline-sm tabular-nums text-primary">
                {collected.length}
              </Text>
            </View>
            <View className="my-4">
              <VoucherFilters value={filter} onChange={changeFilter} />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View className="mx-4 mt-4 items-center gap-2 rounded-lg border border-card-border bg-surface p-7">
            <Ticket color={colors.muted} size={32} />
            <Text className="text-center font-vietnam text-body-emphasis text-ink">{localizeContent("Chưa có voucher nào ở mục này")}</Text>
            <Text className="text-center font-vietnam text-body-sm text-muted">{localizeContent("Hãy thử nhóm khác hoặc sưu tầm thêm ưu đãi mới.")}</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 32 }}
        maintainVisibleContentPosition={{ disabled: true }}
        onScroll={scrollToTop.onScroll}
        scrollEventThrottle={32}
        showsVerticalScrollIndicator={false}
      />
      {scrollToTop.visible && !selectedVoucher ? (
        <ScrollToTopButton
          onPress={(animated) =>
            listRef.current?.scrollToOffset({ offset: 0, animated })
          }
        />
      ) : null}
      {selectedVoucher ? (
        <VoucherConditionsSheet
          voucher={selectedVoucher}
          collected
          now={now}
          onClose={() => setSelectedVoucher(null)}
          onAction={() => applyDemoVoucher(selectedVoucher)}
        />
      ) : null}
    </SafeAreaView>
  );
}
