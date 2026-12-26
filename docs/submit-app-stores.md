# Phát hành ADIGO lên Google Play và App Store

Tài liệu áp dụng cho project Expo trong `adigo-app` (SDK 58). Chạy mọi lệnh ở thư mục này. Quy trình dưới đây dùng EAS Build và EAS Submit; có thể thao tác từ Windows bằng Git Bash. Nếu PowerShell chặn `npm.ps1` hoặc `npx.ps1`, dùng `npm.cmd` và `npx.cmd`. Upload binary lên console chưa đồng nghĩa với app đã được phát hành công khai.

## 1. Trạng thái cấu hình hiện tại

| Mục | Giá trị trong repo | Cần xác nhận trước khi phát hành |
| --- | --- | --- |
| Tên và phiên bản | `ADIGO`, `1.0.0` trong `app.json` | Tên, icon, phiên bản hiển thị đúng với store listing |
| Android package / iOS bundle ID | `com.adigo.app` | Trùng tuyệt đối với app được tạo trên từng console; sau khi phát hành không đổi tùy tiện |
| Expo project ID | `c27653c9-e692-497d-9e87-f53437d7f6be` | Đăng nhập đúng tài khoản Expo có quyền với project |
| Build `production` | Android AAB, iOS store IPA, environment và channel `production` | Biến môi trường Production, signing và backend chạy thật |
| Version build | `appVersionSource: remote`, `autoIncrement: true` | Mỗi lần build mới phải có version code/build number tăng |
| Submit Android `production` | Track `production`, `releaseStatus: completed` | Chỉ chạy khi Play Console đã cho phép Production và muốn đưa bản đó lên track này |
| Submit iOS `production` | Chưa khai báo `ascAppId` | Có thể nhập tương tác; cần bổ sung ID thật nếu chạy không tương tác hoặc tự động |

`preview` tạo APK Android và bản iOS simulator; các bản đó không dùng để submit lên store. `google-services.json` và `GoogleService-Info.plist` là cấu hình Firebase của app, **khác** Google Service Account JSON để EAS Submit xác thực với Google Play.

## 2. Những thứ cần chuẩn bị

### Tài khoản, quyền và kỹ thuật

- Tài khoản Expo có quyền build project; tài khoản Google Play Developer có quyền quản lý app; tài khoản Apple Developer trả phí và quyền trên App Store Connect. Chấp nhận các thỏa thuận đang chờ trên hai console.
- Tạo app trên Google Play Console với package `com.adigo.app`. Tạo app record trên App Store Connect với bundle ID `com.adigo.app` và lấy **Apple ID** dạng số của app (`ascAppId`, không phải bundle ID).
- Android: EAS quản lý keystore ký app; bật Play App Signing theo hướng dẫn Play Console. Để dùng `eas submit`, tạo Google Service Account có quyền cần thiết trên Play Console, cấp quyền truy cập app, rồi gán JSON key cho package trong Expo Credentials bằng `npx eas-cli@latest credentials --platform android`. Không commit key vào Git.
- iOS: cấu hình distribution certificate và provisioning profile qua EAS khi build lần đầu. Khi submit tương tác, EAS có thể hướng dẫn thiết lập App Store Connect API key. Nếu dùng workflow/CI, cấu hình API key và `submit.production.ios.ascAppId` trước khi chạy không tương tác.
- Xác nhận hai file Firebase trong `app.json` tồn tại và thuộc đúng Android package/iOS bundle ID. Kiểm tra EAS environment `production`, nhất là API URL, upload URL, khóa dịch vụ công khai và `EXPO_PUBLIC_APP_ENV=production`. Mọi biến `EXPO_PUBLIC_*` được đóng vào app và **không được xem là bí mật**.
- Kiểm thử bản Production hoặc bản thử có cùng backend: đăng nhập/đăng ký, mã OTP, quyền camera/vị trí/ảnh, giỏ hàng, đặt hàng, thông báo, deeplink và tài khoản Seller nếu có. Chuẩn bị tài khoản demo hoạt động cùng hướng dẫn cho người duyệt nếu app cần đăng nhập.

### Nội dung và khai báo trên store

