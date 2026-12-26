import { type SellerOrder } from "@/types/seller-order";

export const orderMerchandise = (order: SellerOrder) => Math.max(0, order.items.reduce((total, item) => total + item.unitPrice * item.quantity, 0) - order.discount);

export const orderTotal = (order: SellerOrder) => orderMerchandise(order) + order.shippingFee;
