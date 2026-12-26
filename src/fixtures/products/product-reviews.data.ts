export type ProductReview = {
  id: string;
  name: string;
  initials: string;
  rating: number;
  variant: string;
  comment: string;
  date: string;
  image?: string;
};

/** Preview records are scoped to their product, never reused across unrelated categories. */
export const productReviewFixtures: Record<string, ProductReview[]> = {
  tomatoes: [
    {
      id: "tomato-1", name: "minh_anh_dalat", initials: "MA", rating: 5, variant: "400g", date: "20/12/2026",
      comment: "Quả mọng, vị ngọt nhẹ. Hộp đóng gói cẩn thận, nhận hàng vẫn còn nguyên vẹn.",
      image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=240&q=80"
    },
    {
      id: "tomato-2", name: "ngoc_linh", initials: "NL", rating: 5, variant: "800g", date: "19/12/2026",
      comment: "Cà chua tươi, dùng trộn salad rất hợp. Sẽ mua lại."
    },
    {
      id: "tomato-3", name: "quang_huy", initials: "QH", rating: 4, variant: "1 kg", date: "18/12/2026",
      comment: "Đủ khối lượng, quả đều. Có vài quả hơi chín nhưng vẫn ngon."
    },
  ],
  kale: [
    {
      id: "kale-1", name: "minh_hang", initials: "MH", rating: 5, variant: "300g", date: "21/12/2026",
      comment: "Rau còn tươi, lá xanh và giòn. Phần 300g vừa đủ cho bữa ăn của hai người."
    },
    {
      id: "kale-2", name: "van_tuan", initials: "VT", rating: 4, variant: "500g", date: "20/12/2026",
      comment: "Đóng gói gọn, rau không bị dập. Xào hoặc làm salad đều được."
    },
  ],
  "studio-headphones": [
    {
      id: "headphones-1", name: "hoang_nam", initials: "HN", rating: 5, variant: "Tiêu chuẩn", date: "21/12/2026",
      comment: "Kết nối nhanh, đệm tai êm. Thiết kế gọn và dễ dùng hằng ngày.",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=240&q=80"
    },
    {
      id: "headphones-2", name: "thao_nguyen", initials: "TN", rating: 5, variant: "Tiêu chuẩn", date: "20/12/2026",
      comment: "Âm thanh rõ, nghe nhạc và họp trực tuyến ổn. Shop đóng gói chắc chắn."
    },
    {
      id: "headphones-3", name: "duc_minh", initials: "DM", rating: 4, variant: "Tiêu chuẩn", date: "18/12/2026",
      comment: "Sản phẩm đúng mô tả, thao tác đơn giản. Dùng lâu cần chỉnh lại vòng chụp cho thoải mái."
    },
  ],
};
