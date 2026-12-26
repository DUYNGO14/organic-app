# iPad / Tablet Support Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bật hỗ trợ iPad native và tạo trải nghiệm tablet nhất quán khi dùng dọc, ngang hoặc thay đổi kích thước cửa sổ.

**Architecture:** Giữ navigator và lớp nền toàn cửa sổ; giới hạn chiều rộng tại vùng nội dung của từng màn. Bố cục dựa trên kích thước vùng chứa đo bằng `onLayout`, không dựa vào tên thiết bị. Dùng chung chính sách kích thước cho màn hình, lưới sản phẩm và bottom sheet; giữ nguyên state và nghiệp vụ mua hàng khi đổi bố cục.

**Tech Stack:** Expo SDK 58, React Native 0.88, Expo Router, NativeWind 4, FlashList 2, Gorhom Bottom Sheet 5, TypeScript 6. Dùng dependencies đang cài.

**Spec:** Yêu cầu người dùng ngày 2026-12-26; `DESIGN.md`, `AGENTS.md`; các quyết định triển khai và nghiệm thu bên dưới bổ sung quy tắc tablet cho thiết kế hiện tại.

## Global Constraints

- Kế hoạch này chưa thay đổi mã ứng dụng, chưa build hoặc phát hành.
- Working tree đang có nhiều thay đổi của người dùng: ghi nhận trạng thái trước triển khai, không reset, không stage toàn bộ repository; chỉ commit phần thuộc tác vụ nếu được yêu cầu.
- Đọc lại hướng dẫn repository và tài liệu đúng phiên bản trước khi dùng API Expo/RN/FlashList/Gorhom. Không viết native project bằng tay.
- Giữ 5 tab, native iOS tabs, vật liệu Android/web, deep link, Back và access guards.
- Dùng màu semantic hiện có, Be Vietnam Pro, tiếng Việt đủ dấu, light/dark/system; không thêm thư viện giao diện.
- Không sửa API, token, công thức giá/voucher, cơ chế đặt đơn demo hoặc tự chuyển thành thanh toán thật.
- Layout mới không nhân đôi form hoặc nút submit có state. Tránh remount màn theo orientation/width.
- Giữ giới hạn kích thước file trong AGENTS.md; tách phần trình bày khi file hiện tại đã dài.
- Kiểm tra lint/typecheck sau mỗi nhóm thay đổi. Test native là điều kiện nghiệm thu; web viewport không thay thế được.

## Quyết định bố cục

Các số dưới đây là logical units của React Native, không phải pixel vật lý. Bổ sung vào DESIGN.md khi triển khai.

| Vùng | Quy tắc đề xuất |
| --- | --- |
| Điện thoại / cửa sổ hẹp | Vùng chứa <640: giữ spacing và bố cục mobile hiện tại |
| Tablet | Vùng chứa >=640: lề ngoài 24, căn giữa |
| Nội dung rộng | Rộng tối đa 1200; khi vùng chứa >1024 dùng lề 32 |
| Form / nội dung đọc | Rộng tối đa 640; không kéo form đăng nhập rộng 960 |
| Chia 2 cột | Chiều rộng nội dung sau lề / fontScale >=900; gap 24; tự về 1 cột khi không đủ chỗ |
| Lưới sản phẩm | Dựa trên chiều rộng thực tế của list: <600 là 2, 600–899 là 3, >=900 là 4 cột; không tính bằng chiều rộng toàn cửa sổ |
| Sheet | Cửa sổ/vùng host <640 giữ full width; từ 640 trở lên căn giữa, mặc định max 640, checkout max 800; cách mép an toàn ít nhất 24 |

Chiều rộng 1200 là đề xuất riêng cho native tablet, thay giới hạn 1000 ở MainTabsShell; không thay quy tắc desktop web 1280 của DESIGN.md. Cột sản phẩm là số card trên hàng, khác grid 8 cột trong tài liệu thiết kế. Font scaling vẫn bật; thẻ và CTA phải wrap khi chữ lớn.

## Review Focus

