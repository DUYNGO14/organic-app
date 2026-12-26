import { homeContentSchema, homeFeedSchema, type HomeFeedPage } from "@/features/home/schemas/home.schema";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import { marketplaceCategories } from "@/fixtures/products/categories.data";
import { demoFlashSale } from "@/fixtures/promotions/marketplace-promotions.data";
import { toProductCardModel } from "@/utils/products/product-card-model";

/** Demo adapter. Replace these loaders with API calls returning the same schemas. */
export async function getHomeContent() {
  return homeContentSchema.parse({
    categories: marketplaceCategories.map(({ id, label }) => ({ id, label })),
    banners: [
      { id: "discover", eyebrow: "ADIGO MARKETPLACE", title: "Mùa ưu đãi xanh", subtitle: "Khám phá từ nhiều gian hàng", destination: "products", actionLabel: "Mua ngay", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=640&q=80" },
      { id: "vouchers", eyebrow: "ƯU ĐÃI ADIGO", title: "Mã tốt, mua vui", subtitle: "Ưu đãi ADIGO và nhà bán", destination: "vouchers", actionLabel: "Nhận ưu đãi", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=640&q=80" },
    ],
    offers: catalogProducts.filter((product) => product.promotions?.some((item) => item.type === "flash_sale"))
      .map(toProductCardModel),
    flashSale: demoFlashSale,
  });
}

export async function getHomeFeed(page = 1, limit = 8): Promise<HomeFeedPage> {
  if(!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1) {
    throw new Error("Thông tin trang sản phẩm không hợp lệ.");
  }
  const start = (page - 1) * limit;
  return homeFeedSchema.parse({
    items: catalogProducts.slice(start, start + limit).map(toProductCardModel), page,
    nextPage: start + limit < catalogProducts.length ? page + 1 : null,
    total: catalogProducts.length,
  });
}
