import { useAuthStore } from "@/features/auth/public";
import { useDemoOrderStore,type DemoOrder } from "@/features/marketplace/public";
import { demoOrders,type CustomerOrder } from "@/fixtures/orders/orders.data";
import { useMemo } from "react";

function toCustomerOrder(order: DemoOrder): CustomerOrder {
  const created = new Date(order.createdAt);
  const placedAt = `${created.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })} · ${created.toLocaleDateString("vi-VN")}`;
  return {
    id: order.id, placedAt,
    status: "awaiting-shipment",
    statusLabel: order.status === "cancelled" ? "Đã hủy" : order.status === "confirmed" ? "Đã xác nhận" : "Chờ xác nhận",
    statusDetail: order.status === "cancelled" ? `Đã hủy${order.cancelReason ? ` · ${order.cancelReason}` : ""}`
      : order.status === "confirmed" ? "Nhà vườn đã xác nhận đơn và đang chuẩn bị hàng."
        : "Đơn hàng đang chờ nhà vườn xác nhận và chuẩn bị nông sản tươi.",
    canCancel: order.status === "pending", isCancelled: order.status === "cancelled", cancellationReason: order.cancelReason,
    shopName: order.shop.name,
    paymentMethod: ({
      cash: "Thanh toán khi nhận hàng (mô phỏng)",
      momo: "Ví MoMo (mô phỏng)",
      zalopay: "Ví ZaloPay (mô phỏng)",
      vnpay: "VNPay / QR (mô phỏng)",
      card: "Thẻ ngân hàng (mô phỏng)",
      "bank-transfer": "Chuyển khoản (mô phỏng)",
    } as const)[order.paymentMethod ?? "cash"],
    shippingAddress: [order.address.address, order.address.ward, order.address.district, order.address.province].filter(Boolean).join(", "),
    total: order.total, subtotal: order.subtotal, shippingFee: order.shipping,
    discount: order.discount + order.platformDiscount,
    items: order.lines.map((line) => ({ quantity: line.quantity, skuId: line.pack.id,
      product: { ...line.product, price: line.pack.price, subtitle: line.pack.label, categoryIds: [], seasonTags: [], harvestOrder: 0 },
    })),
  };
}

export function useBuyerOrders() {
  const sampleBuyer = useAuthStore((state) => state.session?.userId === "demo-repeat-buyer");
  const orders = useDemoOrderStore((state) => state.orders);
  return useMemo(() => [...orders.map(toCustomerOrder), ...(sampleBuyer ? demoOrders : [])], [orders, sampleBuyer]);
}
