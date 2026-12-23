# Trung tâm người bán và hồ sơ

- Seller ACTIVE vào tổng quan Seller Center với lối tắt quản lý sản phẩm, thông tin shop và hồ sơ pháp lý đã duyệt. Seller SUSPENDED/CLOSED chỉ xem trạng thái và thông tin còn được phép; mọi thao tác quản lý yêu cầu Seller ACTIVE.
- Quản lý sản phẩm nằm trong `features/seller/products`; catalog người mua không được dùng làm module quản lý shop. Seller sản phẩm có luồng kiểm duyệt riêng với hồ sơ pháp lý của Seller.
- Profile mở Trung tâm người bán nếu đã có Seller hoặc application, kể cả CANCELLED. Chỉ tài khoản chưa có hồ sơ và nextAction START_APPLICATION đi thẳng đến đăng ký.
- Trung tâm hiển thị trạng thái Seller và trạng thái application riêng. Seller ACTIVE có hồ sơ cập nhật chờ duyệt vẫn hiển thị gian hàng đang hoạt động.
- START_APPLICATION cho phép người dùng chủ động chọn đăng ký mới. Không tự mở form khi có hồ sơ cũ. Theo contract hiện tại, nextAction quyết định hành động; allowReapply=false không phủ quyết START_APPLICATION. Backend vẫn kiểm tra quyền khi tạo.
- Chi tiết tải GET /seller/applications/:id, hiển thị ba loại hình pháp lý, liên hệ, điều khoản, giấy tờ và timeline. Số CCCD chỉ hiện ba số cuối.
- Trang Chi tiết chỉ hiện tiếp tục chỉnh sửa nếu ID trùng hồ sơ hiện tại, trạng thái DRAFT/CHANGES_REQUIRED và nextAction CONTINUE_APPLICATION/UPDATE_APPLICATION. Hồ sơ đã hủy và lịch sử cũ chỉ xem.
- Hồ sơ pháp lý đã duyệt lấy ID từ seller.applicationId, không lấy ID hồ sơ cập nhật đang chờ duyệt.
- Lịch sử dùng GET /seller/applications với page/limit, FlashList và useInfiniteQuery; có tải thêm, kéo làm mới, thử lại, trạng thái trống. shopInfo/isProfileUpdate là tùy chọn vì response lịch sử có thể không trả.
- Giấy tờ chỉ hiển thị nhóm và số tệp. Chờ API URL/metadata private để mở ảnh/PDF; không suy đoán MIME từ mediaId.
- Rút hồ sơ chỉ hiện ở Chi tiết với SUBMITTED hiện tại; chỉ gọi reopen sau khi xác nhận. Hủy hồ sơ hiện ở Chi tiết với SUBMITTED/CHANGES_REQUIRED hiện tại, gọi cancel sau xác nhận. Chưa có UI tạo cập nhật.

## Kiểm tra thiết bị/backend

### Thoát đăng ký và bản nháp

- Mũi tên header, Back Android và thao tác quay lại iOS thoát luồng; nút Bước trước trong footer chỉ lùi bước.
- Sau khi lưu Liên hệ, app mở Chi tiết hồ sơ. Tại đây, validation quyết định nút Gửi có được bấm hay không; hộp xác nhận có hai checkbox trước submit.
- Khi chưa tạo hồ sơ, thoát về Profile. Khi đã có hồ sơ, thoát về Trung tâm người bán và gỡ màn đăng ký khỏi stack.
- Nếu có thay đổi chưa lưu hoặc tệp local, ConfirmModal cho chọn ở lại hoặc thoát. Thoát không gọi API hủy hồ sơ.
- Dữ liệu được đánh dấu đã lưu sau khi mutation thành công; bước chọn loại hình chỉ được lưu cùng bước CCCD. Lưu thất bại vẫn được xem là chưa lưu.
- Chặn thoát form khi đang lưu. Các bước đã lưu có thể tiếp tục từ Chi tiết hồ sơ.
- Kiểm tra footer với cỡ chữ lớn và màn hình nhỏ; kiểm tra thoát ở các bước nhập, có/không có tệp local.

1. CANCELLED + START_APPLICATION + allowReapply=false: Profile vào trung tâm, thấy hồ sơ đã hủy; bấm đăng ký mới mới mở form.
2. Seller ACTIVE với hồ sơ cập nhật đang chờ: hiển thị đồng thời Seller và application; hồ sơ đã duyệt mở theo seller.applicationId.
3. DRAFT/CHANGES_REQUIRED hiện nút tiếp tục và nút gửi theo validation ở Chi tiết; APPROVED/REJECTED/CANCELLED chỉ xem.
4. Lịch sử: trang đầu lỗi, trống, nhiều trang, lỗi tải thêm giữ danh sách cũ; mỗi mục mở đúng ID.
5. Chi tiết: ID sai, 404, dữ liệu thiếu, CCCD che số, chuỗi dài và dark mode.

Lint và TypeScript kiểm tra bằng công cụ dự án; cần chạy app trên thiết bị để xác nhận bố cục và API thực.
