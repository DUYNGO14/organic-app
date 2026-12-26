# ADIGO — Hướng dẫn cài đặt, chạy, build và bàn giao

Tài liệu dành cho người tiếp nhận dự án ADIGO, từ cài dependencies,
khôi phục cấu hình môi trường đến build, cài ứng dụng và phát hành OTA.
Các ví dụ trên Windows dùng Git Bash hoặc terminal của VS Code.

Để kiểm thử đầy đủ các native module như MMKV và Expo Maps, dùng
Development Build theo mục 14. Mục 7 và 9 hướng dẫn Expo Go cho các
chức năng tương thích. Tester cài bản Preview theo mục 15.

| Công việc | Phần cần đọc |
| --- | --- |
| Cài dự án trên máy mới | Mục 2–8 và 14 |
| Lấy hoặc đẩy ba file env | Mục 8 |
| Gửi app cho tester | Mục 15 |
| Build và đưa lên store | Mục 16 |
| Cập nhật JavaScript qua OTA | Mục 17 |
| Bàn giao cho người tiếp theo | Mục 18 |
| Deploy Production tự động từ main | Mục 20 |

## 1. Tổng quan công nghệ

Quy tắc import, public API và vị trí mã dùng chung: [Kiến trúc module — Đợt 1](docs/architecture.md).

- Expo SDK 58
- React Native 0.88, React 19, TypeScript
- Expo Router
- NativeWind 4 và Tailwind CSS 3
- Zustand
- TanStack Query và Axios
- React Hook Form và Zod
- FlashList, Expo Image, Lucide
- Expo SecureStore
- Gorhom Bottom Sheet, Reanimated và Gesture Handler

## 2. Yêu cầu môi trường

| Công cụ | Mục đích |
| --- | --- |
| Node.js 22 từ 22.13.0 | Chạy JavaScript/TypeScript, phù hợp engines của React Native trong dự án |
| npm | Quản lý dependencies |
| Git | Quản lý mã nguồn |
| VS Code | IDE phát triển |
| Android Studio | Quản lý Android Emulator |
| Expo Go | Chạy các chức năng tương thích Expo Go |

Để build cloud, cần tài khoản Expo có quyền truy cập project ADIGO.
Build cloud chạy được từ Windows. Android Studio phục vụ emulator hoặc
build Android local. iOS Simulator và build iOS local cần macOS với Xcode.
Build/cài iOS lên máy thật và phát hành cần quyền Apple Developer phù hợp.
Phát hành Android cần quyền Google Play Console.

Dự án sử dụng `package-lock.json`, vì vậy nên dùng npm để cài đặt
dependencies.

## 3. Clone hoặc mở dự án

Nếu chưa có source code, clone repository:

```bash
git clone https://github.com/DUYNGO14/organic-app.git adigo-app
cd adigo-app
```

Nếu source code đã có trên máy, mở Git Bash tại thư mục dự án. Ví dụ:

```bash
cd /d/organic/adigo-app
```

Mở dự án bằng VS Code:

```bash
code .
```

## 4. Cài đặt dependencies

Tại thư mục gốc dự án, chạy:

```bash
npm ci
```

Lệnh này cài đúng phiên bản trong `package-lock.json`. Kiểm tra Node và
npm bằng `node --version` và `npm --version` trước khi cài.

## 5. Cấu hình Android SDK cho Git Bash

Ví dụ Android SDK được cài tại:

```text
C:\Users\DELL\AppData\Local\Android\Sdk
```

Trong Git Bash, khai báo các biến môi trường:

```bash
export ANDROID_HOME="/c/Users/DELL/AppData/Local/Android/Sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
```

Kiểm tra ADB:

```bash
adb version
adb devices
```

Nếu emulator đang chạy, kết quả `adb devices` sẽ hiển thị một thiết bị
có trạng thái `device`, ví dụ:

```text
List of devices attached
emulator-5554    device
```

### Lưu cấu hình Git Bash vĩnh viễn

Để không phải nhập lại các lệnh `export` mỗi lần mở Git Bash:

```bash
echo 'export ANDROID_HOME="/c/Users/DELL/AppData/Local/Android/Sdk"' >> ~/.bashrc
echo 'export ANDROID_SDK_ROOT="$ANDROID_HOME"' >> ~/.bashrc
echo 'export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"' >> ~/.bashrc
```

Nạp lại cấu hình:

```bash
source ~/.bashrc
```

> Nếu Android SDK của bạn nằm ở vị trí khác, hãy thay đường dẫn ví dụ ở
> trên bằng đường dẫn thực tế.

## 6. Khởi động Android Emulator

1.  Mở Android Studio.
2.  Mở **Device Manager**.
3.  Tìm emulator cần sử dụng, ví dụ `Pixel_10`.
4.  Nhấn **Start** để khởi động máy ảo.
5.  Chờ Android khởi động hoàn tất.

Kiểm tra kết nối:

```bash
adb devices
```

Chỉ tiếp tục khi emulator xuất hiện với trạng thái `device`.

## 7. Cài đặt Expo Go

Cài ứng dụng Expo Go trên Android Emulator từ Google Play:

<https://play.google.com/store/apps/details?id=host.exp.exponent>

Mở Expo Go sau khi cài đặt.

