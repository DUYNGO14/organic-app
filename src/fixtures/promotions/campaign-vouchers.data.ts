import { buyerVoucherRules } from "@/fixtures/promotions/buyer-vouchers.data";
import { type DemoVoucher } from "@/types/voucher";

export const campaignVouchers: DemoVoucher[] = buyerVoucherRules.filter((rule) => ["chicken-35", "dalat-10", "sold-out"].includes(rule.id)).map((rule) => {
  const chicken = rule.id === "chicken-35";
  return {
    id: rule.id, code: rule.code, category: rule.issuer === "shop" ? "exclusive" : "discount",
    label: chicken ? "GIẢM 35%" : rule.percent ? `GIẢM ${rule.percent}%` : "HẾT LƯỢT",
    title: chicken ? "Thiên Thảo giảm 35%, tối đa 150.000đ" : rule.id === "dalat-10" ? "Đà Lạt Xanh giảm 10%, tối đa 30.000đ" : "Voucher đã hết lượt nhận",
    summary: chicken ? "Khách mới của shop · Chỉ gà Thiên Thảo" : rule.id === "dalat-10" ? "Đơn shop Đà Lạt Xanh từ 50.000đ" : "Dữ liệu minh họa hết lượt",
    benefit: chicken ? "Giảm 35% tiền gà Thiên Thảo, tối đa 150.000đ." : "Xem mức giảm và phạm vi ghi trên voucher.",
    minimumOrder: rule.minimumSpend ? "Đơn shop Đà Lạt Xanh từ 50.000đ." : "Không yêu cầu giá trị đơn tối thiểu.",
    products: chicken ? "Chỉ sản phẩm gà thảo dược của shop Thiên Thảo, không áp dụng cho trứng hoặc shop khác." : "Chỉ các sản phẩm của shop phát hành.",
    paymentMethods: "Mọi phương thức thanh toán thử.",
    notes: "Voucher mẫu, mỗi tài khoản dùng một lần. Nhận mã không đồng nghĩa đã dùng; không đổi thành tiền mặt.",
    startsAt: rule.startsAt, expiresAt: rule.expiresAt,
  };
});
