# Tiến độ tích hợp đăng ký nhà bán hàng

Cập nhật: 17/12/2026. Đợt này nối API JSON vào UI; upload và xem giấy tờ private còn chờ backend. Tài liệu này ghi hành vi mã nguồn, không xác nhận đã kiểm thử với server thật.

## Đã tích hợp

| Phần | Thay đổi |
| --- | --- |
| Vào đăng ký | Profile điều hướng bằng nextAction. Màn vào tải status/config; CONTINUE_APPLICATION và UPDATE_APPLICATION lấy detail rồi điền lại các trường. Các trạng thái chờ duyệt, từ chối, tạm ngưng, đóng mở Trung tâm người bán. |
| Tên shop | Bấm Lưu và tiếp tục tạo DRAFT; nếu có hồ sơ thì PATCH shop. Trước khi tạo kiểm tra lại status, tránh tự tạo tiếp nếu đã có hồ sơ mở. |
| Pháp lý | Bước loại hình kiểm tra dữ liệu local; bước CCCD lưu chung thông tin pháp lý bằng PATCH legal. Map tên loại hình UI sang enum API, ngày gửi yyyy-MM-dd. Có owner cho HOUSEHOLD/BUSINESS. |
| Liên hệ | PATCH contact dùng thông tin tài khoản hoặc email khác. OTP chung SELLER_CONTACT giữ email, verificationToken và expiresAt trong bộ nhớ, gửi emailVerificationToken khi lưu. Đổi email xóa bằng chứng; token hết hạn thì phải xác minh lại. Email đã xác minh trên hồ sơ và không đổi được dùng tiếp. |
| Kiểm tra/gửi | Bấm Kiểm tra và gửi hồ sơ gọi validation; chỉ submit khi hợp lệ, đủ giấy tờ server theo config và yêu cầu CCCD của app, không có file local chưa tải. Terms version lấy từ config. Không còn gửi thành công demo. |
| Lỗi | Dùng getSellerErrorMessage, hiển thị ConfirmModal. Lỗi có fieldPath được map vào form, chuyển về bước và focus ô sai. Sau lỗi ghi đọc lại detail, giữ input để người dùng kiểm tra trước khi thử lại. |
| Dữ liệu | Hook mutation hiện có cập nhật cache/invalidate. Form khởi tạo một lần từ detail; không tự reset input khi query refetch. Khóa thao tác ghi lặp và các ô nhập khi đang lưu. |

## Thứ tự sử dụng hiện tại

1. Vào Profile, bấm nút Seller; tải status/config và detail nếu cần tiếp tục.
2. Lưu tên cửa hàng để tạo/lưu nháp trên server.
3. Điền loại hình và CCCD. Bấm tiếp ở CCCD để lưu legal.
4. Điền liên hệ, xác minh email khác nếu cần, đồng ý điều khoản và lưu contact.
5. Xem lại, xác nhận rồi kiểm tra/gửi. Hồ sơ mới chưa có giấy tờ server sẽ bị chặn gửi; thông tin nháp đã lưu vẫn còn để tiếp tục.

Ảnh/file mới chọn chỉ tồn tại trong màn hình. Lưu nháp thông tin không tải các file này lên server. Khi mở lại, app chỉ hiển thị số nhóm giấy tờ đã có trên server; chưa có preview private hoặc thao tác xóa/thay giấy tờ đã lưu.

## Mã nguồn chính

- `screens/seller-registration-entry.tsx`: cổng tải status, config và detail.
- `screens/SellerRegistrationScreen.tsx`: hiển thị các bước, tách phần điều phối sang hook.
- `hooks/use-seller-registration-form.ts`: kiểm tra bước, focus lỗi, modal và gọi lưu/gửi.
- `hooks/use-seller-draft.ts`: điều phối mutation tạo/lưu/validation/submit; backend tự quản lý revision, app không gửi trường này trong request.
- `utils/seller-form-mapping.ts`: điền lại form và tạo payload pháp lý.
- `utils/seller-validation-errors.ts`: map lỗi backend vào tên trường UI.
- `hooks/use-seller-contact-verification.ts` và schema OTP: giữ bằng chứng xác minh có thời hạn.
- `seller-status/components/SellerApplicationStatus.tsx`: hiển thị nextAction/lý do và nút tiếp tục.

## Còn chờ hoặc giới hạn

- Chưa gọi upload, media-links, registration-media hoặc PATCH documents. Danh sách documents cũ không bị thay bằng mảng rỗng.
- Chờ endpoint mobile upload/xem private và response chính thức. Purpose đã chốt là document/private.
- Loại hình và loại doanh nghiệp vẫn hiển thị bằng lựa chọn UI có sẵn; kiểm tra với config trước khi lưu legal. Enterprise OTHER cần UI nhập thông tin riêng nên hiện chặn lưu thay vì gửi thiếu enterpriseTypeOther.
- Các giới hạn file tại picker vẫn dùng cấu hình local hiện có; nối giới hạn từ config cùng đợt upload.
- Chưa thêm UI cancel/reopen/profile-update. Chỉ tiếp tục application mà status trả về; không tự gọi các hành động này.
- Backend là nguồn xác nhận cuối cùng cho quyền sửa, điều khoản, OTP và độ đầy đủ hồ sơ. Không tự retry mutation khi mất phản hồi; tải lại status/detail để đối chiếu.
- Cần kiểm tra trên thiết bị bàn phím/focus và kiểm thử server thật trước phát hành.

## Kịch bản cần kiểm thử với backend

- Tạo mới, lưu shop/legal/contact, thoát rồi vào lại vẫn thấy dữ liệu đã lưu.
- Ba legalType, đủ thông tin owner/representative, ngày không lệch múi giờ.
- OTHER email: sai OTP, hết hạn, đổi email, token không khớp; ACCOUNT thiếu số điện thoại.
- Double tap, mất mạng sau create, revision conflict; không tạo lặp hoặc xóa input.
- Hồ sơ cũ đủ giấy tờ: validation hợp lệ mới submit; hồ sơ thiếu/file mới local: chặn gửi.
- Sau SUBMITTED, không cho sửa; WAIT_FOR_REVIEW/VIEW_REJECTION/SUSPENDED/CLOSED hiển thị đúng trạng thái.

Xem [luồng và bảng lỗi API](seller-registration-flow.md) để tra contract theo endpoint.
