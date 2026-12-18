# Tiến độ tích hợp đăng ký nhà bán hàng

Cập nhật: 18/12/2026. App đã nối upload giấy tờ trực tiếp theo luồng avatar; chưa kiểm thử với server thật. Xem giấy tờ private sau khi mở lại vẫn cần endpoint đọc có kiểm tra quyền.

## Đã tích hợp

| Phần | Thay đổi |
| --- | --- |
| Vào đăng ký | Profile điều hướng bằng nextAction. Màn vào tải status/config; CONTINUE_APPLICATION và UPDATE_APPLICATION lấy detail rồi điền lại các trường. Các trạng thái chờ duyệt, từ chối, tạm ngưng, đóng mở Trung tâm người bán. |
| Tên shop | Bấm Lưu và tiếp tục tạo DRAFT; nếu có hồ sơ thì PATCH shop. Trước khi tạo kiểm tra lại status, tránh tự tạo tiếp nếu đã có hồ sơ mở. |
| Pháp lý | Bước loại hình kiểm tra dữ liệu local; bước CCCD lưu chung thông tin pháp lý bằng PATCH legal. Map tên loại hình UI sang enum API, ngày gửi yyyy-MM-dd. Có owner cho HOUSEHOLD/BUSINESS. |
| Liên hệ | PATCH contact dùng thông tin tài khoản hoặc email khác. OTP chung SELLER_CONTACT giữ email, verificationToken và expiresAt trong bộ nhớ, gửi emailVerificationToken khi lưu. Đổi email xóa bằng chứng; token hết hạn thì phải xác minh lại. Email đã xác minh trên hồ sơ và không đổi được dùng tiếp. |
| Kiểm tra/gửi | Trang Chi tiết gọi validation cho hồ sơ DRAFT/CHANGES_REQUIRED hiện tại. Khi hợp lệ, người dùng mở hộp xác nhận, chọn hai checkbox rồi gửi; trước submit app kiểm tra lại detail, status, validation và phiên bản điều khoản. |
| Lỗi | Dùng getSellerErrorMessage, hiển thị ConfirmModal. Lỗi có fieldPath được map vào form, chuyển về bước và focus ô sai. Sau lỗi ghi đọc lại detail, giữ input để người dùng kiểm tra trước khi thử lại. |
| Dữ liệu | Hook mutation hiện có cập nhật cache/invalidate. Form khởi tạo một lần từ detail; không tự reset input khi query refetch. Khóa thao tác ghi lặp và các ô nhập khi đang lưu. |
| Giấy tờ | Bấm Tiếp tục ở bước CCCD để lấy `owner.id` từ onboarding/status, xin token upload `document/private` với `uploadedByType=user`, liên kết từng media ID với application rồi PATCH toàn bộ documents. File đã liên kết được giữ trong phiên để thử lưu lại; khi mở nháp, form nhận ID giấy tờ đã lưu để thay/xóa. |

## Thứ tự sử dụng hiện tại

1. Vào Profile, bấm nút Seller; tải status/config và detail nếu cần tiếp tục.
2. Lưu tên cửa hàng để tạo/lưu nháp trên server.
3. Điền loại hình và CCCD. Bấm tiếp ở CCCD để lưu legal, upload và lưu giấy tờ.
4. Điền liên hệ, xác minh email khác nếu cần và lưu contact; app mở trang Chi tiết hồ sơ.
5. Xem lại dữ liệu tại Chi tiết, sửa nếu cần. Khi validation hợp lệ, bấm Gửi hồ sơ xét duyệt, chọn hai checkbox trong hộp xác nhận rồi gửi.

