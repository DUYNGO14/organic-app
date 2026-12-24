import { getFormattingLocale } from "@/localization";
import { promotionDemoEpoch } from "@/utils/demo-promotion-clock";
import { campaignVouchers } from "./campaign-vouchers.data";

export type VoucherCategory = "shipping" | "discount" | "exclusive";

export type DemoVoucher = {
  id: string;
  code: string;
  category: VoucherCategory;
  label: string;
  title: string;
  summary: string;
  benefit: string;
  minimumOrder: string;
  products: string;
  paymentMethods: string;
  notes: string;
  startsAt: number;
  expiresAt: number;
  claimedPercent?: number;
  cartType?: "shipping" | "product";
};

const day = 24 * 60 * 60 * 1000;
const now = promotionDemoEpoch;

// Dates are anchored once per installation, not renewed when the app restarts.
export const demoVouchers: readonly DemoVoucher[] = [
  ...campaignVouchers,
  {
    id: "cold-freeship",
    code: "FREESHIP",
    category: "shipping",
    label: "FREESHIP",
    title: "Miễn phí vận chuyển 25K",
    summary: "Giao tận nơi • Tối đa 25.000đ",
    benefit: "Giảm phí giao hàng tối đa 25.000đ cho đơn giao tận nơi.",
    minimumOrder: "Không yêu cầu giá trị đơn hàng tối thiểu.",
    products: "Áp dụng cho các sản phẩm đang bán trên Adigo.",
    paymentMethods: "Mọi phương thức thanh toán trong ứng dụng.",
    notes: "Mỗi đơn hàng chỉ áp dụng một mã vận chuyển. Ưu đãi không quy đổi thành tiền mặt.",
    startsAt: now - day,
    expiresAt: now + 14 * day,
    claimedPercent: 65,
    cartType: "shipping",
  },
  {
    id: "ship-10k",
    code: "SHIP10K",
    category: "shipping",
    label: "SHIP 10K",
    title: "Giảm 10K Phí Ship",
    summary: "Mọi nông sản • Giao tận nơi",
    benefit: "Giảm phí giao hàng tối đa 10.000đ cho đơn giao tận nơi.",
    minimumOrder: "Không yêu cầu giá trị đơn hàng tối thiểu.",
    products: "Áp dụng cho các sản phẩm đang bán trên Adigo.",
    paymentMethods: "Mọi phương thức thanh toán trong ứng dụng.",
    notes: "Mỗi đơn hàng chỉ áp dụng một mã vận chuyển. Ưu đãi không quy đổi thành tiền mặt.",
    startsAt: now - day,
    expiresAt: now + 4 * 60 * 60 * 1000,
    cartType: "shipping",
  },
  {
    id: "organic-welcome",
    code: "ORGANICVIET",
    category: "discount",
    label: "GIẢM 25%",
    title: "Giảm 25% tối đa 100.000đ",
    summary: "Áp dụng mọi sản phẩm Adigo",
    benefit: "Giảm 25% giá trị sản phẩm, mức giảm tối đa 100.000đ.",
    minimumOrder: "Không yêu cầu giá trị đơn hàng tối thiểu.",
    products: "Áp dụng cho các sản phẩm đang bán trên Adigo.",
    paymentMethods: "Mọi phương thức thanh toán trong ứng dụng.",
    notes: "Mỗi đơn hàng chỉ áp dụng một mã giảm giá sản phẩm. Ưu đãi không quy đổi thành tiền mặt.",
    startsAt: now - day,
    expiresAt: now + 30 * day,
    cartType: "product",
  },
  {
    id: "rau-10",
    code: "RAU10",
    category: "exclusive",
    label: "GIẢM 10%",
    title: "Giảm 10% tối đa 30.000đ",
    summary: "Ưu đãi Độc quyền Xanh mỗi ngày",
    benefit: "Giảm 10% giá trị sản phẩm, mức giảm tối đa 30.000đ.",
    minimumOrder: "Không yêu cầu giá trị đơn hàng tối thiểu.",
    products: "Áp dụng cho các sản phẩm đang bán trên Adigo.",
    paymentMethods: "Mọi phương thức thanh toán trong ứng dụng.",
    notes: "Mỗi đơn hàng chỉ áp dụng một mã giảm giá sản phẩm. Ưu đãi không quy đổi thành tiền mặt.",
    startsAt: now - day,
    expiresAt: now + 10 * day,
    cartType: "product",
  },
  {
    id: "flash-coming",
    code: "FLASH50",
    category: "discount",
    label: "GIẢM 50%",
    title: "Giảm 50% tối đa 50.000đ",
    summary: "Flash Sale nông sản sạch sắp mở",
    benefit: "Ưu đãi minh họa cho đợt săn mã sắp diễn ra.",
    minimumOrder: "Thông tin sẽ được công bố khi chương trình bắt đầu.",
    products: "Sản phẩm tham gia Flash Sale.",
    paymentMethods: "Mọi phương thức thanh toán trong ứng dụng.",
    notes: "Mã minh họa chưa thể dùng ở bước thanh toán.",
    startsAt: now + 2 * 60 * 60 * 1000,
    expiresAt: now + 3 * day,
  },
  {
    id: "harvest-past",
    code: "HARVEST",
    category: "exclusive",
    label: "ĐÃ HẾT HẠN",
    title: "Quà mùa thu hoạch",
    summary: "Giảm 20.000đ cho đơn nông sản",
    benefit: "Ưu đãi minh họa đã kết thúc.",
    minimumOrder: "Đơn hàng từ 200.000đ.",
    products: "Nông sản theo mùa.",
    paymentMethods: "Mọi phương thức thanh toán trong ứng dụng.",
    notes: "Mã đã hết hạn và không thể áp dụng.",
    startsAt: now - 15 * day,
    expiresAt: now - day,
  },
];

export function getVoucherStatus(voucher: DemoVoucher, at = Date.now()) {
  if (at < voucher.startsAt) return "upcoming" as const;
  if (at >= voucher.expiresAt) return "expired" as const;
  return "active" as const;
}

export function formatVoucherDate(timestamp: number, dateOnly = false) {
  return new Intl.DateTimeFormat(getFormattingLocale(), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: dateOnly ? undefined : "2-digit",
    minute: dateOnly ? undefined : "2-digit",
  }).format(timestamp);
}