**Lưu ý về tương thích:** Expo Go chỉ chạy được các native module đã
được tích hợp trong phiên bản Expo Go tương ứng. Nếu dự án dùng native
module không có sẵn trong Expo Go, cần dùng Development Build để kiểm
thử đầy đủ.

## 8. Cấu hình biến môi trường

### Chạy local bằng file cấu hình

Ba file cấu hình nằm tại thư mục gốc dự án. Máy mới clone repository
lấy chúng từ EAS bằng các lệnh pull bên dưới. Khi thiết lập EAS lần đầu,
tạo file theo mẫu trong mục này và điền giá trị backend cung cấp.

| File | Môi trường EAS | Mục đích |
| --- | --- | --- |
| `.env.development` | `development` | Chạy local và bản phát triển |
| `.env.preview` | `preview` | Bản kiểm thử nội bộ |
| `.env.production` | `production` | Bản phát hành |

Cả ba file dùng cùng tám tên biến được kiểm tra trong `src/config/env.ts`.
Mẫu tạo file mới bên dưới có URL và thông tin media để trống.
Đặt `EXPO_PUBLIC_APP_ENV` khớp môi trường của từng file.

```env
EXPO_PUBLIC_API_URL=
EXPO_PUBLIC_UPLOAD_URL=
EXPO_PUBLIC_APP_ENV=development
EXPO_PUBLIC_CATALOG_API_ENABLED=false
EXPO_PUBLIC_MEDIA_CLIENT_ANDROID=
EXPO_PUBLIC_MEDIA_CLIENT_IOS=
EXPO_PUBLIC_MEDIA_CLIENT_SECRET_ANDROID=
EXPO_PUBLIC_MEDIA_CLIENT_SECRET_IOS=
```

`EXPO_PUBLIC_UPLOAD_URL` là địa chỉ dịch vụ upload ảnh. Điền client ID
và client secret tương ứng cho cả Android và iOS để dùng upload ảnh đại
diện. Hai biến `EXPO_PUBLIC_MEDIA_CLIENT_SECRET_ANDROID` và
`EXPO_PUBLIC_MEDIA_CLIENT_SECRET_IOS` được giữ trong app theo yêu cầu
tích hợp backend hiện tại.

Ba file giá trị được loại khỏi Git và gói source gửi lên EAS qua
`.gitignore`. Máy mới có thể lấy lại các file bằng lệnh pull bên dưới.
Việc bỏ theo dõi file hiện tại chỉ áp dụng cho các commit tiếp theo,
lịch sử Git trước đó vẫn có thể chứa các giá trị cũ.

### Quản lý biến trên EAS

Đăng nhập và xác nhận project trước khi pull, push hoặc build.

```bash
npx eas-cli@latest login
npx eas-cli@latest whoami
npx eas-cli@latest project:info
```

Đối chiếu project ID `c27653c9-e692-497d-9e87-f53437d7f6be` với
`app.json`. Người mới cần được chủ dự án cấp quyền truy cập project.
Project đã liên kết EAS qua `extra.eas.projectId` trong `app.json`.