Ở Hồ sơ nhà bán hàng chỉ có lối vào Chi tiết hồ sơ và Lịch sử hồ sơ cho application hiện tại. Chi tiết hiển thị nút Chỉnh sửa và Gửi; nếu `valid=false`, Gửi bị khóa và hiện các mục cần bổ sung. Với SUBMITTED, nút Rút hồ sơ để chỉnh sửa ở Chi tiết chỉ gọi reopen sau khi người dùng xác nhận. SUBMITTED/CHANGES_REQUIRED cũng có nút Hủy hồ sơ gọi cancel sau xác nhận; bản cập nhật được hủy sẽ trở lại APPROVED. Nếu trạng thái thay đổi thì tải lại và báo lỗi.

Ảnh/file mới chọn có preview local trong phiên. Khi mở lại, app hiển thị giấy tờ đã lưu và cho thay/xóa, nhưng chưa có preview private của file cũ.

## Mã nguồn chính

- `screens/seller-registration-entry.tsx`: cổng tải status, config và detail.
- `screens/SellerRegistrationScreen.tsx`: hiển thị các bước, tách phần điều phối sang hook.
- `hooks/use-seller-registration-form.ts`: kiểm tra bước, focus lỗi, modal và gọi lưu.
- `hooks/use-seller-draft.ts`: điều phối mutation tạo/lưu; backend tự quản lý revision, app không gửi trường này trong request.
- `utils/seller-form-mapping.ts`: điền lại form và tạo payload pháp lý.
- `utils/seller-validation-errors.ts`: map lỗi backend vào tên trường UI.
- `hooks/use-seller-contact-verification.ts` và schema OTP: giữ bằng chứng xác minh có thời hạn.
- `seller-status/components/SellerApplicationStatus.tsx`: hiển thị nextAction/lý do và lối vào Chi tiết hồ sơ.

## Còn chờ hoặc giới hạn

- Cần kiểm thử tích hợp trực tiếp với backend: media upload mang `uploadedBy=owner.id`, `uploadedByType=user` phải liên kết được qua `media-links` mà không có receipt. Tài liệu upload hiện yêu cầu server tin cậy cấp owner claim; app đang gọi trực tiếp theo hướng tích hợp được yêu cầu.
- Chưa có preview private sau khi mở lại nháp; cần endpoint đọc có kiểm tra quyền.
- Loại hình và loại doanh nghiệp vẫn hiển thị bằng lựa chọn UI có sẵn; kiểm tra với config trước khi lưu legal. Enterprise OTHER cần UI nhập thông tin riêng nên hiện chặn lưu thay vì gửi thiếu enterpriseTypeOther.
- Picker dùng giới hạn local và cấu hình onboarding; server kiểm tra định dạng/dung lượng cuối cùng.
- Chưa thêm UI profile-update. Reopen và cancel chỉ được gọi khi người dùng xác nhận ở Chi tiết hồ sơ.
- Backend là nguồn xác nhận cuối cùng cho quyền sửa, điều khoản, OTP và độ đầy đủ hồ sơ. Không tự retry mutation khi mất phản hồi; tải lại status/detail để đối chiếu.
- Cần kiểm tra trên thiết bị bàn phím/focus và kiểm thử server thật trước phát hành.

## Kịch bản cần kiểm thử với backend

- Tạo mới, lưu shop/legal/contact, thoát rồi vào lại vẫn thấy dữ liệu đã lưu.
- Ba legalType, đủ thông tin owner/representative, ngày không lệch múi giờ.
- OTHER email: sai OTP, hết hạn, đổi email, token không khớp; ACCOUNT thiếu số điện thoại.
- Double tap, mất mạng sau create, revision conflict; không tạo lặp hoặc xóa input.
- Upload, liên kết, PATCH documents, validation và submit với từng loại hình; thử thay/xóa giấy tờ cũ, lỗi giữa các lần upload và mở lại nháp.
- Sau SUBMITTED, không cho sửa; WAIT_FOR_REVIEW/VIEW_REJECTION/SUSPENDED/CLOSED hiển thị đúng trạng thái.

Xem [luồng và bảng lỗi API](seller-registration-flow.md) để tra contract theo endpoint.