- Chuẩn bị tên, mô tả, danh mục, email hỗ trợ, website/chính sách quyền riêng tư công khai, icon, ảnh chụp màn hình thật và các tài sản hiển thị theo kích thước mà console yêu cầu. Hoàn thiện toàn bộ mục bắt buộc trong dashboard trước khi gửi duyệt.
- Google Play: hoàn thiện **App content** (Data safety, App access, content rating, target audience, ads và các khai báo áp dụng), store listing và yêu cầu target API đang được Play Console hiển thị. Khai báo dữ liệu thực tế của app và SDK bên thứ ba. Cung cấp hướng dẫn đăng nhập cho Google nếu app bị hạn chế truy cập.
- Apple: hoàn thiện **App Privacy**, privacy policy URL, mô tả, screenshots, tuổi phù hợp, thông tin liên hệ và **App Review Information** (tài khoản demo, các bước kiểm thử, ghi chú về quyền hoặc tính năng cần điều kiện đặc biệt). Xác nhận khai báo mã hóa: `ITSAppUsesNonExemptEncryption: false` trong `app.json` chỉ đúng khi việc sử dụng mã hóa của app thuộc trường hợp được miễn.
- Vì app có luồng tạo tài khoản, kiểm tra cách người dùng yêu cầu/xóa tài khoản và dữ liệu. Apple yêu cầu khởi tạo xóa tài khoản trong app; Google Play yêu cầu đường dẫn xóa tài khoản/dữ liệu trong khai báo theo chính sách hiện hành. Xác nhận luồng thực tế trước khi gửi duyệt.
- Với tài khoản Google Play **cá nhân** tạo sau 13/11/2023, Google hiện yêu cầu closed test với ít nhất 12 người tham gia liên tục 14 ngày, sau đó nộp yêu cầu mở quyền Production. Kiểm tra dashboard tài khoản để biết điều kiện áp dụng.

## 3. Chuẩn bị máy và kiểm tra dự án

```bash
cd adigo-app
npm ci
npx eas-cli@latest login
npx eas-cli@latest whoami
npm run lint
npx tsc --noEmit
npx expo-doctor
```