1. Resize khi đang chọn SKU hoặc nhập địa chỉ: giữ giá trị và trạng thái hợp lệ (Task 3–5).
2. Đổi số cột FlashList giữa lúc đã cuộn/tải trang: không crash, không mất filter hay dữ liệu đã tải (Task 2).
3. Xoay máy khi bàn phím và sheet lồng nhau đang mở: nhìn thấy input/nút đóng, Back đúng lớp (Task 5).
4. Điều hướng section chi tiết sau đổi bố cục: đo lại tọa độ và chọn đúng section (Task 3).
5. Chữ lớn, tiếng Anh dài, cửa sổ hẹp: không cắt giá/CTA hoặc ép hai cột (Task 2–6).

## Task 1: Bật cấu hình iPad và xác minh native

**Files:** Modify `app.json`, `DESIGN.md`; Create `docs/testing/ipad-tablet-acceptance.md` để lưu checklist và kết quả thực tế.

**Interfaces:** Cấu hình xuất ra hỗ trợ device families iPhone + iPad; các task UI không phụ thuộc model thiết bị.

- [ ] Ghi baseline `git status --short`, `npx tsc --noEmit`, `npm run lint`. Lần audit trước có 1 warning ShoppingCart chưa dùng; phân biệt warning cũ với lỗi mới.
- [ ] Đặt `ios.supportsTablet: true`, `orientation: "default"`, `ios.requireFullScreen: false`. Chủ đích cho phép xoay cả iPhone/Android; vì vậy phải kiểm thử thêm điện thoại ngang, không chỉ tablet.
- [ ] Bổ sung quy tắc tablet ở trên vào DESIGN.md, ghi rõ ngoại lệ mobile được giữ nguyên.
- [ ] Xác minh bằng config/plugin đang cài: device families là `[1,2]`, orientation không còn portrait-only. Khi tạo native build, kiểm tra Info.plist sinh ra có các hướng iPad phù hợp và không yêu cầu full screen; kiểm tra Android manifest sinh ra không còn khóa portrait. Không in toàn bộ env hoặc config chứa bí mật.
- [ ] Tạo development/preview native build theo workflow hiện có khi có môi trường build phù hợp. Cài lên iPad và xác minh chạy đúng kích thước tablet. Nếu chưa có thiết bị/macOS/build access thì ghi BLOCKED trong checklist, không ghi PASS.

**Done:** Cấu hình hỗ trợ iPad được kiểm chứng; đổi native config phải đi qua binary build mới, không coi OTA là đủ. Chưa phát hành production ở bước này.

## Task 2: Thống nhất khung nội dung và lưới

**Create:** `src/components/layout/ContentFrame.tsx`, `src/hooks/use-content-layout.ts`, `src/utils/content-layout.ts`.

**Modify:** `src/components/layout/navigation/MainTabsShell.tsx`; `src/components/layout/BottomBar/AndroidBottomTabBar.tsx`; `src/features/auth/components/AuthScreenLayout.tsx`; `src/features/home/screens/HomeScreen/index.tsx`; `src/features/products/hooks/use-catalog-query.ts`; `src/features/products/screens/ProductsScreen/index.tsx`; `src/features/products/components/product-list/BuyerProductList.tsx`; `src/features/products/screens/search-results-screen.tsx`; `src/features/products/screens/product-search-screen.tsx`; `src/features/marketplace/screens/shop-screen.tsx`; `src/features/seller/shared/components/SellerDemoScreen.tsx`; `src/features/seller/products/screens/SellerProductEditScreen.tsx`.

**Interfaces:**
- `ContentFrame(props: PropsWithChildren<ViewProps & {variant?: 'wide'|'form'}>)`: View căn giữa, width 100%, maxWidth theo variant; nhận style/onLayout từ ViewProps, không tạo ScrollView hoặc tự thêm SafeAreaView.
- `useContentLayout(): {width: number; fontScale: number; onLayout: (event: LayoutChangeEvent) => void}`: đo vùng chứa thật; dùng window width chỉ để khởi tạo trước lần đo đầu tiên.
- `getProductColumns(contentWidth: number): 2|3|4` và `canUseTwoColumns(contentWidth: number, fontScale: number): boolean` trong utility, theo bảng quy tắc.

