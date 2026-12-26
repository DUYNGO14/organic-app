import type { MarketplaceShop } from "@/types/marketplace";

export const marketplaceShops: MarketplaceShop[] = [
  {
    id: "adigo-tech", name: "Studio Tech", initials: "ST", location: "TP. Hồ Chí Minh",
    description: "Công nghệ và phụ kiện cho mỗi ngày. Gian hàng mẫu ADIGO.",
    policy: "Thông tin bảo hành và đổi trả trong bản demo chỉ phục vụ trải nghiệm giao diện.", shipping: 25000
  },
  {
    id: "everyday-store", name: "Everyday", initials: "ED", location: "Hà Nội",
    description: "Thời trang, chăm sóc cá nhân và đồ dùng cho không gian sống. Gian hàng mẫu ADIGO.",
    policy: "Kiểm tra sản phẩm khi nhận. Giá, tồn kho và phí vận chuyển là dữ liệu mẫu.", shipping: 30000
  },
  {
    id: "reading-room", name: "Reading Room", initials: "RR", location: "Đà Nẵng",
    description: "Sách và những cảm hứng nhỏ mỗi ngày. Gian hàng mẫu ADIGO.",
    policy: "Sản phẩm trong bản demo không được giao dịch hoặc giao hàng thực tế.", shipping: 20000
  },
  {
    id: "dalat", name: "Nông Trại Xanh Đà Lạt", initials: "ĐX", location: "Đà Lạt, Lâm Đồng",
    description: "Rau củ và trái cây cho bữa cơm mỗi ngày. Khám phá những lựa chọn theo mùa từ Đà Lạt.",
    policy: "Liên hệ hỗ trợ khi sản phẩm giao thiếu hoặc không đúng mô tả. Chính sách đang được mô phỏng để duyệt giao diện.", shipping: 25000
  },
  {
    id: "thien-thao", name: "Thiên Thảo", initials: "TT", location: "Đồng Nai",
    description: "Thịt, trứng và thực phẩm tươi. Đa dạng quy cách cho gia đình nhỏ và những bữa cơm sum họp.",
    policy: "Hàng tươi cần được bảo quản lạnh ngay khi nhận. Phí giao hàng trên bản duyệt là số liệu mẫu.", shipping: 30000
  },
  {
    id: "bep-viet", name: "Bếp Việt", initials: "BV", location: "TP. Hồ Chí Minh",
    description: "Gạo, gia vị, đồ uống và món tiện lợi — thêm lựa chọn cho căn bếp của bạn.",
    policy: "Kiểm tra bao bì và hạn sử dụng khi nhận. Các ưu đãi hiển thị phục vụ trải nghiệm thử.", shipping: 20000
  },
];
