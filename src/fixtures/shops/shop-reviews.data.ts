import { type ShopReview } from "@/types/shop-review";

/** Local review previews from the supplied design, scoped to the farm shop. */
export const shopReviewFixtures: ShopReview[] = [
  {
    id: "dalat-r1", shopId: "dalat", productId: "tomatoes", user: "minh_anh_dl", initials: "MA", rating: 5,
    date: "24/12/2026", variant: "Hộp 500g",
    text: "Rau quả của nông trại tươi lắm, cà chua bi giòn ngọt còn nguyên cuống. Đóng gói hộp giấy bảo vệ môi trường, giao hỏa tốc 2h chuẩn Đà Lạt. Sẽ ủng hộ shop dài dài!",
    images: ["https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=240&q=80",
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=240&q=80"],
    response: "Cảm ơn bạn đã tin tưởng Organic Việt Nam! Chúc bạn ngon miệng.", tags: ["Sản phẩm tươi ngon", "Đóng gói cẩn thận", "Giao nhanh"]
  },
  {
    id: "dalat-r2", shopId: "dalat", productId: "avocado", user: "tuan.nguyen92", initials: "TN", rating: 5,
    date: "23/12/2026", variant: "Túi 1kg",
    text: "Bơ sáp béo dẻo, chín tự nhiên rất ngon. Đóng gói kỹ càng có lót chống sốc. Giao hàng nhanh lắm ạ.",
    images: ["https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=240&q=80"],
    tags: ["Sản phẩm tươi ngon", "Đóng gói cẩn thận", "Giao nhanh"]
  },
  {
    id: "dalat-r3", shopId: "dalat", productId: "kale", user: "linh.dan85", initials: "LD", rating: 4,
    date: "22/12/2026", variant: "Túi 300g", text: "Cải kale tươi xanh mướt không bị dập nát. Rất hài lòng với dịch vụ giao hàng.",
    images: [], tags: ["Sản phẩm tươi ngon", "Giao nhanh"]
  },
];