- [ ] Ghi ảnh baseline các tab, catalog/search/shop, auth, seller; kiểm tra breakpoint 639/640 và vùng list 599/600/899/900.
- [ ] Thêm primitives và policy; một cấp duy nhất sở hữu lề ngoài, tránh lồng ContentFrame rồi cộng padding hai lần.
- [ ] Bỏ giới hạn chiều rộng quanh navigator children trong MainTabsShell. Giữ header căn theo ContentFrame; áp khung tại nội dung các tab: Home, Categories, Cart, Orders, Profile (xác định entry thực tế từ `src/app/(tabs)` trước khi chỉnh). Native tab bar/portal tiếp tục thuộc toàn cửa sổ.
- [ ] Áp khung cho các màn con nêu trên; form dùng variant form, danh sách dùng wide. Giữ chừa khoảng trống cho Android floating tabs. Giới hạn thanh Android tối đa 600 và căn giữa ở tablet.
- [ ] Chuyển các lưới Home/catalog/search/shop sang đo list container rồi gọi getProductColumns. Không dùng window width để quyết định cột bên trong khung đã bị giới hạn.
- [ ] Kiểm tra danh sách dài: cuộn rồi resize qua breakpoint, quay lại tab, tải tiếp; giữ filter/search/pagination, offset hợp lệ và không crash. Chỉ sửa `BuyerList.tsx` / `BuyerList.web.tsx` nếu kiểm thử phát hiện lỗi phục hồi khi đổi số cột; không yêu cầu giữ nguyên pixel của một card sau reflow.
- [ ] Kiểm tra mobile 320/390, tablet 768/1024/1366, font scale 1.0/1.3/2.0 và vi/en; chạy lint/typecheck.

**Done:** Header, list và footer căn thống nhất; navigator không bị đóng khung; màn con không còn kéo dài form ra toàn tablet. Các màn ngoài danh sách này được smoke test ở Task 6 và ghi rõ phần chưa chuyển đổi, không tuyên bố toàn bộ app đã tối ưu.

## Task 3: Chi tiết sản phẩm thích ứng hai cột

**Modify:** `src/features/products/screens/ProductDetailScreen/ProductDetailContent.tsx`; `src/features/products/components/product-detail/ProductDetailBody.tsx`, `ProductGallery.tsx`, `ProductPurchaseBar.tsx`; `src/features/products/hooks/use-product-detail-navigation.ts` nếu tọa độ cần điều chỉnh.
**Create:** `src/features/products/components/product-detail/ProductOverviewLayout.tsx`.

**Interfaces:** `ProductOverviewLayout({gallery, information}: {gallery: ReactNode; information: ReactNode})` dùng hook/policy Task 2, không sở hữu SKU/quantity. Giữ public props của ProductGallery và ProductPurchaseBar.

- [ ] Ghi baseline chọn SKU/số lượng, gallery, section tabs và giỏ hàng trước resize.
- [ ] Trong cùng một ScrollView, đổi riêng overview thành gallery bên trái và giá/tên/SKU/giao hàng bên phải khi đủ rộng; chia đều hai cột, gap 24. Seller/reviews/details tiếp tục nằm dưới và đo trong cùng hệ tọa độ scroll.
- [ ] Giữ ảnh contain và tỷ lệ 5:4; ở tablet một cột giới hạn gallery 600 và căn giữa để tránh ảnh quá cao. Header/body/action bar dùng chung wide frame.
- [ ] Giữ state ở ProductDetailContent; không key theo breakpoint, không mount hai bộ selector. CTA tiếp tục cố định bên dưới, có safe area đúng một lần.
- [ ] Resize khi SKU thứ hai, quantity >1, gallery ảnh thứ hai đang chọn; xác nhận giữ state/giá và add-to-cart đúng SKU. Kiểm tra hết hàng và ảnh lỗi.
- [ ] Chọn từng section trước/sau xoay và khi reviews mở rộng: header highlight, vị trí scroll và nút cuối trang đều đúng. Chạy lint/typecheck.

