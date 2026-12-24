import { useMemo } from "react";
import { useAuthStore } from "@/features/auth";
import { useDemoOrderStore, type DemoOrder } from "@/features/marketplace";
import { demoOrders, type CustomerOrder } from "../api/fixtures/orders.data";

function toCustomerOrder(order: DemoOrder): CustomerOrder {
  return {
    id: order.id, placedAt: new Date(order.createdAt).toLocaleString("vi-VN"),
    status: "awaiting-shipment", statusLabel: "Đơn thử · Chờ xác nhận", shopName: order.shop.name,
    statusDetail: `${order.shop.name} · Đơn mô phỏng, không thu tiền hoặc gửi đến người bán.`,
    paymentMethod: order.paymentMethod === "bank-transfer" ? "Chuyển khoản (mô phỏng)" : "Thanh toán khi nhận hàng (mô phỏng)",
    shippingAddress: [order.address.address, order.address.ward, order.address.district, order.address.province].filter(Boolean).join(", "),
    total: order.total,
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
