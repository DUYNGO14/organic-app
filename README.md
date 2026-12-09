# ADIGO --- Hướng dẫn cài đặt và chạy ứng dụng

Tài liệu hướng dẫn cài đặt môi trường và chạy ứng dụng ADIGO bằng **Git
Bash (UCRT64), VS Code, Android Emulator và Expo Go** trên Windows.

> **Chế độ đang sử dụng:** Expo Go. Khi khởi động dự án, dùng
> `npx expo start --go` để yêu cầu Expo mở ứng dụng bằng Expo Go thay vì
> Development Build.

## 1. Tổng quan công nghệ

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

Cần chuẩn bị:

Công cụ Mục đích

---

Node.js LTS Chạy JavaScript/TypeScript
npm Quản lý dependencies
Git Quản lý mã nguồn
VS Code IDE phát triển
Android Studio Quản lý Android Emulator
Expo Go Chạy ứng dụng Expo

Dự án sử dụng `package-lock.json`, vì vậy nên dùng npm để cài đặt
dependencies.

## 3. Clone hoặc mở dự án

Nếu chưa có source code, clone repository:

```bash
git clone <repository-url>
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
npm install
```

Lệnh này cài đặt các thư viện trong `package.json` theo lockfile
`package-lock.json`.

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

Tạo file `.env.development` tại thư mục gốc dự án:

```env
EXPO_PUBLIC_API_URL=https://t-api.adigo.com.vn
```

Có thể ghi đè cấu hình trên máy cá nhân bằng file
`.env.development.local`.

Lưu ý:

- `EXPO_PUBLIC_API_URL` là base URL dùng chung cho API ADIGO.
- Không đặt token, private key hoặc thông tin bí mật trong biến
  `EXPO_PUBLIC_*`, vì các giá trị này được đóng gói vào ứng dụng.
- Tab Khám phá hiện dùng dữ liệu mẫu cho đến khi backend hỗ trợ API
  danh mục.
- Khi API danh mục sẵn sàng, có thể bật
  `EXPO_PUBLIC_CATALOG_API_ENABLED=true`.

## 9. Chạy ứng dụng bằng Expo Go

Đây là quy trình chạy ứng dụng hiện tại.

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

---

Lệnh Chức năng

---

`npm install` Cài dependencies

`npx expo start --go` Khởi động Metro bằng Expo Go

`npx expo start --dev-client` Khởi động Metro cho Development
Build

`npx expo start -c --go` Xóa cache Metro và chạy Expo Go

`npx expo install --check` Kiểm tra phiên bản dependencies

`npx expo-doctor` Kiểm tra cấu hình dự án

`npx tsc --noEmit` Kiểm tra TypeScript

`npm run lint` Chạy lint

`adb devices` Kiểm tra thiết bị Android

---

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

### Lỗi `No development build (com.organic.app) ... is installed`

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
4. Chạy: npx expo start --go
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

## 14. Khi nào cần Development Build?

Expo Go phù hợp khi các thư viện và tính năng cần kiểm thử đều được Expo
Go hỗ trợ.

Cần tạo Development Build khi:

- Dự án thêm native module không có sẵn trong Expo Go.
- Thay đổi cấu hình native hoặc config plugin.
- Cần kiểm thử đầy đủ quyền hoặc hành vi native của ứng dụng.
- Tài liệu của thư viện yêu cầu custom native build.

Lệnh tạo Development Build trên EAS:

```bash
npx eas-cli@latest build --profile development
```

Tạo bản Preview để cài đặt và kiểm thử nội bộ:

```bash
npx eas-cli@latest build --profile preview --platform all
```

Tạo bản Production để phát hành:

```bash
npx eas-cli@latest build --profile production --platform all
```

Để chỉ build một nền tảng, thay `all` bằng `android` hoặc `ios`.

Sau khi cài Development Build lên emulator, khởi động Metro cho chế độ
này bằng:

```bash
npx expo start --dev-client
```

**Không dùng `--dev-client` khi mục tiêu là mở ứng dụng bằng Expo Go.**

---

## Thông tin dự án

- Tên dự án: ADIGO
- Nền tảng: Expo / React Native
- Chế độ chạy hướng dẫn: Expo Go
