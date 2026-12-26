import {
  type VoucherFilter
} from "@/features/vouchers/components/VoucherFilters";
import { type DemoVoucher, type VoucherCategory } from "@/types/voucher";
import { getVoucherStatus } from "@/utils/promotions/voucher-status";
import {
  Leaf,
  Sparkles,
  Truck,
  type LucideIcon
} from "lucide-react-native";

export const groups: readonly {
  category: VoucherCategory;
  title: string;
  Icon: LucideIcon;
}[] = [
    { category: "shipping", title: "Mã Freeship", Icon: Truck },
    { category: "discount", title: "Voucher Giảm Giá Nông Sản", Icon: Leaf },
    { category: "exclusive", title: "Ưu đãi Độc quyền Xanh", Icon: Sparkles },
  ];

export type CatalogRow =
  | {
    type: "section";
    category: VoucherCategory;
    title: string;
    Icon: LucideIcon;
  }
  | { type: "voucher"; voucher: DemoVoucher };

export function buildCatalogRows(
  visible: DemoVoucher[],
  filter: VoucherFilter,
  now: number,
): CatalogRow[] {
  return groups.flatMap(({ category, title, Icon }) => {
    if(filter === "all" && category === "exclusive") return [];
    const vouchers = (
      filter === "all" && category === "discount"
        ? visible.filter((voucher) => voucher.category !== "shipping")
        : visible.filter((voucher) => voucher.category === category)
    ).sort(
      (left, right) =>
        Number(getVoucherStatus(left, now) === "upcoming") -
        Number(getVoucherStatus(right, now) === "upcoming"),
    );
    if(!vouchers.length) return [];
    return [
      { type: "section" as const, category, title, Icon },
      ...vouchers.map((voucher) => ({ type: "voucher" as const, voucher })),
    ];
  });
}