Mở trang Environment variables, chọn **Add Variables** để tạo thủ công
hoặc dùng các lệnh push bên dưới. Kiểm tra tên, giá trị, environment
và visibility của từng biến. Trang cấu hình của ADIGO nằm trên
[Expo Dashboard](https://expo.dev/accounts/duyngo14/projects/organic-corporate-app/environment-variables).

| Biến | Visibility trên EAS | Giá trị |
| --- | --- | --- |
| `EXPO_PUBLIC_API_URL` | Plain text | Base URL API của môi trường tương ứng |
| `EXPO_PUBLIC_UPLOAD_URL` | Plain text | URL dịch vụ upload của môi trường tương ứng |
| `EXPO_PUBLIC_APP_ENV` | Plain text | `development`, `preview` hoặc `production` |
| `EXPO_PUBLIC_CATALOG_API_ENABLED` | Plain text | `true` hoặc `false` |
| `EXPO_PUBLIC_MEDIA_CLIENT_ANDROID` | Sensitive | Client ID Android do backend cấp |
| `EXPO_PUBLIC_MEDIA_CLIENT_IOS` | Sensitive | Client ID iOS do backend cấp |
| `EXPO_PUBLIC_MEDIA_CLIENT_SECRET_ANDROID` | Sensitive | Client secret Android do backend cấp |
| `EXPO_PUBLIC_MEDIA_CLIENT_SECRET_IOS` | Sensitive | Client secret iOS do backend cấp |

EAS Sensitive che giá trị trong các giao diện/log thông thường và cho
phép CLI đọc khi pull hoặc xuất bản OTA. Tất cả giá trị `EXPO_PUBLIC_*`
được dùng trong code vẫn có thể đọc từ bản app. Chọn Sensitive cho hai
media secret để chúng dùng được trong cả Build và Update. Visibility
Secret chỉ đọc được trên máy chủ EAS Build.

Sau khi điền đủ giá trị trong file của môi trường cần dùng, chạy lệnh
push tương ứng và xem lại các thay đổi được CLI đề xuất trước khi xác
nhận. Sau khi nhập, kiểm tra visibility theo bảng trên trong Dashboard.

```bash
npm run env:push:development
npm run env:push:preview
npm run env:push:production
```

Điền cấu hình preview và production theo thông tin backend cho từng
môi trường. `staging` vẫn được `env.ts` chấp nhận để tương thích cấu
hình cũ. Tên môi trường EAS dùng trong dự án là `preview`.

### Đồng bộ từ EAS về máy

Sau khi đã tạo đủ biến trên EAS, chạy lệnh pull tương ứng để cập nhật
file của môi trường đó. CLI có thể yêu cầu xác nhận khi file đích đã
tồn tại.

```bash
npm run env:pull:development
npm run env:pull:preview
npm run env:pull:production
```

Mỗi lệnh pull ghi vào đúng file `.env.development`, `.env.preview`
hoặc `.env.production`.

Khi chạy `expo start`, thứ tự ưu tiên là `.env.development.local`,
`.env.local`, `.env.development`, `.env`. Khi export ở chế độ production,
Expo đọc `.env.production` cùng các file ghi đè chuẩn. Kiểm tra biến
ghi đè trong các file local và terminal, rồi reload toàn bộ ứng dụng
sau khi đổi giá trị.

Expo SDK 58 tự nạp các file chuẩn theo chế độ development/production.
File `.env.preview` được dùng để push/pull với môi trường EAS `preview`.
Để kiểm thử bản Preview, điền file này, chạy `npm run env:push:preview`,
rồi chạy `npm run build:preview`. Lệnh build lấy bộ biến `preview` trên EAS.

### Build và cập nhật OTA

`eas.json` ánh xạ ba profile build sang ba môi trường EAS cùng tên.
Các lệnh OTA chỉ rõ cả channel và environment để dùng cùng bộ cấu
hình với bản build tương ứng.

| Mục đích | Development | Preview | Production |
| --- | --- | --- | --- |
| Build | `npm run build:development` | `npm run build:preview` | `npm run build:production` |
| OTA | `npm run update:development` | `npm run update:preview` | `npm run update:production` |

Có thể thêm `-- --platform android` hoặc `-- --platform ios` vào lệnh
build. Với SDK 58, OTA yêu cầu `--environment` và dùng biến trên EAS,
bỏ qua các file `.env` local. Thay đổi giá trị trên EAS có hiệu lực
trong lần build hoặc OTA tiếp theo. Cần tạo đủ biến trên EAS trước
khi chạy các lệnh này.

Tham khảo [quản lý biến EAS](https://docs.expo.dev/eas/environment-variables/manage/),
[dùng trong Build và Update](https://docs.expo.dev/eas/environment-variables/usage/),
và [quy tắc nạp file local](https://docs.expo.dev/guides/environment-variables/).

Lưu ý:

- `EXPO_PUBLIC_API_URL` là base URL dùng chung cho API ADIGO.
- Access token và refresh token của người dùng tiếp tục được quản lý
  qua SecureStore. Hai media client secret ở trên là cấu hình tạm thời
  theo giao thức backend hiện tại và có thể đọc từ bản app.
- Tab Khám phá hiện dùng dữ liệu mẫu cho đến khi backend hỗ trợ API
  danh mục.
- Khi API danh mục sẵn sàng, có thể bật
  `EXPO_PUBLIC_CATALOG_API_ENABLED=true`.

## 9. Chạy ứng dụng bằng Expo Go

Quy trình này dùng cho các chức năng tương thích Expo Go. Để kiểm thử
đầy đủ dự án, thực hiện mục 14.

### Bước 1: Mở Git Bash tại thư mục dự án

```bash
cd /d/organic/adigo-app
```

### Bước 2: Khởi động Metro ở chế độ Expo Go

```bash
npx expo start --go
```

Dùng `--go` để yêu cầu Expo CLI mở ứng dụng bằng Expo Go, thay vì
Development Build.

### Bước 3: Mở ứng dụng trên Android Emulator

Khi Metro khởi động xong:

- Nhấn `a` trong cửa sổ terminal để mở Android.
- Hoặc mở Expo Go trên emulator và quét QR code được hiển thị trong
  terminal.

### Bước 4: Phát triển ứng dụng

Mở và chỉnh sửa code trong VS Code. Fast Refresh sẽ cập nhật ứng dụng
khi có thay đổi được hỗ trợ.

### Những lần chạy tiếp theo

Mỗi lần làm việc, chỉ cần:

1.  Khởi động Android Emulator.
2.  Mở terminal tại thư mục dự án.
3.  Chạy:

```bash
npx expo start --go
```

4.  Nhấn `a` để mở Android.

Không cần chạy lại EAS Build nếu chỉ thay đổi JavaScript/TypeScript và
các module đang dùng tương thích với Expo Go.

## 10. Các lệnh thường dùng

| Lệnh | Chức năng |
| --- | --- |
| `npm ci` | Cài dependencies theo lockfile |
| `npx expo start --go` | Khởi động Metro bằng Expo Go |
| `npx expo start --dev-client` | Khởi động Metro cho Development Build |
| `npx expo start -c --dev-client` | Xóa cache Metro và chạy Development Build |
| `npx expo install --check` | Kiểm tra phiên bản dependencies |
| `npx expo-doctor` | Kiểm tra cấu hình dự án |
| `npx tsc --noEmit` | Kiểm tra TypeScript |
| `npm run lint` | Chạy lint |
| `adb devices` | Kiểm tra thiết bị Android |

## 11. Xử lý một số lỗi thường gặp

### Lỗi `adb: command not found`

Git Bash chưa tìm thấy ADB trong PATH.

Kiểm tra file ADB có tồn tại tại đường dẫn SDK hay không. Với đường dẫn
mặc định:

```bash
ls "/c/Users/DELL/AppData/Local/Android/Sdk/platform-tools/adb.exe"
```

Nếu file tồn tại, chạy các lệnh sau trong Git Bash:

```bash
export ANDROID_HOME="/c/Users/DELL/AppData/Local/Android/Sdk"
export PATH="$ANDROID_HOME/platform-tools:$PATH"
adb version
adb devices
```

Để lưu cấu hình lâu dài, thực hiện phần **Lưu cấu hình Git Bash vĩnh
viễn** ở mục 5.

### Lỗi `No development build (com.adigo.app) ... is installed`

Lỗi này xuất hiện khi Expo CLI đang cố mở Development Build nhưng ứng
dụng Development Build chưa được cài trên emulator.

Nếu muốn sử dụng Expo Go, dừng Metro bằng `Ctrl + C`, sau đó chạy:

```bash
npx expo start --go
```

Rồi nhấn `a`.

### Expo Go không tương thích SDK hoặc thiếu native module

Expo Go không hỗ trợ mọi native module tùy ý. Nếu dự án cần module
native không có trong Expo Go, hãy dùng Development Build thay vì cố
chạy bằng Expo Go.

### Muốn thử lại khi Metro bị lỗi cache

Dừng Metro bằng `Ctrl + C`, sau đó chạy:

```bash
npx expo start -c --go
```

### Terminal báo `No active Node.js version is configured`

Hãy kích hoạt hoặc cài một phiên bản Node.js trước khi chạy lệnh Expo.

## 12. Quy trình phát triển hằng ngày

```text
1. Mở Android Studio và khởi động Pixel_10
2. Mở VS Code tại thư mục adigo-app
3. Mở Git Bash trong VS Code
4. Chạy: npx expo start --dev-client sau khi đã cài Development Build
5. Nhấn: a
6. Chỉnh sửa code và kiểm tra trên emulator
```

## 13. Kiểm tra trước khi bàn giao

Chạy các lệnh:

```bash
npm run lint
npx tsc --noEmit
npx expo-doctor
```

Kiểm tra thêm trên Android và iOS:

- OTP email khi đăng ký và quên mật khẩu.
- Cấp và từ chối quyền camera, vị trí.
- Dark mode.
- Điều hướng tab.
- Checkout.
- Bottom Sheet.

## 14. Build và chạy bản Development

### Chuẩn bị lần đầu

Hoàn thành cài dependencies và đăng nhập EAS ở trên, rồi lấy cấu hình.

```bash
npm run env:pull:development
```

Kiểm tra API URL và thông tin media đã được điền. Dự án đã khai báo
`expo-dev-client`. Các máy tiếp nhận dùng `npm ci` với lockfile hiện tại.
Development Build chứa native module của dự án và kết nối Metro khi
phát triển. Quy trình này dựa trên
[hướng dẫn Development Build](https://docs.expo.dev/develop/development-builds/introduction/).

### Kiểm tra và tạo build Android

```bash
npm run lint
npx tsc --noEmit
npx expo-doctor
npm run build:development -- --platform android
```

CLI gửi source lên EAS và trả về URL theo dõi build. Nếu được hỏi về
Android signing credentials, dùng credentials hiện có của dự án. Khi
khởi tạo dự án lần đầu, người phụ trách có thể cho EAS tạo keystore.
Mở URL, chờ trạng thái Finished và tải APK. Khi build Failed, xem bước
lỗi đầu tiên trong logs trước khi chạy lại. Có thể tìm build cũ bằng
`npx eas-cli@latest build:list`. Tham khảo
[quy trình tạo build trên EAS](https://docs.expo.dev/build/setup/).

### Cài và chạy Android

Trên emulator đang chạy, chọn cài khi CLI hỏi, hoặc chọn đúng build
development trong danh sách của lệnh sau.

```bash
npx eas-cli@latest build:run --platform android
```

Trên điện thoại Android, mở link build bằng trình duyệt, tải APK và
cho phép trình duyệt cài ứng dụng khi hệ điều hành yêu cầu. Nếu dùng
cáp USB, bật USB debugging và có thể cài APK đã tải bằng ADB.

```bash
adb devices
adb install -r ./adigo-development.apk
```

Thay đường dẫn bằng APK thực tế. Cách tải và cài APK được mô tả trong
[tài liệu Android APK](https://docs.expo.dev/build-reference/apk/).

Khởi động Metro từ thư mục dự án rồi nhấn `a` để mở Android, hoặc mở
ADIGO Development Build trên điện thoại và quét QR của Metro.

```bash
npx expo start --dev-client
```

Điện thoại và máy tính cần kết nối được với nhau. Nếu LAN bị chặn, có
thể thử `npx expo start --dev-client --tunnel` và làm theo CLI để cài
công cụ tunnel khi được yêu cầu. Giữ Metro chạy trong lúc phát triển.
Mã JavaScript cập nhật bằng Fast Refresh. Sau khi thay native module,
config plugin hoặc SDK, tạo và cài Development Build mới.

### Development trên iPhone

Đăng ký iPhone theo mục 15, rồi chạy
`npm run build:development -- --platform ios`. Cài từ link build,
bật Developer Mode nếu iOS yêu cầu, sau đó kết nối Metro bằng
`npx expo start --dev-client`. Profile hiện tại dành cho thiết bị thật.
Build iOS Simulator cần một profile có `ios.simulator: true` và máy
macOS để chạy simulator. Tham khảo
[tạo Development Build](https://docs.expo.dev/develop/development-builds/create-a-build/).

## 15. Build Preview và gửi cho tester

### Chuẩn bị cấu hình Preview

Nếu EAS đã có cấu hình, chạy `npm run env:pull:preview`. Nếu đang thiết
lập lần đầu, điền `.env.preview`, đặt `EXPO_PUBLIC_APP_ENV=preview`,
rồi đẩy lên EAS.

```bash
npm run env:push:preview
npx eas-cli@latest env:list --environment preview
```

Kiểm tra đủ biến trước khi build. Hai URL và thông tin media cần là
giá trị của backend Preview. `eas.json` chọn environment và channel
`preview` cho profile này. File local phục vụ đồng bộ, còn build cloud
lấy biến từ EAS theo profile. Tham khảo
[biến môi trường trong Build](https://docs.expo.dev/eas/environment-variables/usage/).

### Android Preview

```bash
npm run lint
npx tsc --noEmit
npm run build:preview -- --platform android
```

Profile Preview tạo APK. Sau khi Finished, gửi link build và ghi rõ
phiên bản, môi trường Preview, các tính năng cần kiểm thử. Tester mở
link trên Android, tải/cài APK rồi mở ADIGO từ màn hình chính. Bản này
chạy độc lập sau khi cài. Tester cần internet để sử dụng API.

Android development và preview cùng dùng package `com.adigo.app`.
Khi chuyển giữa các bản, cài đặt có thể thay thế ứng dụng hiện tại.
Nếu Android báo chữ ký khác nhau, kiểm tra keystore của hai build trước
khi quyết định gỡ bản cũ. Gỡ app xóa dữ liệu local của bản đó.

### iOS Preview

Người phụ trách cần quyền Apple Developer và signing credentials của
ứng dụng. Đăng ký từng iPhone sẽ nhận bản thử.

```bash
npx eas-cli@latest device:create
npm run build:preview -- --platform ios
```

Mở link đăng ký trên iPhone, hoàn tất lấy UDID, rồi chọn thiết bị khi
CLI tạo provisioning profile. Sau khi Finished, mở link build trên
iPhone đã đăng ký để cài. Khi thêm tester mới, đăng ký thiết bị và tạo
lại build với danh sách thiết bị mới. Quy trình ad hoc chỉ cho phép
cài trên thiết bị được đưa vào provisioning profile của build.
Xem [phân phối nội bộ iOS](https://docs.expo.dev/build/internal-distribution/).

## 16. Build Production và phát hành

Quy trình đầy đủ cho lần phát hành đầu, TestFlight, Google Play và các
lệnh submit: [Phát hành ADIGO lên Google Play và App Store](docs/submit-app-stores.md).

### Chuẩn bị bản phát hành

1. Kiểm thử bản Preview trên Android và iOS theo mục 13.
2. Xác nhận URL và thông tin media Production với backend, rồi điền
   `.env.production` với `EXPO_PUBLIC_APP_ENV=production`.
3. Chạy `npm run env:push:production`, kiểm tra biến trên Dashboard.
4. Kiểm tra định danh trong `app.json` với ứng dụng trên store.
   Android và iOS đều dùng `com.adigo.app`.
5. Kiểm tra `expo.version`, quyền truy cập store và signing credentials.
   `eas.json` hiện dùng `appVersionSource: remote` và
   `autoIncrement: true` cho Production để tăng build number/version code.

### Tạo binary

```bash
npm run lint
npx tsc --noEmit
npx expo-doctor
npm run build:production -- --platform android
npm run build:production -- --platform ios
```

Có thể chọn cả hai bằng `npm run build:production -- --platform all`.
Theo cấu hình hiện tại, Android Production tạo AAB để đưa lên Google
Play. iOS tạo binary ký cho store. Muốn cài Android trực tiếp qua file,
dùng APK Preview ở mục 15. Xem
[các định dạng build Android](https://docs.expo.dev/build-reference/apk/).

### Đưa lên Google Play và App Store Connect

Sau khi build thành công, chạy lệnh tương ứng và chọn đúng build
Production trong danh sách CLI.

```bash
npx eas-cli@latest submit --platform android --profile production
npx eas-cli@latest submit --platform ios --profile production
```

Profile submit Production hiện chọn Android track `production` với
`releaseStatus: completed`. Chỉ chạy lệnh Android trên khi app đã đủ
điều kiện phát hành Production; lần đầu có thể upload AAB thủ công lên
Internal testing theo tài liệu ở trên. iOS chưa có `ascAppId`, nên CLI
có thể yêu cầu nhập tương tác. Android cần Google Service Account key
đã gán trên EAS; iOS cần quyền App Store Connect. Hoàn thiện store
listing, ảnh chụp và thông tin quyền riêng tư trên từng console.
Sau khi upload, kiểm tra bản Android trong Play Console hoặc bản iOS
trong TestFlight. Bản iOS lên TestFlight cần được chọn và gửi App Review
để phát hành App Store. Theo dõi trạng thái review và rollout trong
console của từng store. Tham khảo
[quy trình submit](https://docs.expo.dev/deploy/submit-to-app-stores/).

## 17. Cập nhật OTA sau khi đã cài app

### Chọn OTA hay tạo build mới

OTA áp dụng cho JavaScript/TypeScript, nội dung và assets tương thích
với native runtime đang cài. Dự án dùng `runtimeVersion.policy: fingerprint`.
Expo tính runtime từ cấu hình native trong build và update. Khi thay
native module, plugin, permissions hoặc SDK làm đổi fingerprint, tạo
binary mới và kiểm thử lại. Quản lý `expo.version` theo phiên bản phát
hành, còn EAS tăng build number/version code cho Production.

Khi chuyển từ policy `appVersion` trước đây sang `fingerprint`, tạo
và cài lại các bản Development, Preview và Production cần nhận OTA
theo policy mới. Các bản cũ có runtime `1.0.0` tiếp tục dùng binary và
update tương thích với runtime cũ. Xem
[runtime và khả năng tương thích OTA](https://docs.expo.dev/eas-update/runtime-versions/).

### Xuất bản Preview trước

Đảm bảo đã có build Preview được cài. Nếu sửa env, push bộ Preview lên
EAS trước, rồi chạy lint, typecheck và xuất bản.

```bash
npm run lint
npx tsc --noEmit
npm run update:preview -- --message "Mo ta thay doi da kiem thu"
```

Script đã đặt `--channel preview --environment preview`. SDK 58 lấy
biến từ environment EAS được chọn khi update. Sửa file local rồi push
lên EAS trước khi phát hành thay đổi cấu hình. Tham khảo
[biến môi trường khi Update](https://docs.expo.dev/eas/environment-variables/usage/).

Kiểm tra platform, channel và runtime của update với bản đang cài.
Sau khi tester xác nhận, xuất bản từ cùng phiên bản source đã kiểm thử
với bộ biến Production.

```bash
npm run update:production -- --message "Mo ta ban phat hanh"
```

Development có lệnh `npm run update:development`, còn kiểm thử nhận
OTA thực tế dùng bản release Preview/Production. Ghi lại URL hoặc ID
update để đối chiếu khi bàn giao. Xem
[quy trình triển khai update](https://docs.expo.dev/eas-update/deployment/).

### Tester nhận cập nhật

Mở bản Preview khi có internet, chờ app tải update ở nền rồi đóng hoàn
toàn và mở lại. Theo cơ chế mặc định, lần mở đầu kiểm tra/tải update,
lần mở tiếp theo có thể chạy phiên bản vừa tải. Nếu chưa nhận, đối
chiếu channel, runtime, platform và trạng thái update trên Dashboard.
Tham khảo [cơ chế tải OTA](https://docs.expo.dev/eas-update/download-updates/).

## 18. Xử lý lỗi build và bàn giao

| Hiện tượng | Cách kiểm tra và xử lý |
| --- | --- |
| PowerShell báo `running scripts is disabled` | Dùng Git Bash hoặc gọi `npm.cmd` và `npx.cmd` |
| EAS báo thiếu quyền hoặc sai project | Chạy `whoami`, `project:info`, đối chiếu project ID và liên hệ chủ dự án cấp quyền |
| Máy mới thiếu file env | Chạy lệnh `env:pull:<môi trường>` ở mục 8 sau khi được cấp quyền EAS |
| API/upload ảnh lỗi sau khi build | Kiểm tra environment của profile, đủ tám biến và credentials đúng nền tảng. Push env rồi build/OTA lại |
| App development thiếu native module | Kiểm tra dependencies, cài `expo-dev-client` và tạo lại Development Build |
| Development Build không kết nối Metro | Kiểm tra LAN, firewall, dùng `--dev-client` và thử tunnel |
| Build Failed | Mở build logs, tìm bước thất bại, kiểm tra dependency hoặc signing được báo lỗi |
| iPhone không cài được Preview | Kiểm tra UDID trong provisioning profile và đăng ký/build lại theo mục 15 |
| OTA chưa xuất hiện | Kiểm tra channel, runtime, platform và mở lại app sau khi tải update |

Người bàn giao ghi lại commit source, `expo.version`, profile,
environment, platform, URL build/update và kết quả kiểm thử ở mục 13.
Chuyển quyền repository, project Expo và store cho người tiếp nhận
theo vai trò công việc. Thông tin media được lấy qua EAS Sensitive hoặc
kênh bàn giao của nhóm. Người tiếp nhận xác nhận chạy được quy trình
`npm ci` → đăng nhập EAS → pull env → cài build → mở app và gọi API.

---

## 19. Build và OTA bằng Expo Workflows

Các workflow build/OTA trong bảng dưới nằm trong `.eas/workflows/` và
chạy thủ công bằng EAS CLI. Chọn file theo môi trường và tác vụ cần
thực hiện. Luồng deploy tự động từ `main` được trình bày ở mục 20.

| Môi trường | Workflow build | Workflow OTA | Profile / channel / environment |
| --- | --- | --- | --- |
| Development | `build-development.yml` | `update-development.yml` | `development` |
| Preview | `build-preview.yml` | `update-preview.yml` | `preview` |
| Production | `build-production.yml` | `update-production.yml` | `production` |

Các job Android đang hoạt động. Các job iOS được comment để bật khi
sẵn sàng. Build lấy biến từ environment được cấu hình trong profile
ở `eas.json`. OTA chọn rõ `environment`, `channel` và platform Android
trong từng file workflow. Riêng OTA Production tính fingerprint và chỉ
chạy job update khi tìm thấy build Android `production` / `store` / channel
`production` tương thích trên EAS. Nếu không có build phù hợp, job update
sẽ bị bỏ qua; cần tạo và đưa binary mới lên store trước. Bước tìm build
không xác nhận binary đã được phát hành trên Google Play, nên vẫn cần
kiểm tra Play Console. Khi sửa file env local, push môi trường
tương ứng lên EAS trước khi chạy workflow theo mục 8.

Đăng nhập, kiểm tra tài khoản rồi chạy workflow từ thư mục gốc dự án.

```bash
eas whoami
eas workflow:run .eas/workflows/build-development.yml --non-interactive --wait --json
```

Để build bản Preview hoặc Production, chọn lệnh tương ứng.

```bash
eas workflow:run .eas/workflows/build-preview.yml --non-interactive --wait --json
eas workflow:run .eas/workflows/build-production.yml --non-interactive --wait --json
```

Khi cần xuất bản OTA, chọn một trong ba lệnh theo môi trường đích.
OTA Production được gửi đến bản Android đã cài có channel/runtime
tương thích. Kiểm thử OTA Preview theo mục 17 trước khi phát hành.

```bash
eas workflow:run .eas/workflows/update-development.yml --non-interactive --wait --json
eas workflow:run .eas/workflows/update-preview.yml --non-interactive --wait --json
eas workflow:run .eas/workflows/update-production.yml --non-interactive --wait --json
```

Development Build dùng Metro trong lúc phát triển. Update Development
phục vụ kiểm thử qua launcher của development client. Dùng bản Preview
để kiểm thử hành vi tải OTA của bản release theo mục 17. Với native
changes, tạo build mới theo phần runtime ở mục 17.

Build Production tạo binary cho store. Các bước upload và phát hành
trên store nằm ở mục 16.

CLI trả về link workflow cùng kết quả các job sau khi chạy. Khi có job
thất bại, lấy job ID trong JSON và đọc log bằng lệnh sau, thay phần
giữ chỗ bằng ID thực tế.

```bash
eas workflow:logs <job-ID> --non-interactive
```

Sau khi build Android thành công, khởi động emulator rồi cài build và
mở development server.

```bash
eas build:run -p android --latest
npx expo start
```

Để bật iOS Simulator cho Development, thêm profile sau dưới `build` trong `eas.json`,
rồi bỏ dấu `#` ở riêng block `ios_simulator_development_build`.

```json
"development-ios-simulator": {
  "extends": "development",
  "ios": {
    "simulator": true
  }
}
```

Chèn dấu phẩy phù hợp với các profile xung quanh trong JSON. Sau khi
workflow có job simulator thành công, chạy trên máy macOS với Xcode.

```bash
eas build:run -p ios -e development-ios-simulator --latest
npx expo start
```

Để bật iPhone thật, chuẩn bị quyền Apple Developer và đăng ký thiết bị
bằng lệnh tương tác sau trong terminal, rồi bỏ dấu `#` ở riêng block
`ios_device_development_build`.

```bash
eas credentials:configure-build -p ios -e development
```

Đăng nhập Apple trong terminal theo hướng dẫn CLI. Job iPhone dùng
profile `development` hiện có. Preview và Production có các job iOS
được comment trong file build tương ứng. Các comment ghi lệnh chuẩn
bị credentials cho đúng profile. Khi đã có bản iOS tương thích, bỏ dấu
`#` ở block `update_ios_*` của workflow OTA cần dùng.

Chạy lại workflow sau khi bật các job cần dùng. Các ví dụ build và
update được điều chỉnh theo ba môi trường của ADIGO. Tham khảo
[workflow Development](https://docs.expo.dev/eas/workflows/examples/create-development-builds/),
[workflow Preview Update](https://docs.expo.dev/eas/workflows/examples/publish-preview-update/)
và [cú pháp job Build/Update](https://docs.expo.dev/eas/workflows/pre-packaged-jobs/).

## 20. Deploy Production tự động

File `.eas/workflows/deploy-to-production.yml` cấu hình deploy Android
khi push lên `main`. Trigger có hiệu lực sau khi repository GitHub
được liên kết với project Expo và file workflow được push lên repository.
Cũng có thể chạy file này thủ công bằng CLI khi đã hoàn thành thiết lập.

### Điều kiện trước lần chạy đầu

1. Tạo ứng dụng Google Play với package `com.adigo.app`, hoàn thiện
   store listing, thông tin quyền riêng tư và các yêu cầu phát hành
   trong Play Console. Với ứng dụng mới còn Draft, có thể upload AAB
   đầu tiên vào internal testing trong Play Console, hoàn thiện thiết
   lập và kiểm thử trước khi chuyển sang luồng Production tự động.
2. Tạo Google Service Account có quyền submit cho ứng dụng, rồi gán
   key cho Expo Submit bằng Expo Dashboard hoặc lệnh tương tác sau.

   ```bash
   npx eas-cli@latest credentials --platform android
   ```

   Chọn profile `production`, vào **Google Service Account**, rồi chọn
   cấu hình key dùng cho Play Store submissions. Key được quản lý trên
   EAS theo ứng dụng. Hướng dẫn chi tiết nằm trong
   [thiết lập Expo Submit cho Android](https://docs.expo.dev/submit/android/).

3. Kiểm tra đủ biến thuộc environment `production` trên EAS. Nếu sửa
   file local, chạy `npm run env:push:production` trước lần deploy.
4. Liên kết repository trong **Project settings → GitHub** của Expo.
   Cấp quyền review/merge của nhóm trong GitHub phù hợp với việc push
   lên `main` sẽ kích hoạt phát hành.
5. Khi áp dụng runtime policy `fingerprint` lần đầu, tạo binary mới
   theo mục 17 và kiểm thử Preview trước khi đưa code lên `main`.

### Các bước workflow thực hiện

1. `validate` cài dependencies theo lockfile, chạy lint và TypeScript.
2. `fingerprint` tính fingerprint với environment `production`.
3. `get_android_build` tìm build Android thuộc profile `production`,
   distribution `store`, channel `production` và fingerprint tương ứng.
   `wait_for_in_progress: true` cho phép chờ một build phù hợp đang chạy.
4. Khi tìm thấy build phù hợp, `publish_android_update` xuất bản OTA
   Android lên channel `production`, dùng environment `production`.
5. Khi cần binary mới, `build_android` tạo AAB với profile Production.
   Sau đó `submit_android_build` upload đúng build ID đó lên Google Play.

Profile submit `production` trong `eas.json` chọn track `production`
và `releaseStatus: completed`. Google Play xử lý review, eligibility
và phân phối theo trạng thái ứng dụng trong Play Console. Việc xuất
bản OTA áp dụng cho các binary có runtime tương thích.

Các workflow deploy, build Production và update Production dùng chung
concurrency group `adigo-production`. Một lần chạy đang hoạt động sẽ
hoàn tất trước khi lần kế tiếp bắt đầu. Hàng đợi mặc định giữ lại lần
yêu cầu mới nhất đang chờ.

### Quy trình sau khi code xong

1. Kiểm thử tính năng trên Development và bản Preview.
2. Với thay đổi JavaScript tương thích native, chạy OTA Preview và xác
   nhận trên bản Preview đã cài. Với thay đổi native, tạo Preview mới.
3. Cập nhật cấu hình Production trên EAS nếu có thay đổi.
4. Review rồi merge/push code đã kiểm thử lên `main`. Theo dõi workflow
   trên Expo Dashboard, kiểm tra nhánh build/submit hoặc OTA được chọn.

Khi chạy thủ công từ source local đã kiểm thử, dùng lệnh sau.

```bash
npx eas-cli@latest workflow:run .eas/workflows/deploy-to-production.yml --non-interactive --wait --json
```

### Xử lý lỗi và khôi phục

Đọc log của job thất bại bằng `eas workflow:logs <job-ID> --non-interactive`.
Nếu build thành công nhưng submit thất bại do key hoặc quyền Google
Play, sửa thiết lập đó rồi chọn **Re-run workflow → Re-run from failed
jobs** trên Dashboard của chính run lỗi để sử dụng lại build đã tạo.
Một lần deploy mới có thể tìm thấy build đó và đi theo nhánh OTA, vì
`get-build` kiểm tra binary trên EAS. Trạng thái upload hoặc phát hành
trên Google Play cần được kiểm tra riêng trong Play Console.

Đối với OTA gây lỗi, dùng chức năng rollback/republish update trước đó
trên EAS cho channel và runtime tương ứng. Với binary mới gây lỗi,
quản lý rollout trên Play Console và tạo bản sửa theo quy trình store.
Tham khảo [quản lý và chạy lại workflow](https://docs.expo.dev/eas/workflows/manage-workflow-runs/)
và [rollback OTA](https://docs.expo.dev/eas-update/rollbacks/).

### Bật iOS khi đã có đủ thông tin

Workflow có sẵn bốn job iOS được comment, gồm tìm build, build, submit
và OTA. Khi có quyền Apple Developer, cấu hình signing Production và
App Store Connect API key bằng các lệnh tương tác sau.

```bash
npx eas-cli@latest credentials:configure-build -p ios -e production
npx eas-cli@latest credentials --platform ios
```

Thêm `submit.production.ios.ascAppId` trong `eas.json` với App Store
Connect app ID thực tế, rồi bỏ comment cả bốn job iOS. Mỗi nền tảng
được kiểm tra fingerprint riêng và chọn nhánh build/submit hoặc OTA.
Tham khảo [workflow deploy của Expo](https://docs.expo.dev/eas/workflows/examples/deploy-to-production/).

## Thông tin dự án

- Tên dự án: ADIGO
- Nền tảng: Expo / React Native
- Expo project ID: `c27653c9-e692-497d-9e87-f53437d7f6be`
- Profile build và channel: `development`, `preview`, `production`
- Cấu hình được đối chiếu trong `package.json`, `eas.json`, `app.json`