**Done:** Không có ảnh khổng lồ trên tablet; chọn hàng và điều hướng section hoạt động ở cả hai bố cục.

## Task 4: Thanh toán màn hình và thanh toán trong sheet

**Modify:** `src/features/cart/screens/CheckoutScreen.tsx`; `src/features/cart/components/CheckoutBottomSheet.tsx`.
**Create:** `src/features/cart/components/CheckoutLayout.tsx`.

**Interfaces:** `CheckoutLayout({details, summary}: {details: ReactNode; summary: ReactNode})`: chỉ sắp xếp các slot, dùng policy Task 2; không tự tạo scroll hoặc tính totals.

- [ ] Ghi baseline một giỏ nhiều shop, voucher, địa chỉ, quantity và điều khoản trong cả hai entry thanh toán.
- [ ] Màn checkout rộng: chi tiết đơn/địa chỉ/thanh toán bên trái (flex 3), tổng tiền/voucher/điều khoản bên phải (flex 2), gap 24; dưới ngưỡng dùng một cột theo thứ tự hiện tại. Giữ một vùng scroll; nút đặt đơn ở footer căn cùng ContentFrame.
- [ ] CheckoutBottomSheet giữ một cột vì max width 800 không đạt ngưỡng hai cột; dùng kích thước sheet Task 5. Tái sử dụng các component và totals hiện có, không nhập hai luồng state vào một refactor nghiệp vụ.
- [ ] Xoay/resize khi đã tick điều khoản và khi đang mở địa chỉ/voucher: không mất lựa chọn, không tạo đơn ngoài ý muốn. Số tiền trước/sau resize bằng nhau với cùng giỏ và voucher.
- [ ] Kiểm tra giỏ rỗng, thiếu địa chỉ, voucher không hợp lệ, hết hàng, nhiều shop và nhấn submit nhanh; giữ validation hiện có. Chạy lint/typecheck.

**Done:** Cả màn checkout và sheet dễ đọc, thao tác được ở mọi kích thước, không đổi kết quả tính tiền hoặc hành vi demo.

## Task 5: Bottom sheet thích ứng tablet và bàn phím

**Modify:** `src/components/common/BottomSheet/index.tsx`, `sheet.types.ts`, `SheetFooter.tsx`; `src/features/cart/components/CheckoutBottomSheet.tsx`.
**Create:** `src/components/common/BottomSheet/use-sheet-layout.ts` để không tăng độ dài file index hiện tại.

**Interfaces:** thêm `size?: 'default'|'wide'` vào AppSheetProps, mặc định default. `useSheetLayout(size): {sheetStyle: StyleProp<ViewStyle>; maxDynamicContentSize: number}`; wide max 800, default max 640. Giữ `contentStyle`, mode, snapPoints, ref.dismiss và callbacks hiện có.

- [ ] Đọc lại Gorhom v5 props/types cài trong dự án trước khi đặt style lên sheet container. Backdrop luôn phủ host; không áp margin lên backdrop hoặc FullWindowOverlay.
- [ ] Tính width theo host thực tế trừ safe area trái/phải; ở tablet giới hạn và căn giữa bằng margin của sheet. Modal host dùng kích thước cửa sổ hiện tại; inline host cần đo bằng onLayout, không suy từ chiều rộng màn hình vật lý.
- [ ] Giới hạn dynamic height theo chiều cao host trừ top safe area và khoảng hở 16. Với snapPoints cố định, kiểm tra resize và vùng scroll theo cơ chế thư viện; không ghi đè index của caller. Giữ bottom safe area do SheetFooter sở hữu, tránh cộng hai lần.
- [ ] Đặt size wide cho CheckoutBottomSheet; các sheet địa chỉ, voucher, filter, preferences, select dùng default. Với nội dung dài phải cuộn tới footer được ở màn ngang thấp.
- [ ] Kiểm thử keyboard mở, keyboard phần cứng, chạm backdrop, vuốt đóng, Android Back, sheet lồng nhau, modal/inline, fullWindowOnIOS và resize khi đang nhập. Lần chạm để ẩn bàn phím không được vô tình bỏ form theo hành vi hiện tại.
- [ ] Chạy lint/typecheck và kiểm tra lại phone 320/390; không cắt footer hoặc để vùng ngoài sheet chặn thao tác sau dismiss.

