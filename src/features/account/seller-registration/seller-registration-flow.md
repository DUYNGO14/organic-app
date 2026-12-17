# Luồng đăng ký nhà bán hàng

Tài liệu này mô tả luồng của app Expo và các API đăng ký Seller. **Đã nối tạo/lưu nháp, tải detail, xác minh email, validation và submit có điều kiện. Upload còn chờ backend; ảnh mới chọn chỉ ở bộ nhớ màn hình.** Xem [tiến độ tích hợp](integration-progress.md) để biết chính xác phần đã làm và giới hạn hiện tại.

## 1. Vào luồng đăng ký

Sau khi đăng nhập, app gọi `GET /seller/onboarding/status`. Khi người dùng đã đăng nhập từ trước và mở app lại, `SellerStatusBootstrap` cũng gọi truy vấn này. Profile điều hướng theo `nextAction`; trạng thái Seller `ACTIVE` tiếp tục dùng cho huy hiệu.

| `nextAction` | Hướng xử lý khi người dùng bấm nút trên Profile |
| --- | --- |
| `START_APPLICATION` | Mở form đăng ký mới. |
| `CONTINUE_APPLICATION`, `UPDATE_APPLICATION` | Mở `GET /seller/applications/:id`, điền lại dữ liệu và tiếp tục hồ sơ. |
| `WAIT_FOR_REVIEW`, `VIEW_REJECTION` | Mở Trung tâm người bán, hiển thị trạng thái hoặc lý do từ API. |
| `OPEN_SELLER_CENTER`, `SELLER_SUSPENDED`, `SELLER_CLOSED` | Mở Trung tâm người bán và hiển thị trạng thái tương ứng. |

Khi mở form, gọi `GET /seller/onboarding/config` để lấy loại hình, loại doanh nghiệp, giấy tờ yêu cầu/được phép, giới hạn file và phiên bản điều khoản. Không tự suy ra `allowReapply` từ trạng thái hồ sơ.

## 2. Các bước trên màn hình

1. **Tên cửa hàng:** nhập tên và kiểm tra form.
2. **Loại hình kinh doanh:** chọn Cá nhân, Hộ kinh doanh hoặc Doanh nghiệp. Hai loại sau nhập thông tin pháp lý và chọn 1–3 file giấy chứng nhận.
3. **CCCD:** chọn/chụp mặt trước và mặt sau, nhập số CCCD, ngày sinh, họ tên và địa chỉ thường trú. UI hiện yêu cầu hai ảnh CCCD cho cả ba loại hình; cần đối chiếu quy tắc backend trước khi gửi vì `config.requiredDocuments.BUSINESS` chỉ liệt kê `BUSINESS_REGISTRATION`.
4. **Liên hệ:** dùng thông tin tài khoản hoặc thông tin khác. Nếu tài khoản chưa có số điện thoại thì nhập số; nếu dùng email khác thì gửi và xác minh OTP trước khi đi tiếp. Người dùng đồng ý điều khoản.
5. **Xem lại và gửi:** thông tin đã lưu tại các bước trước; xác nhận để gọi validation và submit nếu đủ điều kiện. Pháp lý được lưu sau bước CCCD.

Ảnh/file được chọn có thể xem trước bằng URI local. URI local **không phải** `mediaId` để gửi vào API.

## 3. Chuỗi API lưu hồ sơ

Các thao tác ghi trên cùng một application chạy **tuần tự**. Luôn dùng `id` và `revision` từ response mới nhất; không tự cộng `revision`. API Seller trả envelope `{success, code, message, data}`; các ví dụ dưới chỉ thể hiện phần body hoặc `data` liên quan.

| Thứ tự | API | Request chính / dữ liệu cần giữ |
| --- | --- | --- |
| 1 | `POST /seller/applications` | `{ "shopName": "Nông sản xanh" }` → `data.id`, `data.revision`, `status: DRAFT`. Nếu đã có hồ sơ mở, lấy chi tiết hồ sơ đó thay vì tạo thêm. |
| 2 | `PATCH /seller/applications/:id/shop` | Chỉ khi đổi tên shop của hồ sơ đã có: `{expectedRevision, name}` → Application mới. |
| 3 | `PATCH /seller/applications/:id/legal` | `{expectedRevision, legalType, legalInfo}` theo `INDIVIDUAL`, `HOUSEHOLD` hoặc `BUSINESS` → Application mới. Ngày không có giờ dùng `yyyy-MM-dd`. |
| 4 | **Upload và liên kết file** | Theo mục 4 → giữ `mediaId` cho từng loại giấy tờ. |
| 5 | `PATCH /seller/applications/:id/documents` | `{expectedRevision, documents:[{type,mediaIds}]}` → Application mới. Request **thay toàn bộ danh sách**, nên giữ cả file cũ chưa xóa. |
| 6 | `PATCH /seller/applications/:id/contact` | `{expectedRevision, source, contactName, email, phone, address, emailVerificationToken?}` → Application mới. Token lấy từ response OTP chung, gắn với email và thời hạn. |
| 7 | `GET /seller/applications/:id/validation` | Chỉ mở thao tác gửi khi `data.valid === true`; hiển thị `errors` ở đúng bước/trường nếu sai. |
| 8 | `POST /seller/applications/:id/submit` | `{expectedRevision, termsAcceptance:{accepted:true,termsVersion,privacyPolicyVersion}}` → Application `SUBMITTED`. Phiên bản điều khoản lấy từ config. |

