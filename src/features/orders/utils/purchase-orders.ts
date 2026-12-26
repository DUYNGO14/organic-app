import { type CustomerOrder,type OrderFilter } from "@/fixtures/orders/orders.data";
import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";

export type PurchaseFilter = OrderFilter | "cancelled";
export const purchaseFilters: { id: PurchaseFilter; label: string }[] = [
  { id: "all", label: "Tất cả" }, { id: "pending-payment", label: "Chờ thanh toán" },
  { id: "awaiting-shipment", label: "Chờ giao hàng" }, { id: "awaiting-receipt", label: "Đang giao" },
  { id: "review", label: "Đã giao" }, { id: "cancelled", label: "Đã hủy" }, { id: "return", label: "Trả hàng" },
];
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLocaleLowerCase("vi-VN").trim();

export function orderSeller(order: CustomerOrder) {
  const ids = [...new Set(order.items.map((item) => item.product.shopId).filter(Boolean))];
  const shop = ids.length === 1 ? marketplaceShops.find((entry) => entry.id === ids[0]) : undefined;
  return { shop, name: order.shopName ?? shop?.name ?? (ids.length > 1 ? `${ids.length} gian hàng` : "Gian hàng ADIGO") };
}

export function filterPurchaseOrders(orders: readonly CustomerOrder[], filter: PurchaseFilter, query: string) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return orders.filter((order) => (filter === "all" || (filter === "cancelled" ? order.isCancelled : order.status === filter))
    && terms.every((term) => normalize(`${order.id} ${orderSeller(order).name} ${order.items.map(({ product }) =>
      `${product.name} ${product.subtitle} ${marketplaceShops.find((shop) => shop.id === product.shopId)?.name ?? ""}`).join(" ")}`).includes(term)));
}
