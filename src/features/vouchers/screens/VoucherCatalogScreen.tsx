import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { IconButton, ScrollToTopButton } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useAppColors } from "@/hooks/use-app-colors";
import { useScrollToTopVisibility } from "@/hooks/use-scroll-to-top-visibility";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { router } from "expo-router";
import {
  ArrowRight,
  Leaf,
  Sparkles,
  Ticket,
  Truck,
  type LucideIcon,
} from "lucide-react-native";
import { useMemo, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  demoVouchers,
  getVoucherStatus,
  type DemoVoucher,
  type VoucherCategory,
} from "../api/fixtures/voucher.data";
import { VoucherCard } from "../components/VoucherCard";
import { VoucherConditionsSheet } from "../components/VoucherConditionsSheet";
import {
  VoucherFilters,
  type VoucherFilter,
} from "../components/VoucherFilters";
import { VoucherSaleReminderCard } from "../components/VoucherSaleReminderCard";
import { useVoucherNow } from "../hooks/use-voucher-now";
import { useVoucherReminder } from "../hooks/use-voucher-reminder";
import { canShowReminders } from "../services/voucher-reminder.service";
import { useVoucherStore } from "../store/voucher.store";
import { applyDemoVoucher, saveDemoVoucher } from "../voucher.actions";

const groups: readonly {
  category: VoucherCategory;
  title: string;
  Icon: LucideIcon;
}[] = [
  { category: "shipping", title: "Mã Freeship", Icon: Truck },
  { category: "discount", title: "Voucher Giảm Giá Nông Sản", Icon: Leaf },
  { category: "exclusive", title: "Ưu đãi Độc quyền Xanh", Icon: Sparkles },
];

type CatalogRow =
  | {
      type: "section";
      category: VoucherCategory;
      title: string;
      Icon: LucideIcon;
    }
  | { type: "voucher"; voucher: DemoVoucher };

function buildCatalogRows(
  visible: DemoVoucher[],
  filter: VoucherFilter,
  now: number,
): CatalogRow[] {
  return groups.flatMap(({ category, title, Icon }) => {
    if (filter === "all" && category === "exclusive") return [];
    const vouchers = (
      filter === "all" && category === "discount"
        ? visible.filter((voucher) => voucher.category !== "shipping")
        : visible.filter((voucher) => voucher.category === category)
    ).sort(
      (left, right) =>
        Number(getVoucherStatus(left, now) === "upcoming") -
        Number(getVoucherStatus(right, now) === "upcoming"),
    );
    if (!vouchers.length) return [];
    return [
      { type: "section" as const, category, title, Icon },
      ...vouchers.map((voucher) => ({ type: "voucher" as const, voucher })),
    ];
  });
}

export function VoucherCatalogScreen() {
  useTranslation();
  const colors = useAppColors();
  const listRef = useRef<FlashListRef<CatalogRow>>(null);
  const scrollToTop = useScrollToTopVisibility();
  const now = useVoucherNow();
  const reminder = useVoucherReminder();
  const collectedIds = useVoucherStore((state) => state.collectedIds);
  const [filter, setFilter] = useState<VoucherFilter>("all");
  const [selectedVoucher, setSelectedVoucher] = useState<DemoVoucher | null>(
    null,
  );
  const available = useMemo(
    () =>
      demoVouchers.filter(
        (voucher) => getVoucherStatus(voucher, now) !== "expired",
      ),
    [now],
  );
  const visible = useMemo(
    () =>
      available.filter(
        (voucher) => filter === "all" || voucher.category === filter,
      ),
    [available, filter],
  );
  const rows = useMemo(
    () => buildCatalogRows(visible, filter, now),
    [visible, filter, now],
  );
  const listExtraData = useMemo(
    () => ({
      collectedIds,
      now,
      reminderScheduled: reminder.scheduled,
      reminderSupported: reminder.supported,
    }),
    [collectedIds, now, reminder.scheduled, reminder.supported],
  );
  const canOpenSettings = Boolean(
    reminder.permission &&
    !canShowReminders(reminder.permission) &&
    !reminder.permission.canAskAgain,
  );

  function handleAction(voucher: DemoVoucher) {
    if (collectedIds.includes(voucher.id)) router.push("/voucher-wallet");
    else saveDemoVoucher(voucher);
  }

  function toggleReminder() {
    void (reminder.scheduled ? reminder.cancel() : reminder.start());
  }

  function changeFilter(value: VoucherFilter) {
    setFilter(value);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
    scrollToTop.hide();
  }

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
          if (item.type === "section") {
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
              <Text className="font-vietnam text-title-md text-on-primary-container">{localizeContent("\n                Sưu tầm mã ưu đãi xanh\n              ")}</Text>
              <Text className="mt-1 font-vietnam text-body-sm text-on-primary-container/80">{localizeContent("\n                Chọn mã yêu thích và xem điều kiện trước khi mua.\n              ")}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              className="mx-4 mt-3 min-h-12 flex-row items-center gap-2 rounded-lg border border-card-border bg-surface px-4 active:bg-surface-soft"
              onPress={() => router.push("/voucher-wallet")}
            >
              <Ticket color={colors.primary} size={20} />
              <Text className="flex-1 font-vietnam text-body-emphasis text-ink">{localizeContent("\n                Ví voucher của tôi\n              ")}</Text>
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
            <Text className="font-vietnam text-body-md text-muted">{localizeContent("\n              Chưa có mã trong nhóm này.\n            ")}</Text>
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