Với `CONTINUE_APPLICATION`/`UPDATE_APPLICATION`, bắt đầu từ `GET /seller/applications/:id` để điền lại form, giấy tờ và lấy `revision`. Chỉ lưu các phần đã sửa; trước khi submit vẫn gọi validation.

## 4. Upload giấy tờ

### Luồng khuyến nghị: đã tạo application

Giấy tờ Seller dùng **`purpose=document`, `visibility=private`**. Trong luồng này server thực hiện cả upload, ký receipt và liên kết; app chỉ nhận kết quả đã liên kết rồi lưu nhóm giấy tờ.

```mermaid
sequenceDiagram
    participant App as App Expo
    participant Server as Server upload mobile
    participant API as Seller API
    participant Media as Dịch vụ media
    App->>API: Tạo hoặc lấy application
    API-->>App: Application và revision
    App->>Server: Bearer Storefront + applicationId + file
    Server->>API: POST applications/:id/media-access {}
    API-->>Server: applicationId, revision, authorized
    Server->>Media: POST /media/upload/token
    Media-->>Server: Token upload
    Server->>Media: POST /media/upload?purpose=document&visibility=private
    Media-->>Server: Media đã ready và mediaId
    Server->>Server: Ký receipt theo applicationId và mediaId
    Server->>API: POST applications/:id/media-links
    API-->>Server: id, revision
    Server-->>App: mediaId và metadata đã liên kết
    App->>API: PATCH applications/:id/documents
    API-->>App: Application mới
```

| Thứ tự | Bên gọi | API / thao tác |
| --- | --- | --- |
| 1 | App | Tạo `POST /seller/applications` hoặc lấy `GET /seller/applications/:id`; giữ ID và revision. |
| 2 | App | Gửi file tới endpoint upload mobile bằng Bearer Storefront. Endpoint này còn cần backend bổ sung. |
| 3 | Server upload | `POST /seller/applications/:id/media-access` với `{}` để kiểm tra quyền upload và lấy revision. |
| 4 | Server upload | `POST /media/upload/token` bằng media client credentials trên server. |
| 5 | Server upload | `POST /media/upload?purpose=document&visibility=private`; FormData chứa `file`, dùng token upload từ bước 4. |
| 6 | Server upload | Kiểm tra media đã `ready`, đúng purpose/visibility; ký HMAC-SHA256 dạng hex bằng `SELLER_MEDIA_LINK_SECRET` với nội dung `${applicationId}:${mediaId}`. Đây là xử lý nội bộ, không gọi API. |
| 7 | Server upload | `POST /seller/applications/:id/media-links` với `{expectedRevision, mediaId, receipt}`. |
| 8 | Server upload | Chỉ trả thành công cho app sau khi liên kết thành công; trả `mediaId`, MIME, tên file, kích thước và revision. |
| 9 | App | Khi có đủ ID, gọi `PATCH /seller/applications/:id/documents` để lưu toàn bộ danh sách giấy tờ muốn giữ. |

Lặp bước 2–8 cho từng file. `media-access` trả `{applicationId, revision, authorized:true, mediaPurpose?}`; purpose của giấy tờ đã được xác nhận là `document`. Server kiểm tra quyền sở hữu hồ sơ qua phiên đăng nhập, không tin userId do app tự gửi.

