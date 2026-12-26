import {
  type VoucherFilter
} from "@/features/vouchers/components/VoucherFilters";
import { useVoucherNow } from "@/features/vouchers/hooks/use-voucher-now";
import { useVoucherReminder } from "@/features/vouchers/hooks/use-voucher-reminder";
import { canShowReminders } from "@/features/vouchers/services/voucher-reminder.service";
import { useVoucherStore } from "@/features/vouchers/store/voucher.store";
import { CatalogRow, buildCatalogRows } from "@/features/vouchers/utils/voucher-catalog";
import { saveDemoVoucher } from "@/features/vouchers/utils/voucher.actions";
import { demoVouchers } from "@/fixtures/promotions/vouchers.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { useScrollToTopVisibility } from "@/hooks/use-scroll-to-top-visibility";
import { type DemoVoucher } from "@/types/voucher";
import { getVoucherStatus } from "@/utils/promotions/voucher-status";
import { type FlashListRef } from "@shopify/flash-list";
import { router } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
export function useVoucherCatalog() {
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
    if(collectedIds.includes(voucher.id)) router.push("/voucher-wallet");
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
  return { colors, listRef, scrollToTop, now, reminder, collectedIds, filter, setFilter, selectedVoucher, setSelectedVoucher, available, visible, rows, listExtraData, canOpenSettings, handleAction, toggleReminder, changeFilter };
}