**Done:** Sheet vừa màn hình, chiều rộng có giới hạn, backdrop đúng diện tích, state và tương tác bàn phím được giữ.

## Task 6: Kiểm thử native và nghiệm thu

**File:** Update `docs/testing/ipad-tablet-acceptance.md` với build ID, OS, thiết bị, kích thước window đo thực tế, ảnh và PASS/FAIL/BLOCKED cho từng ca.

| Nhóm | Ma trận bắt buộc |
| --- | --- |
| iPad | Ít nhất một iPad cỡ thường và một iPad lớn; portrait + landscape |
| Multitasking | Split View 1/3, 1/2, 2/3 nếu OS hỗ trợ; cửa sổ resize/Stage Manager nếu khả dụng; ghi rõ OS và chế độ thay vì giả định mọi iPad đều có |
| Android tablet | Thiết bị/emulator tablet cỡ thường và lớn; dọc/ngang, split-screen nếu hỗ trợ |
| Phone hồi quy | iPhone + Android; width 320/390 logical units ở test layout, thiết bị thực/emulator tương ứng; thêm landscape do bỏ orientation lock |
| Accessibility | Light/dark, vi/en, font scale mặc định/1.3/2.0, bàn phím mở và focus qua nút/input |
| Trạng thái | Guest/member, loading/error/empty/data, mất mạng, ảnh lỗi, giỏ nhiều shop |

- [ ] Chạy luồng Home → catalog/search/shop → product → chọn SKU → giỏ → checkout → địa chỉ/voucher → đặt đơn demo và xem đơn. Kiểm tra auth, profile, seller form/analytics, QR, map và các modal hệ thống khi xoay/resize.
- [ ] Xác nhận không tràn ngang ngoài carousel chủ đích, không cắt text/giá/CTA, không che input/footer bởi bàn phím, và không xuất hiện safe-area padding kép.
- [ ] Xác nhận resize không reset form, SKU, quantity, điều khoản; list không crash; Back và tab đúng; submit chỉ tạo đơn demo theo hành vi hiện có.
- [ ] Chạy `npx tsc --noEmit`, `npm run lint`; đối chiếu baseline warning. Ghi log lỗi mới và sửa rồi chỉ chạy lại nhóm bị ảnh hưởng cộng smoke test luồng mua hàng.
- [ ] Kiểm tra native build cuối cùng trên iPad và Android tablet; web chỉ dùng kiểm tra nhanh breakpoint. Nếu thiếu iPad/native build, để trạng thái nghiệm thu BLOCKED và liệt kê ca còn thiếu.
- [ ] Tổng hợp thay đổi, ảnh trước/sau, giới hạn còn lại và kết quả test. Việc phát hành store/production là bước riêng sau nghiệm thu và chỉ thực hiện khi được yêu cầu.

## Thứ tự và ước lượng

1 → 2 → 3 → 4 → 5 → 6; Task 4 chỉ nghiệm thu sheet sau Task 5. Triển khai tuần tự trong working tree hiện tại với diff riêng cho mỗi task.

Ước lượng ban đầu: 4–6 ngày công gồm triển khai và regression, chưa gồm chờ build cloud, cấp thiết bị hoặc review store. Nếu phát hiện lỗi native module khi resize, ghi thành blocker riêng thay vì mở rộng âm thầm phạm vi refactor.

## Tài liệu tham chiếu

- [Expo SDK 58 app config](https://docs.expo.dev/versions/v58.0.0/config/app/): supportsTablet, orientation, requireFullScreen.
- [Gorhom Bottom Sheet v5 props](https://gorhom.dev/react-native-bottom-sheet/props): style, insets, dynamic sizing và keyboard behavior.
- `AGENTS.md`, `DESIGN.md`, `README.md`, `eas.json` của repository là nguồn về workflow build và các quy tắc dự án.
