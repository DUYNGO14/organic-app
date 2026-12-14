# ADIGO — UI Design Brief for NanoBanana

Use this brief to generate a cohesive visual design system and screen mockups for the existing ADIGO mobile app. Keep the product and navigation described here; do not turn it into a generic grocery template or invent additional product flows.

## Master prompt

```text
Design a complete, polished mobile UI system for ADIGO, a Vietnamese organic produce shopping app. Create individual iPhone-sized screen mockups that share one consistent design language. The app helps shoppers discover organic produce, inspect product quality and origin, add items to a cart, choose delivery details, place orders, and manage their account.

PRODUCT AND AUDIENCE
- ADIGO serves Vietnamese households who want fresh, traceable, responsibly grown food.
- The experience should feel trustworthy, fresh, warm, contemporary, and easy to shop.
- Use Vietnamese interface copy with correct accents. Use realistic, concise labels and prices in Vietnamese đồng. Do not use lorem ipsum.
- Show authentic produce photography: vegetables, fruit, herbs, farms, and the real featured product “Gà Thiên Thảo” (herb-fed chicken). Avoid foreign supermarket branding or unrelated travel/AI features.

VISUAL SYSTEM
- Mobile-first, portrait layouts. Create a separate artboard for each screen rather than placing many tiny screens in one collage. Include a compact design-system board for colors, typography, buttons, fields, badges, and cards.
- Light theme: white canvas, forest green #006B35 for primary actions, sprout green #58A500 for accents, soft leaf tint #EBF6E9, dark readable text, restrained warm-gray borders.
- Dark theme: deep charcoal canvas #121614, raised surfaces #1A201C / #242C26, fresh green #38C172 for primary actions, mint-tinted readable text, and subtle botanical accents.
- Use Be Vietnam Pro throughout, with clear hierarchy and generous line spacing for Vietnamese diacritics. Prices and quantities should be easy to scan.
- Use rounded cards, orderly spacing, clear product photography, and restrained depth. Keep touch targets comfortable and layouts responsive on small phones.
- Use semantic green brand colors consistently for selected states, prices, primary buttons, quality markers, and navigation.
- Main navigation has five destinations in this order: Trang chủ, Khám phá, Nông trại, Đơn hàng, Tài khoản. On iOS, represent the tab bar as the native system tab bar; iOS 26+ may render its built-in Liquid Glass material. Do not draw a fake glass overlay or a custom floating pill. On Android use the native platform tab bar. On web only, use the existing docked tab bar treatment.
- Support light and dark appearances while keeping the same screen structure.

APP SHELL
- The main app shell has a compact header with ADIGO branding, delivery address, search, notifications, and cart controls.
- Main tab screens sit below this header and use native navigation on iOS and Android.
- Keep header and navigation visually quiet so the produce and shopping actions remain the focus.

SCREENS TO DESIGN

1. STARTUP / ROUTING
- Show a brief ADIGO branded splash/loading state.
- The app routes returning signed-in users to Trang chủ. First-time guests see the welcome/onboarding screen; guests who completed onboarding can browse Trang chủ.

2. CHÀO MỪNG / ONBOARDING
- Explain ADIGO in a short, reassuring way and let users continue into the app or account flow.
- Keep it simple; do not invent a long preference questionnaire.

3. ĐĂNG NHẬP
- Email and password fields, show/hide password, primary sign-in action, link to registration and password recovery.
- Include clear validation and server-error states without overcrowding the form.

4. ĐĂNG KÝ
- Registration form with account details and password guidance, then email verification.

5. XÁC MINH EMAIL / OTP
- Show destination email, six-digit code entry, resend countdown, expiry/error feedback, and verify action.

6. QUÊN MẬT KHẨU
- Email entry and an honest unavailable/error state. The current app does not yet complete password recovery; do not depict a successful reset flow as implemented.

7. TRANG CHỦ
- Header with delivery location, search, notifications, and cart.
- A store-finder action, seasonal/news banner carousel, product category shortcuts, fresh/deal sections, recommended products, traceability content, and the new-customer voucher popup.
- Feature Gà Thiên Thảo as a prominent product, but keep it within the shopping home rather than replacing the whole home screen.

8. KHÁM PHÁ / DANH MỤC SẢN PHẨM
- Search/filter/sort controls, category selection, applied filters, and a responsive product list/grid with photo, name, price, quality badge, and quick-add action.
- Include empty, loading, and no-results states.
- Include a small reusable campaign popup near the lower corner. It can rotate campaigns over time, has a clear close button, remains unobtrusive, and never covers core shopping controls.

9. CHI TIẾT SẢN PHẨM
- Product image gallery, name, price, rating/review summary, availability, and product information.
- Include product variants/pack sizes, quantity control, commitments/quality information, nutrition where available, reviews, traceability/origin, and a fixed bottom action area with add-to-cart and buy-now.
- Include the actual Gà Thiên Thảo variants: nguyên con, nửa con, and gà sống. Do not make up unverified certifications or claims; label them as information shown by the product data.

10. TÌM KIẾM
- Search field, suggested/recent terms where appropriate, matching products, and empty/no-results states.

11. GIỎ HÀNG / THANH TOÁN
- Selected products, quantities, remove/select controls, subtotal, voucher selection, delivery address, fulfillment and payment choices, and a clear order CTA.
- Show useful empty-cart and sign-in-required states.

12. SỔ ĐỊA CHỈ
- Saved delivery addresses, select/default actions, add/edit/remove address form, and a clear empty state. It is a member-only area.

13. NÔNG TRẠI
- Farm and growing-origin information with produce imagery, explanatory content, and links to related products where present.

14. ĐƠN HÀNG
- Member order history with order status, date, total, and order detail entry. Guests see a friendly sign-in prompt.

15. TÀI KHOẢN
- Member profile and account settings. Guests see a sign-in/register prompt and accessible settings/legal links.

16. THÔNG BÁO
- Member notification list with read/unread states and empty state.

17. QUÉT QR TRUY XUẤT
- Camera permission state, scanner frame, scan guidance, invalid-code feedback, and a successful batch/origin result that can open the related product.

18. TRUNG TÂM PHÁP LÝ
- List of policies/terms, acceptance status, personal-data rights, and privacy request entry point.
- Mark the currently unpublished/draft legal content as a draft notice; do not imply that policy documents are finalized.

19. CHI TIẾT TÀI LIỆU PHÁP LÝ
- Readable long-form document layout with title, version/effective date when provided, and back navigation.

20. NOT FOUND
- A calm “Không tìm thấy trang” recovery state with an action to return to Trang chủ.

COMPONENTS AND STATES
- Create consistent variants for primary/secondary buttons, icon buttons, inputs, search, chips, product cards, price rows, quality badges, quantity selector, banners, empty states, loading skeletons, and alerts.
- Keep overlays and bottom sheets readable on small screens and in both themes.
- Keep text legible, avoid clipping Vietnamese accents, and preserve safe areas around the system status bar, native tab bar, and home indicator.
- Avoid excessive gradients, large shadows, clutter, tiny text, fake certification marks, fabricated review counts, and invented checkout/payment integrations.

OUTPUT
- Produce a coherent design system plus one full-resolution mobile mockup for every screen listed above.
- Keep the five-tab shell, header, button language, card styling, spacing, and icon family consistent across the screens.
- Use realistic Vietnamese content and product photography. Clearly show guest/member differences where noted.
```

