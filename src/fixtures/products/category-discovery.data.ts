export type CategoryDiscoveryGroup = {
  id: string;
  label: string;
  title: string;
  description: string;
  image: string;
  categoryIds: string[];
  query?: string;
  badge?: string;
};

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

export const categoryDiscoveryGroups: CategoryDiscoveryGroup[] = [
  {
    id: "vegetables", label: "Rau củ\nhái sớm", title: "RAU CỦ TƯƠI XANH", description: "Rau lá, củ quả & nấm cho bữa cơm mỗi ngày",
    image: photo("photo-1542838132-92c53300491e"), categoryIds: ["greens", "roots", "mushrooms"], badge: "Cho bữa cơm xanh"
  },
  {
    id: "fruits", label: "Trái cây\nngọt lành", title: "TRÁI CÂY TƯƠI SẠCH", description: "Bơ sáp, dâu tây & những hương vị ngọt lành",
    image: photo("photo-1619566636858-adf3ef46400b"), categoryIds: ["fruit"], badge: "Vị ngon tự nhiên"
  },
  {
    id: "grains", label: "Gạo &\nngũ cốc", title: "GẠO & NGŨ CỐC", description: "Thêm lành cho bữa cơm nhà",
    image: photo("photo-1586201375761-83865001e31c"), categoryIds: ["grains", "nuts"], badge: "Bếp nhà đủ đầy"
  },
  {
    id: "meat", label: "Thịt &\ntrứng sạch", title: "THỊT & TRỨNG", description: "Lựa chọn cho bữa ăn gia đình",
    image: photo("photo-1544025162-d76694265947"), categoryIds: ["meat", "eggs"]
  },
  {
    id: "specialty", label: "Gia vị &\nthảo mộc", title: "GIA VỊ & THẢO MỘC", description: "Hương vị mộc cho căn bếp Việt",
    image: photo("photo-1506368249639-73a05d6f6488"), categoryIds: ["herbs"]
  },
  {
    id: "combo", label: "Combo\nbữa ăn", title: "COMBO SƠ CHẾ & TIỆN LỢI", description: "Chọn theo combo, thêm tiện cho bữa ăn",
    image: photo("photo-1540420773420-3366772f4999"), categoryIds: ["food"], query: "combo", badge: "Gọn bữa, trọn vị"
  },
  {
    id: "fashion", label: "Thời trang", title: "THỜI TRANG MỖI NGÀY", description: "Những lựa chọn cho phong cách riêng",
    image: photo("photo-1521572163474-6864f9cf17ab"), categoryIds: ["fashion"]
  },
  {
    id: "electronics", label: "Điện tử", title: "CÔNG NGHỆ & PHỤ KIỆN", description: "Kết nối với những tiện ích mỗi ngày",
    image: photo("photo-1505740420928-5e560c06d30e"), categoryIds: ["electronics"]
  },
  {
    id: "home", label: "Nhà cửa", title: "CHĂM CHÚT TỔ ẤM", description: "Đồ dùng cho không gian sống",
    image: photo("photo-1484154218962-a197022b5858"), categoryIds: ["home"]
  },
  {
    id: "beauty", label: "Làm đẹp", title: "CHĂM SÓC BẢN THÂN", description: "Dành một chút yêu thương cho mình",
    image: photo("photo-1608571423902-eed4a5ad8108"), categoryIds: ["beauty"]
  },
  {
    id: "sports", label: "Thể thao", title: "NĂNG ĐỘNG MỖI NGÀY", description: "Lựa chọn cho những giờ vận động",
    image: photo("photo-1542291026-7eec264c27ff"), categoryIds: ["sports"]
  },
  {
    id: "books", label: "Sách", title: "MỞ TRANG CẢM HỨNG", description: "Một cuốn sách, thêm nhiều góc nhìn",
    image: photo("photo-1544947950-fa07a98d237f"), categoryIds: ["books"]
  },
  {
    id: "family", label: "Mẹ & bé", title: "DÀNH CHO GIA ĐÌNH", description: "Khám phá những lựa chọn cho mẹ & bé",
    image: photo("photo-1519689680058-324335c77eba"), categoryIds: ["family"]
  },
];
