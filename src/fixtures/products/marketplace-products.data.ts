import { marketplaceDemoPromotions } from "@/fixtures/promotions/marketplace-promotions.data";
import type { CatalogProduct, Product } from "@/types/product";

type DemoInput = Pick<Product, "id" | "name" | "price" | "image" | "shopId"> & Partial<Product> & { category: string };

/** Inventory, attributes and offers below are explicitly local demo fixtures. */
function demoProduct({ category, ...input }: DemoInput): CatalogProduct {
  return {
    kind: "general", subtitle: "", origin: "Việt Nam", badge: "",
    categoryIds: [category], seasonTags: [], harvestOrder: 10,
    description: "Sản phẩm mẫu để trải nghiệm gian hàng đa ngành ADIGO. Thông số, giá và tồn kho phục vụ bản demo.",
    skus: [{
      id: input.id + "-standard", label: "Tiêu chuẩn", price: input.price,
      oldPrice: input.oldPrice, stock: 20, note: ""
    }],
    ...input,
  };
}

const [flash, voucher, shipping] = marketplaceDemoPromotions;

export const marketplaceDemoProducts: CatalogProduct[] = [
  demoProduct({
    id: "studio-headphones", name: "Tai nghe không dây Studio Wireless", category: "electronics", shopId: "adigo-tech",
    price: 449000, oldPrice: 599000, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=640&q=80",
    rating: 4.8, reviewCount: 128, soldCount: 320, promotions: [flash, voucher],
    attributes: [{ label: "Kết nối", value: "Bluetooth" }, { label: "Thiết kế", value: "Chụp tai" }]
  }),
  demoProduct({
    id: "essential-tshirt", name: "Áo thun cotton Essential dáng thoải mái", category: "fashion", shopId: "everyday-store",
    price: 159000, oldPrice: 199000, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=640&q=80",
    rating: 4.9, reviewCount: 86, soldCount: 510, promotions: [voucher],
    skus: [
      { id: "essential-tshirt-m", label: "Trắng · M", price: 159000, oldPrice: 199000, stock: 12, note: "Cotton" },
      { id: "essential-tshirt-l", label: "Trắng · L", price: 159000, oldPrice: 199000, stock: 8, note: "Cotton" },
    ], attributes: [{ label: "Chất liệu", value: "Cotton" }]
  }),
  demoProduct({
    id: "daily-sneakers", name: "Giày thể thao Daily Runner", category: "sports", shopId: "everyday-store",
    price: 590000, oldPrice: 790000, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=640&q=80",
    rating: 4.7, reviewCount: 54, soldCount: 142, promotions: [flash, shipping],
    skus: [
      { id: "daily-sneakers-39", label: "Đỏ · 39", price: 590000, oldPrice: 790000, stock: 6, note: "" },
      { id: "daily-sneakers-40", label: "Đỏ · 40", price: 650000, stock: 5, note: "" },
    ]
  }),
  demoProduct({
    id: "nordic-chair", name: "Ghế đôn gỗ Nordic cho không gian sống", category: "home", shopId: "everyday-store",
    price: 890000, image: "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=640&q=80",
    rating: 4.8, reviewCount: 32, soldCount: 78, promotions: [shipping],
    attributes: [{ label: "Phong cách", value: "Tối giản" }, { label: "Màu sắc", value: "Trắng, chân gỗ" }]
  }),
  demoProduct({
    id: "daily-skincare", name: "Bộ chăm sóc da Daily Care", category: "beauty", shopId: "everyday-store",
    price: 329000, oldPrice: 450000, image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=640&q=80",
    rating: 4.9, reviewCount: 67, soldCount: 204, promotions: [flash, voucher, shipping]
  }),
  demoProduct({
    id: "reading-collection", name: "Bộ sách dành cho những ngày thảnh thơi", category: "books", shopId: "reading-room",
    price: 189000, oldPrice: 249000, image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=640&q=80",
    soldCount: 43, promotions: [voucher]
  }),
  demoProduct({
    id: "minimal-watch", name: "Đồng hồ Minimal mặt tròn dây silicon", category: "electronics", shopId: "adigo-tech",
    price: 399000, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=640&q=80",
    promotions: [{ id: "minimal-new", type: "new", label: "Mới", conditional: false }]
  }),
  demoProduct({
    id: "everyday-bag", name: "Túi đeo vai Everyday màu nâu", category: "fashion", shopId: "everyday-store",
    price: 279000, oldPrice: 359000, image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=640&q=80", available: false,
    skus: [{ id: "everyday-bag-brown", label: "Nâu", price: 279000, oldPrice: 359000, stock: 0, note: "" }],
    promotions: [flash]
  }),
];
