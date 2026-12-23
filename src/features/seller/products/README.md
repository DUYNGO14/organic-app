# Seller products

Module quản lý sản phẩm của nhà bán hàng. Route tiếp tục export qua
`src/features/seller/index.ts`; không thêm barrel `index.ts` vào các thư mục con.

## Tìm code theo nghiệp vụ

| Thư mục | Trách nhiệm |
| --- | --- |
| `screens/` | Bốn màn hình: danh sách, danh mục, chỉnh sửa, chi tiết |
| `components/list/` | FlashList item, tìm kiếm, bộ lọc, trạng thái rỗng |
| `components/category/` | Duyệt cây danh mục và chọn lại danh mục trong form |
| `components/editor/` | Form 5 bước, progress/footer, thông tin cơ bản, thuộc tính và vận chuyển |
| `components/fields/` | Input nối React Hook Form, render thuộc tính động, lookup, mô tả và media field |
| `components/variants/` | Nhóm phân loại, lựa chọn và bảng chỉnh nhóm |
| `components/skus/` | Danh sách SKU, form từng SKU, ảnh riêng và kiện hàng riêng |
| `components/media/` | Upload UI, gallery dùng chung, thumbnail và thao tác ảnh |
| `components/preview/` | Xem trước dữ liệu đang nhập, chưa cần lưu |
| `components/detail/` | Nội dung và thao tác của sản phẩm đã lưu |
| `components/shared/` | Nút, giá SKU, mô tả hiển thị, section và hạ tầng sheet trong module |
| `contexts/` | Context sản phẩm và chế độ input trong sheet |
| `hooks/` | Query, mutation và điều phối form/media/navigation |
| `api/` | HTTP, chuẩn hóa phản hồi và endpoint lifecycle |
| `schemas/` | Zod cho form, cấu hình danh mục và phản hồi server |
| `utils/` | Hàm thuần: payload, tổ hợp SKU, validation, giá, ngày và phiên lưu |

## Các luồng chính

```text
Danh sách -> Chi tiết -> Chỉnh sửa
Chọn danh mục -> Form 5 bước -> Lưu nháp / Gửi duyệt
Form -> Nhóm phân loại -> SKU -> Chọn ảnh riêng
Form -> Preview
```

### Lựa chọn độc lập và tiêu chí kết hợp

Form mới mặc định một tiêu chí “Loại sản phẩm”; mỗi option đầy đủ tên là một
SKU độc lập. Không tách nhãn bằng dấu gạch ngang hoặc tự suy ra nhóm con.
Nhiều tiêu chí nằm trong chế độ nâng cao và luôn tạo ma trận tổ hợp, có cảnh báo
và xem trước. Sản phẩm nhiều tiêu chí hiện có được giữ nguyên khi mở sửa.
Đổi tên/sắp xếp giữ nguyên ID; xóa option có xác nhận trước khi bỏ SKU liên quan.

Từ chi tiết sản phẩm nhiều tiêu chí, “Tạo nháp lựa chọn độc lập” mở form nhập
danh sách mới và dữ liệu gốc chỉ để đối chiếu. Sau xác nhận, copy session gọi
duplicate bằng `idempotencyKey`, rồi PATCH bản sao bằng version đã nhận. API
duplicate không nhận expectedVersion. Không tự sửa, xóa, ngừng hay gửi duyệt
sản phẩm gốc. Nội dung/ảnh chung được giữ từ bản sao; SKU mới có ID mới, giá
trống, giảm giá/tồn khởi tạo 0, không mang mã/ảnh/kiện hàng riêng của SKU cũ.

Copy session giữ khóa và snapshot lựa chọn khi retry, chống double tap. Nếu
PATCH thất bại thì không duplicate lại; lần sau đọc bản sao để nhận diện response
đã thất lạc. Nếu layout đã đúng, giữ nguyên dữ liệu mới nhất, kể cả giá/tồn đã
được người khác nhập. Nếu version đổi và layout khác thì yêu cầu đối chiếu,
không ghi đè. Chưa hoàn tất vẫn có đường mở bản nháp đã tạo để kiểm tra.
Khôi phục tự động chỉ trong phiên màn hình hiện tại; bản sao đã lưu vẫn có
trong danh sách nếu thoát app. Thành công mở editor tại bước bán hàng bằng
`step=sales`; mở editor thông thường tiếp tục bắt đầu ở bước đầu.

- `ProductEditorForm` sở hữu một form cho cả năm bước. Dữ liệu giữ nguyên khi
  chuyển bước; Lưu nháp và Gửi duyệt đi qua `useProductEditorActions`.
- `useProductSave` sử dụng save session để giữ idempotency, phiên bản đã lưu và
  xử lý trường hợp lưu thành công nhưng gửi duyệt thất bại. Không thay bằng gọi
  create/save trực tiếp từ component.
- `useProductInventory` là mutation cập nhật tồn kho từ trang chi tiết. Payload
  giữ cả phiên bản sản phẩm và phiên bản từng SKU; lỗi trả về màn hình để hiển thị.
