# Mock và dữ liệu mẫu

Quản lý toàn bộ mock/seed tại đây, kể cả dữ liệu chỉ dùng trong một feature.

| Thư mục | Nội dung |
| --- | --- |
| `account` | Điểm thưởng, shortcut và dữ liệu Profile mẫu |
| `farm` | Nội dung nông trại |
| `home` | Category, câu chuyện và thời gian deal của Home |
| `images` | URL ảnh dùng trong mock |
| `legal` | Nội dung chính sách dự thảo |
| `notifications` | Thông báo khởi tạo |
| `orders` | Đơn mua mẫu |
| `products` | Catalog, chi tiết, đánh giá, khám phá và lô truy xuất mẫu |
| `promotions` | Banner, chiến dịch và voucher |
| `seller` | Hàm sinh đơn bán mẫu |
| `shops` | Gian hàng, ảnh bìa/avatar và đánh giá gian hàng |
| `stores` | Điểm nhận hàng |

Import trực tiếp, ví dụ `@/fixtures/account/profile.data`. Không tạo barrel
tổng hoặc import ngược vào `features`. Contract nằm ở `src/types`; tính toán
thuần dùng chung ở `src/utils`.

Hook, store và API adapter tiếp tục nằm trong feature và đọc dữ liệu từ đây.
Hàm xử lý dữ liệu người dùng thật, như chuẩn hóa URL avatar, không phải mock:
`getUserAvatarUri` nằm tại `features/account/profile/utils/user-avatar.ts`.

Giữ nguyên ID, SKU, URL, thời điểm và đơn vị tiền khi sửa vị trí dữ liệu để
không làm hỏng các giỏ hàng/voucher đã lưu trên thiết bị.
