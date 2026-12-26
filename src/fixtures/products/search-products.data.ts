import type { CatalogProduct } from "@/types/product";

const samples = [
  {
    id: "tomatoes", name: "Cà chua bi hữu cơ Đà Lạt 500g", certification: "VietGAP", price: 45000, oldPrice: 65000, rating: 4.9, soldCount: 1800,
    image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: "yellow-tomatoes", name: "Cà chua bi vàng Đà Lạt 500g", certification: "VietGAP", price: 52000, oldPrice: 68000, rating: 4.9, soldCount: 920,
    // Supplied yellow-tomato URL is 404. Replacement: pexels.com/photo/6387802/.
    image: "https://images.pexels.com/photos/6387802/pexels-photo-6387802.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: "beef-tomatoes", name: "Cà chua beef hữu cơ Đà Lạt 1kg", certification: "Organic", price: 48000, oldPrice: 60000, rating: 4.8, soldCount: 1100,
    image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: "tomato-salad-combo", name: "Combo cà chua & xà lách sơ chế", certification: "VietGAP", price: 65000, oldPrice: 80000, rating: 4.8, soldCount: 650,
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=300&q=80"
  },
];

/** Supplied search mock records, shared with detail and cart to preserve product/SKU identity. */
export const searchDemoProducts: CatalogProduct[] = samples.map((sample, index) => ({
  ...sample, kind: "food", subtitle: index === 2 ? "1kg" : index === 3 ? "Combo" : "500g",
  origin: "Đà Lạt", shopId: "dalat", certificationVerified: true, badge: sample.certification,
  categoryIds: index === 3 ? ["roots", "greens", "food"] : ["roots", "food"],
  seasonTags: ["in-season"], harvestOrder: 20 - index, reviewCount: [482, 210, 160, 98][index],
  deliveryHours: index === 0 || index === 3 ? 2 : 24,
  description: "Nông sản tuyển chọn từ Đà Lạt, đóng gói theo quy cách sản phẩm. Dữ liệu mẫu để trải nghiệm mua sắm.",
  skus: [{
    id: `${sample.id}-standard`, label: index === 2 ? "1kg" : index === 3 ? "Combo" : "500g",
    price: sample.price, oldPrice: sample.oldPrice, stock: 30, note: "Đóng gói tiêu chuẩn"
  }],
}));