- Query key có namespace theo tài khoản. Danh sách thường và infinite list dùng
  key riêng; giữ nguyên key khi thay UI để tránh trộn cache.

## Nơi sửa theo yêu cầu

| Yêu cầu | Điểm bắt đầu |
| --- | --- |
| Thêm kiểu thuộc tính | `schemas/product-field.schema.ts`, `components/fields/ProductDynamicField.tsx`, `utils/validate-product-field.ts` |
| Quy tắc upload | `api/product-media.api.ts`, `hooks/use-product-images.ts`, `hooks/use-product-field-upload.ts` |
| Giá/tồn/ảnh của SKU | `components/skus/ProductSkuFields.tsx`, `utils/product-draft.ts`, `utils/validate-product-skus.ts` |
| Thư viện ảnh dùng chung | `components/media/ProductGallery.tsx`, `ProductThumbnail.tsx` |
| Giao hàng/COD | `components/editor/ProductShippingServices.tsx`, `hooks/use-product-logistics.ts`, `utils/product-logistics.ts` |
| Cân nặng/kích thước | `components/editor/ProductPackageFields.tsx`; override SKU ở `components/skus/ProductSkuAdvanced.tsx` |
| Lỗi phản hồi API | `schemas/product-response.schema.ts`, `api/parse-product-response.ts` |
| Lưu nháp/gửi duyệt | `hooks/use-product-editor-actions.ts`, `utils/product-save-session.ts` |

## Ranh giới cần giữ

- Component và screen gọi API qua hook. Không import `api/` hoặc axios vào UI.
- Hook không import component; context dùng chung nằm trong `contexts/`.
- `media/` và `shared/` không phụ thuộc ngược vào editor, SKU, preview hoặc detail.
- Không chuyển component vào common chỉ vì nhiều màn hình trong module dùng nó.
- Helper chỉ phục vụ một cha và thay đổi cùng cha có thể đặt ở cấp module trong
  cùng file, kể cả list item đơn giản. Không khai báo component trong render.
- Các helper cục bộ: option input trong `ProductVariantGroupEditor`, ô chọn ảnh
  trong `ProductSkuImageField`, danh sách phân loại trong `ProductPreviewContent`
  và thao tác quản lý trong `SellerProductDetailScreen`.
- Giữ riêng sheet có state, list item phức tạp, nghiệp vụ độc lập, context bridge
  và hạ tầng bàn phím. Không gộp chỉ để giảm số file; ngoại lệ này chỉ áp dụng
  cho module seller products theo `AGENTS.md`.
- Viết JSX nhiều dòng dễ đọc; không nén dòng để vượt giới hạn trong `AGENTS.md`.

### Component hiển thị nhận dữ liệu qua props

`ProductSkuIdentity` nhận `index`, `choices`, `imageUri`; `ProductPreviewContent`
nhận `draft`, `images`, `schema`, `inventory`. Hai component không đọc form/editor
context. Component cha chịu trách nhiệm watch form hoặc lấy snapshot khi xem trước.
Tồn kho server được ưu tiên nếu có, nếu chưa lưu thì dùng tồn kho trong draft.

### Context và bàn phím trong sheet

Portal hiển thị bottom sheet ở ngoài cây provider của form. Khi mở sheet SKU
hoặc sheet ảnh lồng nhau, phải truyền **chính instance form và editor hiện tại**
qua `ProductEditorSheetScope`, đặt provider **bên trong** nội dung portal.
Không tạo một `useForm()` khác để tránh lỗi null context.

`ProductSheetScrollView` kết hợp gesture của Bottom Sheet với Keyboard Controller.
Input dùng `SheetTextInput` khi context sheet bật. Giữ phần nhận diện SKU ngoài
vùng cuộn và chừa khoảng cách cho footer khi đưa input lên trên bàn phím.

## Kiểm tra

Chạy tại thư mục `adigo-app` trong PowerShell:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit
.\node_modules\.bin\eslint.cmd src/features/seller/products --no-cache
$sellerTests = @(rg --files test/seller-products -g '*.test.mjs')
node --import ./test/seller-products/register.mjs --test @sellerTests
```

Test architecture kiểm tra import, phân tầng và dependency cycle; test sheet
kiểm tra provider sau portal. Test presentation render nhận diện SKU và preview
không cần provider, kiểm tra ảnh, giá, giảm giá và tồn kho. Test inventory kiểm tra payload/version, invalidation
và lỗi không tự retry. Không sửa test loader bằng cách hard-code toàn bộ thư mục;
chỉ giữ adapter JSX tối thiểu cho component được render trong test.

Trước khi phát hành, kiểm tra trên thiết bị Android/iOS: kéo làm mới và tải thêm;
lưu nháp rồi mở sửa; thoát form có xác nhận; đổi danh mục; giá riêng từng SKU;
chọn ảnh và đổi thứ tự gallery; bàn phím trong sheet; preview và cập nhật tồn kho.