Nếu chạy từ thư mục `adigo-app` đang mở trong terminal, bỏ dòng `cd`. Kiểm tra biến trên Expo Dashboard cho environment `production`; nếu chỉ mới sửa file `.env.production` trên máy, đồng bộ theo [README, mục 8](../README.md#8-cấu-hình-biến-môi-trường). Chỉ chạy `npm run env:push:production` khi đã kiểm tra nội dung file local đúng cho Production. Không đưa file `.env.*` hay key vào Git.

## 4. Google Play: lần đầu và các lần sau

### Build AAB Production

```bash
npm run build:production -- --platform android
```

Đăng nhập Expo/Google khi CLI yêu cầu và để EAS tạo hoặc dùng keystore đã quản lý. Sau khi build xong, lấy AAB từ link build trên Expo Dashboard. **Không dùng APK Preview** để upload lên Google Play.

### Lần đầu: đưa lên Internal testing

Đường đi đơn giản nhất với cấu hình repo hiện tại là upload AAB **thủ công** trong Play Console: tạo app → **Test and release / Internal testing** → tạo release → upload AAB → hoàn tất các bước console yêu cầu → thêm tester. Cách này không cần Google Service Account cho lần upload đầu. Bản vẫn có thể ở trạng thái Draft cho đến khi hoàn tất setup/review của Google.

Nếu muốn dùng EAS Submit cho Internal testing, trước tiên phải cấu hình một submit profile có `android.track: "internal"` trong `eas.json` và chạy đúng profile đó. **Không** dùng `--profile production` cho mục đích này: profile hiện tại trỏ tới Production. Để chuyển sang Closed testing, tạo track và tester trong Play Console theo yêu cầu tài khoản, rồi upload/chuyển release theo hướng dẫn của console.

### Khi đã đủ điều kiện Production

Xác nhận store listing, khai báo, kiểm thử và quyền Production trong Play Console; gán Google Service Account key cho EAS. Sau đó:

```bash
npx eas-cli@latest submit --platform android --profile production
```

Chọn đúng AAB Production vừa build khi CLI hỏi. Theo dõi kết quả **submission** trên Expo Dashboard và trạng thái release/review/rollout trong Play Console. Lệnh này dùng `track: production` và `releaseStatus: completed` từ `eas.json`; không chạy thử tùy tiện. Sau khi đã phát hành, mỗi binary mới cần version code cao hơn và phải qua review/rollout theo Play Console.

Repo có `.eas/workflows/deploy-to-production.yml` chạy khi push `main` nếu workflow được kích hoạt và GitHub đã liên kết với Expo. Workflow Android có thể build rồi submit Production tự động. Xem [README, mục 20](../README.md#20-deploy-production-tự-động) trước khi bật/sử dụng.

## 5. Apple: TestFlight và App Store

### Build IPA Production

Tạo app record trong App Store Connect, kiểm tra bundle ID và quyền Apple Developer, rồi chạy:

```bash
npm run build:production -- --platform ios
```

EAS cloud build chạy được từ Windows; CLI sẽ hướng dẫn signing ở lần đầu. Sau khi build thành công:

```bash
npx eas-cli@latest submit --platform ios --profile production
```

Chọn đúng IPA Production và làm theo các bước xác thực. Nếu CLI yêu cầu App Store Connect app ID, lấy **Apple ID** dạng số ở **App Information** của app. Có thể điền sẵn vào `eas.json`:

```json
"submit": {
  "production": {
    "ios": { "ascAppId": "APPLE_ID_DANG_SO" }
  }
}
```

Đây là minh họa riêng cho khóa `ios`; khi chỉnh file thật phải **giữ** cấu hình `submit.production.android` đang có. Với CI/workflow không tương tác, thiết lập thêm App Store Connect API key được gán trên Expo hoặc các trường API key theo hướng dẫn Expo. Không commit `.p8`.

Sau khi Apple xử lý build, mở **App Store Connect → TestFlight**. Tạo nhóm internal tester và mời người kiểm thử; external testers có thể cần Beta App Review. TestFlight dùng chính IPA có `distribution: store` của profile Production. Xong kiểm thử, tại tab **App Store**, chọn build cho phiên bản, hoàn thiện metadata và **Submit for Review**. Theo dõi review, giải quyết yêu cầu của Apple và chọn cách phát hành sau khi được duyệt. `eas submit` chỉ tải binary lên App Store Connect, không tự gửi App Review hay phát hành công khai.

## 6. Lỗi thường gặp và cách kiểm tra

| Hiện tượng | Kiểm tra |
| --- | --- |
| Android báo thiếu key hoặc không có quyền | Google Service Account JSON đã gán trong Expo Credentials cho `com.adigo.app`, service account được cấp quyền app trong Play Console |
| Android không được phát hành Production | Track và quyền Production, các mục App content/store listing, điều kiện closed test nếu áp dụng; profile hiện chọn Production |
| Android báo trùng version code | Tạo build Production mới; kiểm tra remote version và `autoIncrement` trên EAS |
| iOS báo bundle ID/app không tìm thấy | App record, bundle ID `com.adigo.app`, team Apple, `ascAppId` dạng số |
| iOS lỗi signing/API key | Quyền Apple Developer, certificate/provisioning profile và App Store Connect API key/role |
| Build lên TestFlight nhưng chưa hiện App Store | Chờ xử lý build, chọn build trong phiên bản App Store và gửi App Review riêng |
| App bị từ chối review | Đọc lý do trong console, sửa metadata hoặc app, cung cấp tài khoản demo và gửi lại; nếu sửa native/code, tạo binary mới |

## Tài liệu chính thức

- Expo: [Submit Android](https://docs.expo.dev/submit/android/), [upload Android thủ công](https://docs.expo.dev/submit/android-manual/), [Submit iOS](https://docs.expo.dev/submit/ios/), [TestFlight](https://docs.expo.dev/submit/testflight/), [cấu hình `eas.json`](https://docs.expo.dev/submit/eas-json/).
- Google: [kiểm thử cho tài khoản cá nhân mới](https://support.google.com/googleplay/android-developer/answer/14151465), [App content](https://support.google.com/googleplay/android-developer/answer/9859455), [xóa tài khoản](https://support.google.com/googleplay/android-developer/answer/13327111).
- Apple: [chuẩn bị App Review](https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review/), [App Privacy](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/), [gửi App Review](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app), [xóa tài khoản](https://developer.apple.com/go/?id=ar-ad-support).
