import { type ProductDetailSpec } from "@/fixtures/products/product-detail.types";
import type { Product } from "@/types/product";

export function getDefaultProductDetail(product: Product): ProductDetailSpec {
  const general = product.kind === "general";
  return {
    gallery: [product.image],
    packages: general && product.skus?.length ? product.skus : [{
      label: general ? product.subtitle || "Tiêu chuẩn" : product.subtitle.match(/[\d.]+\s?(?:g|kg|quả)/i)?.[0] ?? "1 phần",
      price: product.price, oldPrice: product.oldPrice, note: general ? "" : "Đóng gói tiêu chuẩn",
    }],
    nutrition: general ? [] : [
      { value: "Tươi", title: "Thu hoạch theo mùa", note: "Sản phẩm từ nhà vườn đối tác" },
      { value: "100%", title: "Nguồn gốc rõ ràng", note: "Thông tin lô hàng minh bạch" },
    ],
    highlight: general ? product.description ?? "" : "Sản phẩm được chọn lọc từ nhà vườn đối tác, đóng gói cẩn thận để giữ chất lượng tươi ngon.",
    farmName: product.origin, location: "Việt Nam", harvestTime: general ? "" : "Hôm nay",
  };
}