Request tối thiểu của endpoint upload mobile là `multipart/form-data` với field `file`, ngữ cảnh `applicationId` và Bearer Storefront. **Path, vị trí truyền applicationId và response chính thức chưa được backend cung cấp.** Route upload web hiện dùng cookie nên app không thể giả định gọi được bằng Bearer. Ví dụ dưới là response đề xuất cho endpoint mobile, không phải contract đã triển khai:

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Success",
  "data": {
    "mediaId": "65f000000000000000000003",
    "originalName": "cccd-mat-truoc.jpg",
    "mimeType": "image/jpeg",
    "sizeBytes": 245760,
    "revision": 2
  }
}
```

Ở bước 7, **server** gửi body sau tới `POST /seller/applications/:id/media-links`. Receipt là chuỗi hex 64 ký tự do server tạo; placeholder trong ví dụ không phải chữ ký thật.

```json
{
  "expectedRevision": 2,
  "mediaId": "65f000000000000000000003",
  "receipt": "<receipt-64-hex-do-server-tra-ve>"
}
```

Response `data` của `media-links` là `{id, revision}`. Lệnh này không tăng revision và **chưa** đưa file vào `documents`. App không gọi lại `media-links` vì server đã liên kết. Sau khi có đủ ID, app gửi body sau tới `PATCH /seller/applications/:id/documents`; dùng revision mới nhất thay cho số minh họa:

```json
{
  "expectedRevision": 2,
  "documents": [
    { "type": "IDENTITY_FRONT", "mediaIds": ["65f000000000000000000003"] },
    { "type": "IDENTITY_BACK", "mediaIds": ["65f000000000000000000004"] },
    { "type": "HOUSEHOLD_REGISTRATION", "mediaIds": ["65f000000000000000000005"] }
  ]
}
```

`PATCH documents` thay toàn bộ danh sách và trả Application mới; giữ lại các ID cũ chưa xóa và lấy revision từ response cho thao tác tiếp theo. Với Doanh nghiệp, dùng `BUSINESS_REGISTRATION`; với Cá nhân, bỏ nhóm giấy đăng ký. Giấy đăng ký nhận 1–3 file, các nhóm CCCD nhận một file mỗi nhóm. Giới hạn từ config hiện là 10 MiB (`10485760` byte); CCCD chỉ nhận JPEG/PNG/WebP, giấy đăng ký nhận thêm PDF. App và server đều phải kiểm tra lại.

### Nếu upload trước khi tạo application

App gửi file tới endpoint upload đăng ký dành cho mobile (chưa có contract chính thức). Server gọi `POST /seller/registration/media-access` để lấy userId từ phiên, xin token upload và upload với `purpose=document`, `visibility=private`. Sau khi kiểm tra media, server ký HMAC-SHA256 dạng hex với nội dung `seller-registration:${userId}:${mediaId}` rồi trả `{mediaId,receipt}` cùng metadata cho app.

App gửi các cặp này trong `POST /seller/applications` qua `uploads`. Nếu application đã được tạo sau khi upload mà chưa gắn file, app gọi `POST /seller/applications/:id/registration-media` với `{expectedRevision,uploads}` trước `PATCH documents`. Liên kết này không tăng revision, không tự gán nhóm giấy tờ. Receipt đăng ký **khác** receipt cho `media-links`; app chỉ chuyển tiếp receipt và không tự ký hoặc dùng lẫn hai loại.

Giấy tờ private đã lưu cần endpoint xem file có kiểm tra quyền. Không tạo URL public từ `mediaId`; file local chỉ dùng để xem trước trước khi lưu.

## 5. OTP và các trạng thái lỗi

UI hiện dùng `POST /email/send-otp` và `POST /email/verify-otp` với `purpose: SELLER_CONTACT`, `requestId` và mã OTP khi chọn email khác. Xác minh thành công thì ẩn ô OTP; đổi email hoặc đổi chế độ liên hệ sẽ xóa trạng thái xác minh. API OTP theo application (`/seller/applications/:id/contact/otp/*`) là contract khác, dùng `challengeId` và `expectedRevision`; không trộn `requestId` của luồng hiện tại với `challengeId`.

- `APPLICATION_REVISION_CONFLICT`: tải lại application và `revision`, tránh thử lại mù hoặc ghi đè thay đổi mới.
- `APPLICATION_NOT_EDITABLE`: dừng upload/lưu, lấy lại `onboarding/status` để điều hướng theo trạng thái mới.
- File sai MIME, quá kích thước hoặc upload lỗi: hiện lỗi tại file, cho chọn lại; không coi file local là đã liên kết.
- Upload thành công nhưng `PATCH documents` thất bại: giữ hồ sơ ở trạng thái chưa hoàn tất; tải lại detail trước khi thử lưu lại.
- `validation.valid === false`: hiển thị lỗi theo `step`/`fieldPath`, không gọi submit.
- Chỉ hiện màn gửi thành công sau khi API submit trả application `SUBMITTED`; `SUBMITTED` chưa đồng nghĩa Seller đã `ACTIVE`.

Secret ký receipt và media client secret chỉ ở server, không đặt trong `EXPO_PUBLIC_*` hoặc mã app. Backend cần cung cấp endpoint upload Bearer và endpoint xem file private cùng request/response chính thức trước khi nối toàn bộ luồng.

## 6. Lỗi theo từng API

Nguồn đối chiếu: bảng lỗi Storefront trong `seller-api-tham-chieu.md` và mục 9 của `huong-dan-tich-hop-web-app.md` do người dùng cung cấp. HTTP status và mã lỗi bên dưới lấy từ tài liệu; cột xử lý là hướng dẫn tích hợp app/server. Bao gồm API đăng ký và các API trạng thái/cập nhật Seller liên quan; không bao gồm API Admin.

### Quy tắc xử lý chung

- Chuẩn hóa lỗi về `{status,code,message,details,requestId,retryAfter?}`. Ưu tiên `error.code`, sau đó `errorCode` hoặc `code`; details có thể nằm ở `error.details` hoặc `details`.
- `requestId` của lỗi dùng để truy vết, không dùng thay `requestId` xác minh OTP.
- Lỗi mạng/timeout không đồng nghĩa server chưa ghi dữ liệu. Giữ form, đọc lại detail/status trước khi thử lại thao tác tạo, lưu hoặc submit; không tự phát lại hàng loạt mutation. Không hiển thị thành công khi chưa xác nhận kết quả.
- Với `401`, tính năng dùng cơ chế phiên của lớp HTTP chung. Không tự triển khai refresh riêng trong hook Seller.
- API validation có thể trả HTTP 200 với `valid:false`: đây là lỗi dữ liệu nghiệp vụ, vẫn phải map `errors[]` vào form và chặn submit.
- Các lỗi xảy ra trong bước server upload phải được server trả về theo contract lỗi đã thống nhất. App không nhận một kết quả upload thành công nếu bước liên kết thất bại.

### GET /seller/onboarding/status

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 403 | `SELLER_ACCESS_DENIED` | Seller/membership/hồ sơ liên kết không hợp lệ. | Tải lại onboarding/status, khóa thao tác không còn quyền; không tự tạo hồ sơ khác. |

### GET /seller/onboarding/config

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |

### POST /seller/applications

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Tên/body sai. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 409 | `SELLER_ALREADY_EXISTS` | Đã có Seller. | Tải lại onboarding/status và dùng nextAction để mở đúng màn hình. |
| 409 | `APPLICATION_ALREADY_EXISTS` | Đã có hồ sơ mở hoặc unique conflict. | Tải lại onboarding/status, lấy application.id và mở hồ sơ hiện có. |
| 409 | `REAPPLICATION_NOT_ALLOWED` | Đăng ký lại chưa được bật. | Dừng tạo mới; cập nhật trạng thái và thông báo chưa được đăng ký lại. |
| 400 | `INVALID_MEDIA` | Sai purpose, visibility, MIME, dung lượng hoặc ownership. | Hiện lỗi tại giấy tờ/ảnh; kiểm tra định dạng, quyền sở hữu và liên kết trước khi lưu lại. |
| 403 | `INVALID_MEDIA_RECEIPT` | Receipt sai; upload lại qua BFF đúng luồng. | Cho upload lại qua server đúng ngữ cảnh; app không tự ký hoặc thay receipt. |
| 503 | `SELLER_MEDIA_UNAVAILABLE` | Chưa cấu hình khóa liên kết media. | Thông báo dịch vụ tệp chưa sẵn sàng; backend kiểm tra cấu hình ký/liên kết media. |

### GET /seller/applications

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 400 | `VALIDATION_ERROR` | Sai page/limit hoặc query ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |

### GET /seller/applications/:id

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |

### PATCH /seller/applications/:id/shop

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 409 | `APPLICATION_NOT_EDITABLE` | Chỉ sửa DRAFT hoặc CHANGES_REQUIRED. | Chuyển hồ sơ sang chỉ đọc, tải lại detail/status; không gửi tiếp các lệnh lưu. |
| 409 | `APPLICATION_REVISION_CONFLICT` | Tải lại detail và dùng revision mới, không retry mù. | Tải detail mới, giữ input để đối chiếu; dùng revision mới sau khi giải quyết khác biệt. |
| 503 | `SELLER_TRANSACTION_REQUIRED` | Môi trường chưa hỗ trợ transaction yêu cầu. | Thông báo chưa thể lưu; backend cần cấu hình môi trường hỗ trợ transaction. |

### PATCH /seller/applications/:id/legal

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 409 | `APPLICATION_NOT_EDITABLE` | Chỉ sửa DRAFT hoặc CHANGES_REQUIRED. | Chuyển hồ sơ sang chỉ đọc, tải lại detail/status; không gửi tiếp các lệnh lưu. |
| 409 | `APPLICATION_REVISION_CONFLICT` | Tải lại detail và dùng revision mới, không retry mù. | Tải detail mới, giữ input để đối chiếu; dùng revision mới sau khi giải quyết khác biệt. |
| 503 | `SELLER_TRANSACTION_REQUIRED` | Môi trường chưa hỗ trợ transaction yêu cầu. | Thông báo chưa thể lưu; backend cần cấu hình môi trường hỗ trợ transaction. |
| 400 | `INVALID_LEGAL_TYPE` | Loại hình không được hỗ trợ. | Tải lại config và yêu cầu chọn legalType được hỗ trợ. |

### PATCH /seller/applications/:id/documents

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 409 | `APPLICATION_NOT_EDITABLE` | Chỉ sửa DRAFT hoặc CHANGES_REQUIRED. | Chuyển hồ sơ sang chỉ đọc, tải lại detail/status; không gửi tiếp các lệnh lưu. |
| 409 | `APPLICATION_REVISION_CONFLICT` | Tải lại detail và dùng revision mới, không retry mù. | Tải detail mới, giữ input để đối chiếu; dùng revision mới sau khi giải quyết khác biệt. |
| 503 | `SELLER_TRANSACTION_REQUIRED` | Môi trường chưa hỗ trợ transaction yêu cầu. | Thông báo chưa thể lưu; backend cần cấu hình môi trường hỗ trợ transaction. |
| 400 | `INVALID_MEDIA` | Danh sách/file không hợp lệ hoặc chưa liên kết. | Hiện lỗi tại giấy tờ/ảnh; kiểm tra định dạng, quyền sở hữu và liên kết trước khi lưu lại. |

### PATCH /seller/applications/:id/contact

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 409 | `APPLICATION_NOT_EDITABLE` | Chỉ sửa DRAFT hoặc CHANGES_REQUIRED. | Chuyển hồ sơ sang chỉ đọc, tải lại detail/status; không gửi tiếp các lệnh lưu. |
| 409 | `APPLICATION_REVISION_CONFLICT` | Tải lại detail và dùng revision mới, không retry mù. | Tải detail mới, giữ input để đối chiếu; dùng revision mới sau khi giải quyết khác biệt. |
| 503 | `SELLER_TRANSACTION_REQUIRED` | Môi trường chưa hỗ trợ transaction yêu cầu. | Thông báo chưa thể lưu; backend cần cấu hình môi trường hỗ trợ transaction. |
| 422 | `CONTACT_EMAIL_NOT_VERIFIED` | Thiếu/sai token email hoặc email không khớp. | Kiểm tra email/token; yêu cầu xác minh lại khi cần rồi mới lưu liên hệ. |

### GET /seller/applications/:id/validation

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |

### POST /seller/applications/:id/submit

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 409 | `APPLICATION_NOT_EDITABLE` | Chỉ sửa DRAFT hoặc CHANGES_REQUIRED. | Chuyển hồ sơ sang chỉ đọc, tải lại detail/status; không gửi tiếp các lệnh lưu. |
| 409 | `APPLICATION_REVISION_CONFLICT` | Tải lại detail và dùng revision mới, không retry mù. | Tải detail mới, giữ input để đối chiếu; dùng revision mới sau khi giải quyết khác biệt. |
| 503 | `SELLER_TRANSACTION_REQUIRED` | Môi trường chưa hỗ trợ transaction yêu cầu. | Thông báo chưa thể lưu; backend cần cấu hình môi trường hỗ trợ transaction. |
| 400 | `TERMS_NOT_ACCEPTED` | accepted phải true. | Yêu cầu người dùng đồng ý điều khoản; không tự đặt accepted=true. |
| 400 | `TERMS_VERSION_OUTDATED` | Tải config và chấp nhận phiên bản mới. | Tải lại config, hiển thị điều khoản mới và yêu cầu đồng ý lại trước khi submit. |
| 422 | `APPLICATION_INCOMPLETE` | error.details chứa valid/completedSteps/errors để focus đúng trường. | Đọc details.errors, map step/fieldPath, cuộn và focus lỗi đầu; chặn submit. |
| 400 | `INVALID_MEDIA` | Tài liệu không còn hợp lệ. | Hiện lỗi tại giấy tờ/ảnh; kiểm tra định dạng, quyền sở hữu và liên kết trước khi lưu lại. |
| 409 | `SELLER_ALREADY_EXISTS` | Đã có Seller khác với luồng hồ sơ mới. | Tải lại onboarding/status và dùng nextAction để mở đúng màn hình. |

### POST /seller/applications/:id/cancel

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 409 | `APPLICATION_REVISION_CONFLICT` | Revision cũ. | Tải detail mới, giữ input để đối chiếu; dùng revision mới sau khi giải quyết khác biệt. |
| 409 | `INVALID_STATUS_TRANSITION` | Chỉ DRAFT/SUBMITTED/CHANGES_REQUIRED. | Tải lại detail/status; cập nhật nút hành động theo trạng thái mới, không tự thử lại. |

### POST /seller/applications/:id/reopen

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 409 | `APPLICATION_REVISION_CONFLICT` | Revision cũ. | Tải detail mới, giữ input để đối chiếu; dùng revision mới sau khi giải quyết khác biệt. |
| 409 | `INVALID_STATUS_TRANSITION` | Đã được Admin tiếp nhận hoặc không còn SUBMITTED. | Tải lại detail/status; cập nhật nút hành động theo trạng thái mới, không tự thử lại. |

### POST /seller/applications/:id/profile-update

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 409 | `APPLICATION_REVISION_CONFLICT` | Revision cũ. | Tải detail mới, giữ input để đối chiếu; dùng revision mới sau khi giải quyết khác biệt. |
| 409 | `INVALID_STATUS_TRANSITION` | Cần APPROVED hoặc bản thay thế REJECTED. | Tải lại detail/status; cập nhật nút hành động theo trạng thái mới, không tự thử lại. |
| 403 | `SELLER_ACCESS_DENIED` | Shop không ACTIVE hoặc ownership không hợp lệ. | Tải lại onboarding/status, khóa thao tác không còn quyền; không tự tạo hồ sơ khác. |

### POST /seller/applications/:id/contact/otp/send

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 409 | `APPLICATION_NOT_EDITABLE` | Chỉ sửa DRAFT hoặc CHANGES_REQUIRED. | Chuyển hồ sơ sang chỉ đọc, tải lại detail/status; không gửi tiếp các lệnh lưu. |
| 409 | `APPLICATION_REVISION_CONFLICT` | Tải lại detail và dùng revision mới, không retry mù. | Tải detail mới, giữ input để đối chiếu; dùng revision mới sau khi giải quyết khác biệt. |
| 503 | `SELLER_TRANSACTION_REQUIRED` | Môi trường chưa hỗ trợ transaction yêu cầu. | Thông báo chưa thể lưu; backend cần cấu hình môi trường hỗ trợ transaction. |
| 400 | `CONTACT_DESTINATION_CHANGED` | Lưu liên hệ trước khi gửi OTP. | Đối chiếu và lưu liên hệ hiện tại trước khi gửi challenge mới; bỏ challenge cũ. |
| 429 | `OTP_RESEND_COOLDOWN` | Đợi error.details.resendAt. | Đếm ngược tới error.details.resendAt; khóa nút gửi lại trong thời gian chờ. |
| 429 | `OTP_RATE_LIMITED` | Vượt 10 lần gửi challenge. | Dừng gửi lặp; hiển thị giới hạn và thời gian chờ nếu API cung cấp. |
| 503 | `SELLER_SMS_UNAVAILABLE` | Chưa có SMS OTP. | Không cho tiếp tục OTP điện thoại; kiểm tra phoneOtpAvailable trong config. |
| 503 | `SELLER_OTP_UNAVAILABLE` | Thiếu cấu hình OTP. | Thông báo xác minh tạm thời chưa khả dụng; backend kiểm tra cấu hình OTP. |
| 503 | `OTP_DELIVERY_FAILED` | Không gửi được email. | Giữ email và form; báo chưa gửi được mã, cho thử lại theo cooldown của API. |

### POST /seller/applications/:id/contact/otp/verify

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 409 | `APPLICATION_NOT_EDITABLE` | Chỉ sửa DRAFT hoặc CHANGES_REQUIRED. | Chuyển hồ sơ sang chỉ đọc, tải lại detail/status; không gửi tiếp các lệnh lưu. |
| 409 | `APPLICATION_REVISION_CONFLICT` | Tải lại detail và dùng revision mới, không retry mù. | Tải detail mới, giữ input để đối chiếu; dùng revision mới sau khi giải quyết khác biệt. |
| 503 | `SELLER_TRANSACTION_REQUIRED` | Môi trường chưa hỗ trợ transaction yêu cầu. | Thông báo chưa thể lưu; backend cần cấu hình môi trường hỗ trợ transaction. |
| 400 | `OTP_INVALID` | Sai/hết hạn/đã dùng hoặc quá số lần thử. | Hiện lỗi ở ô OTP; cho nhập lại hoặc gửi mã mới khi đủ điều kiện. |
| 400 | `CONTACT_DESTINATION_CHANGED` | Liên hệ đã đổi. | Đối chiếu và lưu liên hệ hiện tại trước khi gửi challenge mới; bỏ challenge cũ. |

### POST /seller/registration/media-access

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 403 | `SELLER_ACCESS_DENIED` | Tài khoản không ACTIVE. | Tải lại onboarding/status, khóa thao tác không còn quyền; không tự tạo hồ sơ khác. |

### POST /seller/applications/:id/registration-media

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 409 | `APPLICATION_NOT_EDITABLE` | Chỉ sửa DRAFT hoặc CHANGES_REQUIRED. | Chuyển hồ sơ sang chỉ đọc, tải lại detail/status; không gửi tiếp các lệnh lưu. |
| 409 | `APPLICATION_REVISION_CONFLICT` | Tải lại detail và dùng revision mới, không retry mù. | Tải detail mới, giữ input để đối chiếu; dùng revision mới sau khi giải quyết khác biệt. |
| 503 | `SELLER_TRANSACTION_REQUIRED` | Môi trường chưa hỗ trợ transaction yêu cầu. | Thông báo chưa thể lưu; backend cần cấu hình môi trường hỗ trợ transaction. |
| 400 | `INVALID_MEDIA` | Sai purpose, visibility, MIME, dung lượng hoặc ownership. | Hiện lỗi tại giấy tờ/ảnh; kiểm tra định dạng, quyền sở hữu và liên kết trước khi lưu lại. |
| 403 | `INVALID_MEDIA_RECEIPT` | Receipt sai; upload lại qua BFF đúng luồng. | Cho upload lại qua server đúng ngữ cảnh; app không tự ký hoặc thay receipt. |
| 503 | `SELLER_MEDIA_UNAVAILABLE` | Chưa cấu hình khóa liên kết media. | Thông báo dịch vụ tệp chưa sẵn sàng; backend kiểm tra cấu hình ký/liên kết media. |

### POST /seller/applications/:id/media-access

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 404 | `MEDIA_NOT_FOUND` | File không thuộc documents hiện tại hoặc không private/ready. | Hiện file không khả dụng, tải lại hồ sơ; không dựng URL public để bỏ qua kiểm tra quyền. |
| 409 | `APPLICATION_NOT_EDITABLE` | Upload không có mediaId yêu cầu hồ sơ chỉnh sửa được. | Chuyển hồ sơ sang chỉ đọc, tải lại detail/status; không gửi tiếp các lệnh lưu. |

### POST /seller/applications/:id/media-links

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `VALIDATION_ERROR` | Sai định dạng ID/body/revision hoặc trường ngoài allowlist. | Hiển thị lỗi cạnh trường khi details có chỉ dẫn; kiểm tra ID, body và các trường được phép. |
| 404 | `APPLICATION_NOT_FOUND` | Không có hồ sơ thuộc người dùng hiện tại. | Dừng lưu theo ID cũ; tải lại onboarding/status để xác định hồ sơ hiện tại. |
| 409 | `APPLICATION_NOT_EDITABLE` | Chỉ sửa DRAFT hoặc CHANGES_REQUIRED. | Chuyển hồ sơ sang chỉ đọc, tải lại detail/status; không gửi tiếp các lệnh lưu. |
| 409 | `APPLICATION_REVISION_CONFLICT` | Tải lại detail và dùng revision mới, không retry mù. | Tải detail mới, giữ input để đối chiếu; dùng revision mới sau khi giải quyết khác biệt. |
| 503 | `SELLER_TRANSACTION_REQUIRED` | Môi trường chưa hỗ trợ transaction yêu cầu. | Thông báo chưa thể lưu; backend cần cấu hình môi trường hỗ trợ transaction. |
| 400 | `INVALID_MEDIA` | Sai purpose, visibility, MIME, dung lượng hoặc ownership. | Hiện lỗi tại giấy tờ/ảnh; kiểm tra định dạng, quyền sở hữu và liên kết trước khi lưu lại. |
| 403 | `INVALID_MEDIA_RECEIPT` | Receipt sai; upload lại qua BFF đúng luồng. | Cho upload lại qua server đúng ngữ cảnh; app không tự ký hoặc thay receipt. |
| 503 | `SELLER_MEDIA_UNAVAILABLE` | Chưa cấu hình khóa liên kết media. | Thông báo dịch vụ tệp chưa sẵn sàng; backend kiểm tra cấu hình ký/liên kết media. |

### GET /seller/me

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 403 | `SELLER_ACCESS_DENIED` | Chưa có Seller/OWNER/application hợp lệ. | Tải lại onboarding/status, khóa thao tác không còn quyền; không tự tạo hồ sơ khác. |

### POST /seller/me/media-access

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 403 | `SELLER_NOT_ACTIVE` | Shop bị đình chỉ. | Tải lại onboarding/status và khóa thao tác yêu cầu Seller ACTIVE. |
| 403 | `SELLER_ACCESS_DENIED` | Không có quyền OWNER. | Tải lại onboarding/status, khóa thao tác không còn quyền; không tự tạo hồ sơ khác. |

### POST /seller/me/media-links

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `INVALID_MEDIA` | Sai purpose, visibility, MIME, dung lượng hoặc ownership. | Hiện lỗi tại giấy tờ/ảnh; kiểm tra định dạng, quyền sở hữu và liên kết trước khi lưu lại. |
| 403 | `INVALID_MEDIA_RECEIPT` | Receipt sai; upload lại qua BFF đúng luồng. | Cho upload lại qua server đúng ngữ cảnh; app không tự ký hoặc thay receipt. |
| 503 | `SELLER_MEDIA_UNAVAILABLE` | Chưa cấu hình khóa liên kết media. | Thông báo dịch vụ tệp chưa sẵn sàng; backend kiểm tra cấu hình ký/liên kết media. |
| 403 | `SELLER_NOT_ACTIVE` | Shop không ACTIVE. | Tải lại onboarding/status và khóa thao tác yêu cầu Seller ACTIVE. |
| 409 | `SELLER_SHOP_MEDIA_LOCKED` | Application chưa APPROVED, gồm lúc đang sửa hồ sơ thay thế. | Tải lại trạng thái hồ sơ; chờ giải quyết hồ sơ cập nhật trước khi đổi ảnh shop. |
| 409 | `SELLER_SHOP_MEDIA_REVISION_CONFLICT` | Lấy revision mới qua media-access. | Lấy ngữ cảnh và revision mới qua /seller/me/media-access trước khi liên kết lại. |

### PATCH /seller/me/shop

| HTTP | Mã lỗi | Ý nghĩa theo tài liệu | Xử lý app/server |
| --- | --- | --- | --- |
| 401 | `INVALID_SESSION` | Phiên thiếu/hết hạn/bị thu hồi; refresh có kiểm soát hoặc đăng nhập lại. | Để lớp HTTP chung xử lý refresh; nếu không khôi phục được phiên thì yêu cầu đăng nhập lại. |
| 429 | `SELLER_RATE_LIMITED` | Vượt giới hạn thao tác Seller; chờ trước khi thử lại. | Chờ Retry-After nếu có; khóa nút gửi lặp trong thời gian chờ. |
| 400 | `INVALID_MEDIA` | File sai purpose/visibility/ownership hoặc chưa liên kết. | Hiện lỗi tại giấy tờ/ảnh; kiểm tra định dạng, quyền sở hữu và liên kết trước khi lưu lại. |
| 403 | `SELLER_NOT_ACTIVE` | Shop không ACTIVE. | Tải lại onboarding/status và khóa thao tác yêu cầu Seller ACTIVE. |
| 403 | `SELLER_ACCESS_DENIED` | Không có OWNER hợp lệ. | Tải lại onboarding/status, khóa thao tác không còn quyền; không tự tạo hồ sơ khác. |

### POST /email/send-otp và POST /email/verify-otp

Đây là hai API OTP chung mà UI hiện dùng với `purpose: SELLER_CONTACT`. Hai tài liệu hiện có chưa liệt kê đầy đủ HTTP status/mã lỗi riêng của chúng; bảng lỗi của `/seller/applications/:id/contact/otp/*` phía trên không được áp dụng mặc định cho hai endpoint này.

| API | Xử lý khi lỗi |
| --- | --- |
| `POST /email/send-otp` | Giữ email và form; hiển thị lỗi tại email/nút gửi. Nếu phản hồi có giới hạn gửi lại thì chờ theo thông tin API, không tự đặt thời gian giả định. Không đánh dấu đã gửi hoặc đã xác minh khi request thất bại. |
| `POST /email/verify-otp` | Giữ trạng thái chưa xác minh và chặn bước tiếp theo; lỗi mã sai/hết hạn hiển thị ở ô OTP. Đổi email thì bỏ challenge và trạng thái xác minh cũ. |

Cần đối chiếu bảng lỗi của `storefront-api-tham-chieu.md` (được hướng dẫn tích hợp tham chiếu) để bổ sung mã lỗi/HTTP chính thức cho hai API này.

### POST /media/upload/token, POST /media/upload và endpoint mobile

| API / dịch vụ | Thông tin lỗi đã có và cách xử lý |
| --- | --- |
| `POST /media/upload/token` | Chưa có bảng mã lỗi riêng trong hai tài liệu. Server xử lý lỗi xin token, không tiếp tục upload khi chưa có token; không trả credentials hoặc token upload trong thông báo lỗi cho app. |
| `POST /media/upload` | Hướng dẫn ghi upload trực tiếp có thể trả `HTTP_ERROR` với định danh media trong message; không mặc định dùng cùng envelope lỗi Seller. Server cần chuẩn hóa theo contract Media Upload API trước khi trả cho app. |
| Endpoint upload mobile (chưa có contract) | Phải phản ánh lỗi kiểm tra quyền, upload và liên kết tương ứng. Không tự gán HTTP status/mã lỗi mới khi backend chưa xác nhận. |
| Endpoint xem file private mobile (chưa có contract) | Chặn xem nếu kiểm tra quyền thất bại; tham chiếu lỗi của `media-access`. Khi đọc file thất bại, giữ thông tin hồ sơ và hiện lỗi tại preview, không chuyển sang URL public. |

Hướng dẫn tích hợp có nêu `INVALID_MEDIA`, `MEDIA_FILE_TOO_LARGE`, `MEDIA_IMAGE_TOO_SMALL` qua BFF: hiển thị lỗi ở file và cho chọn lại, không gắn ID chưa upload/link thành công. Tài liệu không gán HTTP status riêng cho hai mã cuối; `MEDIA_IMAGE_TOO_SMALL` không có nghĩa giấy tờ Seller phải áp dụng kích thước tối thiểu của ảnh sản phẩm. Cần tài liệu `media-upload-api.md` và contract endpoint mobile để bổ sung bảng lỗi chính thức.