## Repository-grounded screen map

| Screen | Route | Purpose |
| --- | --- | --- |
| Startup redirect | `/` | Routes by session/onboarding state. |
| Welcome | `/(onboarding)/welcome` | Entry screen for new users. |
| Sign in | `/(auth)/login` | Member login. |
| Register | `/(auth)/register` | Create account and begin email verification. |
| Forgot password | `/(auth)/forgot-password` | Recovery entry; currently reports recovery as unavailable. |
| Verify OTP | `/(auth)/verify-otp` | Verify email with a time-limited code. |
| Home | `/(tabs)/home` | Home banners, categories, offers, recommendations, voucher, and store finder. |
| Explore/catalog | `/(tabs)/categories` | Search, filter, sort, and browse products; campaign popup. |
| Farms | `/(tabs)/farm` | Farm/origin content. |
| Orders | `/(tabs)/orders` | Order history for members; sign-in prompt for guests. |
| Account | `/(tabs)/profile` | Profile/settings for members; sign-in/register prompt for guests. |
| Product search | `/search` | Search catalog products. |
| Product detail | `/(product)/product/[productId]` | Product information, variants, traceability, reviews, and purchase actions. |
| Cart | `/cart` | Cart and checkout flow; member-gated. |
| Address book | `/address-book` | Select/manage delivery addresses; member-gated sheet. |
| Notifications | `/notifications` | Member notification inbox. |
| QR scanner | `/scan-qr` | Scan batch/origin QR codes and view result. |
| Legal center | `/legal` | Policies, acceptance, and data-rights requests. |
| Legal document | `/legal/[document]` | Read selected policy document. |
| Not found | `+not-found` | Recovery for unknown routes. |

### Notes for the designer

- Password recovery has UI but the current service flow is unavailable; a separate `ResetPasswordScreen` component exists but is not currently an Expo Router route.
- Legal content currently has draft/unpublished messaging in the app.
- Some product and home content uses fixtures/sample data. Avoid turning sample numbers, reviews, or labels into brand guarantees.
- “Nông trại” and “Đơn hàng” are real main tabs. The app also has a header-level store locator and address-book sheet; these are supporting flows rather than tabs.
