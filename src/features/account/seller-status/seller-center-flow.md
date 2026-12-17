# Trung tâm người bán và hồ sơ

- Profile mở Trung tâm người bán nếu đã có Seller hoặc application, kể cả CANCELLED. Chỉ tài khoản chưa có hồ sơ và nextAction START_APPLICATION đi thẳng đến đăng ký.
- Trung tâm hiển thị trạng thái Seller và trạng thái application riêng. Seller ACTIVE có hồ sơ cập nhật chờ duyệt vẫn hiển thị gian hàng đang hoạt động.
- START_APPLICATION cho phép người dùng chủ động chọn đăng ký mới. Không tự mở form khi có hồ sơ cũ. Theo contract hiện tại, nextAction quyết định hành động; allowReapply=false không phủ quyết START_APPLICATION. Backend vẫn kiểm tra quyền khi tạo.
- Chi tiết tải GET /seller/applications/:id, hiển thị ba loại hình pháp lý, liên hệ, điều khoản, giấy tờ và timeline. Số CCCD chỉ hiện ba số cuối.
- Chỉ hiện tiếp tục chỉnh sửa nếu ID trùng hồ sơ hiện tại, trạng thái DRAFT/CHANGES_REQUIRED và nextAction CONTINUE_APPLICATION/UPDATE_APPLICATION. Hồ sơ đã hủy và lịch sử cũ chỉ xem.
- Hồ sơ pháp lý đã duyệt lấy ID từ seller.applicationId, không lấy ID hồ sơ cập nhật đang chờ duyệt.
- Lịch sử dùng GET /seller/applications với page/limit, FlashList và useInfiniteQuery; có tải thêm, kéo làm mới, thử lại, trạng thái trống. shopInfo/isProfileUpdate là tùy chọn vì response lịch sử có thể không trả.
- Giấy tờ chỉ hiển thị nhóm và số tệp. Chờ API URL/metadata private để mở ảnh/PDF; không suy đoán MIME từ mediaId.
- Không thêm nút demo cho hủy/mở lại/tạo cập nhật. Các API này đã có nhưng cần chốt điều kiện nghiệp vụ trước khi đưa vào UI.

## Kiểm tra thiết bị/backend

### Thoát đăng ký và bản nháp

- Mũi tên header, Back Android và thao tác quay lại iOS thoát luồng; nút Bước trước trong footer chỉ lùi bước.
- Trang xem lại có nút Gửi hồ sơ toàn chiều rộng và Để sau, về Trung tâm người bán.
- Khi chưa tạo hồ sơ, thoát về Profile. Khi đã có hồ sơ, thoát về Trung tâm người bán và gỡ màn đăng ký khỏi stack.
- Nếu có thay đổi chưa lưu hoặc tệp local, ConfirmModal cho chọn ở lại hoặc thoát. Thoát không gọi API hủy hồ sơ.
- Dữ liệu được đánh dấu đã lưu sau khi mutation thành công; bước chọn loại hình chỉ được lưu cùng bước CCCD. Lưu thất bại vẫn được xem là chưa lưu.
- Chặn thoát khi đang lưu/gửi. Các bước đã lưu vẫn có thể tiếp tục từ Trung tâm người bán.
- Kiểm tra footer với cỡ chữ lớn và màn hình nhỏ; kiểm tra thoát ở cả bước nhập lẫn bước xem lại, có/không có tệp local.

1. CANCELLED + START_APPLICATION + allowReapply=false: Profile vào trung tâm, thấy hồ sơ đã hủy; bấm đăng ký mới mới mở form.
2. Seller ACTIVE với hồ sơ cập nhật đang chờ: hiển thị đồng thời Seller và application; hồ sơ đã duyệt mở theo seller.applicationId.
3. DRAFT/CHANGES_REQUIRED hiện nút tiếp tục; APPROVED/REJECTED/CANCELLED chỉ xem.
4. Lịch sử: trang đầu lỗi, trống, nhiều trang, lỗi tải thêm giữ danh sách cũ; mỗi mục mở đúng ID.
5. Chi tiết: ID sai, 404, dữ liệu thiếu, CCCD che số, chuỗi dài và dark mode.

Lint và TypeScript kiểm tra bằng công cụ dự án; cần chạy app trên thiết bị để xác nhận bố cục và API thực.
