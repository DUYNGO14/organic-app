import { IconButton, ScrollToTopButton } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { VoucherCard } from "@/features/vouchers/components/VoucherCard";
import { VoucherConditionsSheet } from "@/features/vouchers/components/VoucherConditionsSheet";
import {
  VoucherFilters
} from "@/features/vouchers/components/VoucherFilters";
import { VoucherSaleReminderCard } from "@/features/vouchers/components/VoucherSaleReminderCard";
import { useVoucherCatalog } from "@/features/vouchers/hooks/use-voucher-catalog";
import { applyDemoVoucher, saveDemoVoucher } from "@/features/vouchers/utils/voucher.actions";
import { localizeContent } from "@/localization/content";
import { getVoucherStatus } from "@/utils/promotions/voucher-status";
import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import {
  ArrowRight,
  Ticket
} from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
export function VoucherCatalogScreen() {
  const model = useVoucherCatalog();
  const { colors, listRef, rows, collectedIds, now, handleAction, reminder, toggleReminder, setSelectedVoucher, listExtraData, filter, available, changeFilter, canOpenSettings, scrollToTop, selectedVoucher } = model;
  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <StackHeader
        title={localizeContent("uiText.voucherCenterDeals", "Kho Voucher & Săn Sale")}
        onBack={() =>
          router.canGoBack() ? router.back() : router.replace("/(tabs)/home")
        }
        rightAction={
          <IconButton
            label={localizeContent("uiText.openVoucherWallet", "Mở ví voucher")}
            icon={<Ticket color={colors.primary} size={22} />}
            onPress={() => router.push("/voucher-wallet")}
          />
        }
      />
      <FlashList
        ref={listRef}
        data={rows}
        keyExtractor={(item) =>
          item.type === "section" ? `section-${item.category}` : item.voucher.id
        }
        getItemType={(item) => item.type}
        renderItem={({ item }) => {
          if(item.type === "section") {
            const Icon = item.Icon;
            return (
              <View className="flex-row items-center gap-2 px-4 pb-3 pt-5">
                <Icon color={colors.secondary} size={16} />
                <Text className="font-vietnam text-body-emphasis text-ink">
                  {localizeContent(item.title)}
                </Text>
              </View>
            );
          }
          const voucher = item.voucher;
          const collected = collectedIds.includes(voucher.id);
          const status = getVoucherStatus(voucher, now);
          return (
            <View className="px-4 pb-3">
              <VoucherCard
                voucher={voucher}
                collected={collected}
                actionLabel={collected ? localizeContent("uiText.saved", "Đã lưu") : localizeContent("uiText.saveVoucher", "Lưu mã")}
                onAction={
                  status === "active" ? () => handleAction(voucher) : undefined
                }
                onReminder={
                  status === "upcoming" && reminder.supported
                    ? toggleReminder
                    : undefined
                }
                reminderScheduled={reminder.scheduled}
                onDetails={() => setSelectedVoucher(voucher)}
                now={now}
              />
            </View>
          );
        }}
        extraData={listExtraData}
        ListHeaderComponent={
          <View>
            <View className="mx-4 mt-4 rounded-lg bg-primary-container p-4">
              <Text className="font-vietnam text-title-md text-on-primary-container">{localizeContent("Sưu tầm mã ưu đãi xanh")}</Text>
              <Text className="mt-1 font-vietnam text-body-sm text-on-primary-container/80">{localizeContent("Chọn mã yêu thích và xem điều kiện trước khi mua.")}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              className="mx-4 mt-3 min-h-12 flex-row items-center gap-2 rounded-lg border border-card-border bg-surface px-4 active:bg-surface-soft"
              onPress={() => router.push("/voucher-wallet")}
            >
              <Ticket color={colors.primary} size={20} />
              <Text className="flex-1 font-vietnam text-body-emphasis text-ink">{localizeContent("Ví voucher của tôi")}</Text>
              <View className="rounded-full bg-primary-container px-2 py-1">
                <Text className="font-vietnam text-label-sm text-on-primary-container">
                  {collectedIds.length}
                </Text>
              </View>
              <ArrowRight color={colors.primary} size={18} />
            </Pressable>
            <View className="mt-5">
              <VoucherFilters
                value={filter}
                count={available.length}
                onChange={changeFilter}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View className="mx-4 mt-5 items-center rounded-lg border border-card-border bg-surface p-6">
            <Text className="font-vietnam text-body-md text-muted">{localizeContent("Chưa có mã trong nhóm này.")}</Text>
          </View>
        }
        ListFooterComponent={
          <View className="px-4 pt-3">
            <VoucherSaleReminderCard
              scheduled={reminder.scheduled}
              busy={reminder.busy}
              supported={reminder.supported}
              canOpenSettings={canOpenSettings}
              error={reminder.error}
              onToggle={toggleReminder}
            />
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
          collected={collectedIds.includes(selectedVoucher.id)}
          now={now}
          onClose={() => setSelectedVoucher(null)}
          onAction={() =>
            collectedIds.includes(selectedVoucher.id)
              ? applyDemoVoucher(selectedVoucher)
              : saveDemoVoucher(selectedVoucher)
          }
        />
      ) : null}
    </SafeAreaView>
  );
}
