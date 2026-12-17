# Feature account

Tiến độ hiện tại: [tích hợp API đăng ký Seller](seller-registration/integration-progress.md).

Mã nguồn được gom theo màn hình và chức năng:

| Thư mục | Chức năng |
| --- | --- |
| `profile/` | Màn Profile, cài đặt, điểm thưởng, sửa hồ sơ, tải ảnh đại diện và dữ liệu mẫu. |
| `seller-registration/` | Màn đăng ký gian hàng, các bước nhập, OTP email liên hệ, ảnh CCCD, giấy chứng nhận, schema và bước xem lại. |
| `seller-status/` | API trạng thái Seller, truy vấn sau đăng nhập và màn Trung tâm người bán. Profile dùng cùng truy vấn để hiện huy hiệu và nút hành động. |
| `shared/` | Chọn ảnh và kiểm tra dữ liệu ảnh/tuổi dùng ở cả Profile và đăng ký gian hàng. |

Mỗi nhóm có `api/`, `components/`, `hooks/`, `schemas/` riêng khi cần. Route import màn hình qua `index.ts` của feature.

Xem [luồng đăng ký nhà bán hàng](seller-registration/seller-registration-flow.md) để phân biệt hành vi hiện tại của màn hình với chuỗi API tạo, upload và gửi hồ sơ cần tích hợp.
