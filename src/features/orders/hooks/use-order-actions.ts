import { useCartStore } from "@/features/cart/public";
import type { OrderReview } from "@/features/orders/components/OrderReviewSheet";
import { type CustomerOrder } from "@/fixtures/orders/orders.data";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import { router } from "expo-router";
import { useState } from "react";
import Toast from "react-native-toast-message";

export function useOrderActions() {
  const [reviewOrder, setReviewOrder] = useState<CustomerOrder | null>(null);
  const [reviews, setReviews] = useState<Partial<Record<string, OrderReview>>>({});
  function action(order: CustomerOrder) {
    if(order.status === "review" && !reviews[order.id]) setReviewOrder(order);
    else router.push({ pathname: "/orders/[orderId]", params: { orderId: order.id } }, { inTransition: true });
  }
  function openDetails(order: CustomerOrder) {
    router.push({ pathname: "/orders/[orderId]", params: { orderId: order.id } }, { inTransition: true });
  }
  function submit(review: OrderReview) {
    setReviews((current) => ({ ...current, [review.orderId]: review }));
    setReviewOrder(null);
    Toast.show({ type: "success", text1: "Đã gửi đánh giá", text2: `Cảm ơn bạn đã đánh giá ${review.rating} sao.` });
  }
  function reorder(order: CustomerOrder) {
    let added = 0;
    for(const item of order.items) {
      const product = catalogProducts.find((entry) => entry.id === item.product.id);
      const pack = product?.skus?.find((sku) => item.skuId ? sku.id === item.skuId : sku.label === item.product.subtitle)
        ?? (product?.skus?.length === 1 ? product.skus[0] : undefined);
      if(product && pack && useCartStore.getState().addProduct(product, pack, item.quantity)) added++;
    }
    Toast.show({
      type: added ? "success" : "info", text1: added ? `Đã thêm ${added}/${order.items.length} sản phẩm vào giỏ` : "Vui lòng chọn lại phân loại và số lượng",
      text2: "Giá và tồn kho được cập nhật theo sản phẩm hiện tại. Kiểm tra lại phân loại trước khi mua."
    });
    if(added) router.navigate("/(tabs)/cart");
    else if(order.items[0]) router.push({ pathname: "/product/[productId]", params: { productId: order.items[0].product.id } });
  }
  return { reviewOrder, setReviewOrder, reviews, action, openDetails, submit, reorder };
}
