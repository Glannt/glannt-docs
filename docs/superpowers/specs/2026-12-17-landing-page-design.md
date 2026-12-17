# Landing page glannt-docs: thiết kế

Ngày: 2026-12-17. Trạng thái: chờ duyệt.

## Mục đích

Trang `/` hiện là trang splash của Starlight: một lưới thẻ có icon, ít nội dung. Chủ dự án muốn một landing page thật:

- giới thiệu đủ các sản phẩm của Glannt: là gì, dùng vào việc gì, lợi ích gì;
- hiện đại, tối giản, có nhiều chuyển cảnh và hiệu ứng, ít lặp nhau;
- dẫn người đọc tới việc chính: tải PortableSoftwareHub (PSH), rồi đọc hướng dẫn.

Hiệu ứng chỉ có ở landing. Các trang docs giữ nguyên, tĩnh như hiện nay.

## Mục tiêu

1. **Header kiểu "hero" (mẫu chủ dự án gửi):**
   - Ở đầu trang: thanh trải hết chiều ngang, nền trong suốt.
   - Khi cuộn: header co thành thanh nổi, bo tròn, nền mờ, có viền mảnh.
2. **Hình minh họa SVG riêng cho từng sản phẩm.** Mỗi hình có một kiểu chuyển động khác nhau.
3. **Nội dung đầy đủ, đúng sự thật.** Chỉ lấy từ docs đã có và README sản phẩm, không bịa tính năng.
4. **Thumbnail thật:**
   - Logo G của PSH là thumbnail chung. Đã làm: favicon và logo trên header docs.
   - Sổ Cái dùng ảnh hóa đơn và kính lúp (`apps/home/src/assets/products/so-cai.webp`), không dùng icon.

## Không làm

- Không động vào header và bố cục của các trang docs.
- Không thêm thư viện animation (GSAP, Framer Motion, Lottie…).
- Không có trang giá, form liên hệ hay đăng ký email.
- Không bịa nội dung cho newic. Chỉ ghi "Đang phát triển".

## Phản mục tiêu (dù chạy được vẫn coi là hỏng)

- Hiệu ứng làm trang giật, chậm, hoặc chặn đọc nội dung.
- Không tôn trọng `prefers-reduced-motion`.
- Nội dung hứa điều sản phẩm không làm. Ví dụ: Sổ Cái "tự đối soát ngân hàng" là sai.
- Mọi khối dùng cùng một kiểu "fade-up", trông như template.

## Ràng buộc

- Monorepo Astro 7 + Starlight 0.43. Theme chung nằm ở `packages/theme`: design system v1, màu nhấn indigo, nền xám zinc, font Inter và IBM Plex Mono, Tailwind 4.
- App home chạy ở `/`. Mỗi app docs có base riêng. Ở dev, mỗi app một cổng, nên link sang app khác phải qua `appHref(slug, dev)`.
- Build có `starlight-links-validator`. Landing là trang Astro riêng nên trình kiểm tra link này không kiểm tra nó.
- Deploy tĩnh lên Cloudflare Pages.

## Các hướng đã cân nhắc

| Hướng                           | Cách làm                                                                                    | Được                                                    | Mất                                                                |
| ------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------ |
| **A. Trang Astro riêng** (chọn) | `apps/home/src/pages/index.astro`, có header và CSS riêng. Bỏ `src/content/docs/index.mdx`. | Toàn quyền bố cục và hiệu ứng. Docs không bị ảnh hưởng. | Landing không lọt vào ô tìm kiếm Pagefind (chấp nhận được).        |
| B. Ghi đè Header của Starlight  | Thay `Header` trong theme, bật chế độ landing theo route.                                   | Một header dùng chung.                                  | Đụng vào mọi trang docs. Bố cục splash của Starlight bó buộc hero. |
| C. Splash + component MDX       | Giữ `index.mdx`, nhúng component có hiệu ứng.                                               | Thay đổi ít nhất.                                       | Không làm được header co giãn. Khung splash vẫn giới hạn bố cục.   |

Chọn A vì là cách duy nhất làm đúng header mẫu mà không đụng docs.

## Thiết kế

### Bố cục trang (từ trên xuống)

```
┌ Header (nổi khi cuộn) ──────────────────────────────────────┐
│ [G] Glannt     Sản phẩm ▾  Tài liệu ▾  Hướng dẫn   [Tải PSH] │
└─────────────────────────────────────────────────────────────┘
 HERO        Tiêu đề lớn + 1 câu mô tả + [Tải PSH] [Đọc hướng dẫn]
             Bên phải: SVG PSH (các ô app gắn vào hub)
 SẢN PHẨM    Lưới bento 4 ô: PSH (ô lớn), Sổ Cái (ô lớn), image-converter, newic
 PSH         Chi tiết: làm được gì / cho ai / lợi ích + SVG
 SỔ CÁI      Chi tiết: làm gì / KHÔNG làm gì / lợi ích + SVG
 BẮT ĐẦU     3 bước, đường nối tự vẽ khi cuộn tới
 TÀI LIỆU    Thẻ link tới docs từng dự án (từ projects.json)
 FAQ         4–6 câu, dạng <details>
 FOOTER      Logo, link docs, bản quyền
```

### Header

- Bên trái: logo G (`packages/theme/assets/logo.svg`) và chữ "Glannt".
- Ở giữa:
  - **Sản phẩm ▾:** cuộn tới từng khối sản phẩm.
  - **Tài liệu ▾:** liệt kê các dự án trong `projects.json`.
  - **Hướng dẫn:** mở hướng dẫn PSH.
- Bên phải: nút trắng **Tải PSH**, dẫn tới `/portable-software-hub/huong-dan/tai-ve/`.
- Trạng thái đầu trang: rộng hết màn hình, nền trong suốt, không viền.
- Khi cuộn quá khoảng 40px, header thêm class `is-floating`:
  - rộng tối đa khoảng 64rem, cách mép trên 12px;
  - bo `rounded-2xl`, nền zinc-900 mờ 80% với `backdrop-blur`;
  - viền `white/10`, có bóng nhẹ.
- Chuyển cảnh: width, padding, radius, nền đổi trong khoảng 300ms, đường cong ease-out.
- Cách bật: một `IntersectionObserver` gắn với một mốc cách đỉnh trang 40px. Không nghe sự kiện scroll liên tục.
- Dropdown: dùng `<details>` hoặc nút có `aria-expanded`. Phím Esc đóng menu. Khi mở, menu mờ dần hiện ra và trượt xuống 4px.
- Màn hình hẹp (<768px): menu giữa thu vào nút ☰ và mở thành tấm phủ toàn màn hình. Các mục hiện dần lần lượt.

### Màu và chế độ sáng/tối

Landing chỉ có nền tối, theo mẫu chủ dự án gửi. Dùng lại token màu của theme: indigo cho màu nhấn, zinc-950 cho nền, chữ zinc-100 và zinc-400. Màu riêng mỗi sản phẩm chỉ dùng trong hình của sản phẩm đó:

- PSH: indigo.
- Sổ Cái: đỏ rượu, theo thumbnail.
- image-converter: teal.
- newic: xám.

### Hình SVG và hiệu ứng: mỗi khối một kiểu

| Khối            | Hình                                                                                                                                                                             | Kiểu chuyển động                                                                                              |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Hero            | Tiêu đề                                                                                                                                                                          | Từng chữ hiện lên, đổi từ mờ nhòe sang nét (blur → nét), so le 40ms                                           |
| Hero / PSH      | Logo G ở giữa. 4 ô app bay theo quỹ đạo rồi gắn vào. Vòng tiến trình "đang cài" chạy đầy.                                                                                        | Quay theo quỹ đạo + `stroke-dashoffset`                                                                       |
| Lưới sản phẩm   | Thẻ bento                                                                                                                                                                        | Ánh sáng chạy theo con trỏ (biến CSS `--x`, `--y`). Thẻ hiện ra theo kiểu thu nhỏ rồi phóng lên khi cuộn tới. |
| Sổ Cái          | Hai tờ "Hóa đơn chi tiết" và "Báo cáo cuối ngày". Các dòng lần lượt trượt vào. Nét nối giữa các dòng khớp tự vẽ ra. Dấu ✓ bật lên ở dòng khớp, dấu ! nhấp nháy ở một dòng chênh. | Dòng hiện so le + vẽ nét + bật lên kiểu lò xo                                                                 |
| image-converter | Một bức ảnh vỡ thành lưới pixel rồi ghép lại. Nhãn đổi JPG → WebP. Thanh dung lượng ngắn đi.                                                                                     | Quét `clip-path` + các ô pixel mờ đi + thanh co lại                                                           |
| newic           | Khung chờ (skeleton) với nhãn "Đang phát triển"                                                                                                                                  | Ánh sáng lướt (shimmer)                                                                                       |
| Bắt đầu         | 3 bước nối nhau bằng một đường                                                                                                                                                   | Đường vẽ theo tiến độ cuộn (`animation-timeline: view()`, trình duyệt không hỗ trợ thì hiện sẵn)              |
| FAQ             | `<details>`                                                                                                                                                                      | Mở ra mượt bằng `interpolate-size` / `::details-content`                                                      |

Quy tắc chung:

- Mọi hiệu ứng chỉ dùng CSS (`@keyframes`, transition, `animation-timeline`) cộng tối đa khoảng 60 dòng JS: một observer cho header, một observer thêm class `in-view`, ánh sáng theo con trỏ.
- Chỉ animate `transform`, `opacity`, `clip-path` và `stroke-dashoffset`. Không animate layout.
- Hình chỉ bắt đầu chạy khi cuộn tới (class `in-view`) và chạy một lần. Riêng quỹ đạo ở hero lặp chậm.
- Khi `@media (prefers-reduced-motion: reduce)`: tắt mọi chuyển động, hình hiện ở trạng thái cuối.
- Hình SVG viết tay, viết trực tiếp trong component `.astro`, mỗi sản phẩm một file trong `apps/home/src/components/illustrations/`.

### Nội dung (lấy từ docs đã có)

**Hero**

- Tiêu đề: "Phần mềm nhỏ, gọn cho máy Windows của bạn".
- Mô tả: "Cài, cập nhật, mở và gỡ mọi phần mềm Glannt ở một chỗ với PortableSoftwareHub."

**PortableSoftwareHub (Hub chính)**

- Đăng nhập một lần cho mọi phần mềm mở từ hub.
- Cài bằng một nút. Kiểm tra bản mới khi mở hub và 6 giờ một lần.
- Kiểm tra bộ cài: mã kiểm tra và chữ ký số. Hỏng thì dừng.
- Mở và gỡ phần mềm. Chỉ hiện phần mềm tài khoản được dùng.
- Trang Quản trị cho chủ sở hữu và người quản trị.

**Sổ Cái (Đã phát hành)**

- Làm gì:
  - Rà các tệp Excel xuất từ KiotViet.
  - Ghép hai tệp theo mã thành bảng đối soát.
  - Kiểm tra từng dòng theo bộ tiêu chí "Nếu… thì…".
  - Chỉ rõ tệp, trang, dòng có chênh lệch.
  - Ghi lại kết quả xác minh. Lưu các lần chạy.
- Lợi ích: dữ liệu ở trên máy, tệp Excel chỉ được đọc, không bị sửa.
- Không làm: không sửa KiotViet, không đối chiếu ngân hàng hay COD, không đọc hóa đơn giấy. Khối này hiện nhỏ, để khỏi hứa sai.
- Ghi chú: phát hiện chỉ là lời nhắc kiểm tra lại, không phải kết luận.

**image-converter (Sắp ra mắt)**

Đổi hàng loạt ảnh JPG/PNG sang WebP hoặc AVIF, chạy offline. Có thể đổi kích thước, chọn thư mục xuất, không ghi đè nhầm tệp. Nội dung lấy từ README `image-converter`.

**newic (Đang phát triển)**

Chỉ ghi: "Đang phát triển. Khi phát hành, app sẽ có trong PortableSoftwareHub."

**FAQ (gợi ý)**

- PSH có miễn phí không?
- Cần mạng không?
- Dữ liệu Sổ Cái có gửi lên máy chủ không? Trả lời: không, chỉ đăng nhập cần mạng.
- Tài khoản lấy ở đâu?
- Máy nào chạy được?

Câu nào docs chưa có câu trả lời thì bỏ, không tự trả lời.

### Kỹ thuật

- File mới:
  - `apps/home/src/pages/index.astro`
  - `apps/home/src/components/landing/{Header,Hero,Products,ProductDetail,Steps,DocsLinks,Faq,Footer}.astro`
  - `apps/home/src/components/illustrations/{Psh,SoCai,ImageConverter,Newic}.astro`
  - `apps/home/src/styles/landing.css`
- Xóa `apps/home/src/content/docs/index.mdx`. Trang `mau-giao-dien` giữ nguyên.
- `index.astro` tự viết `<html>`. Import CSS theme để dùng chung token và font, nhưng không dùng layout của Starlight.
- Link sang docs dùng `appHref()` để chạy đúng cả ở dev và khi build.
- Ảnh Sổ Cái dùng `<Image>` của `astro:assets` (webp có sẵn).
- Có `<title>`, meta description, `og:image` (logo), `lang="vi"`.

### Các quyết định đã chốt sau khi rà soát

- **Nút "Tải PSH"** (chủ dự án chốt): PSH đã có GitHub Release công khai, bản v0.1.0. Nút tải thẳng file `https://github.com/Glannt/PortableSoftwareHub/releases/latest/download/portable-software-hub.exe`. Ngay cạnh nút có một dòng nhỏ: "v0.1 · Windows 64-bit · [Kiểm tra SHA-256]", trỏ tới `/portable-software-hub/huong-dan/tai-ve/`. Trang Tải về đã được cập nhật theo release này.

- **README image-converter** nằm ngoài repo: `D:\WorkSpace\project\image-converter\README.md` ("PixelForge"). Chỉ dùng các tính năng README liệt kê.
- **FAQ:** bỏ câu "có miễn phí không" vì docs chưa có câu trả lời. Các câu còn lại trả lời theo docs PSH:
  - máy chạy được: Windows 64-bit, cần PowerShell;
  - tài khoản: người quản trị cấp key kích hoạt;
  - cần mạng: khi đăng nhập, kích hoạt, kiểm tra bản mới, tải phần mềm.
    Đây là quyết định của người viết thiết kế.
- **Menu Tài liệu và khối Tài liệu:** chỉ lấy từ `projects.json` (acc-soft, portable-software-hub). image-converter và newic chỉ có thẻ sản phẩm, không có link docs. Thẻ Sổ Cái dẫn tới `/acc-soft/huong-dan/`.
- **Cùng một domain:** `scripts/assemble.mjs` gộp `apps/home/dist` vào `/` và từng app vào `/<slug>/`, nên `appHref()` ở bản build trả `/slug/` là đúng.
- **App home vẫn giữ Starlight** cho trang `mau-giao-dien`. Chỉ có `index.astro` nằm ngoài Starlight.

## Để builder tự quyết

- Câu chữ cuối cùng của từng khối, miễn đúng sự thật ở trên.
- Thời lượng và đường cong của từng hiệu ứng, trong khoảng 200–900ms.
- Chi tiết nét vẽ trong các hình SVG.

## Kiểm tra khi xong

- `pnpm build` qua, link checker không báo lỗi.
- Xem bằng trình duyệt ở 1440px, 768px và 375px.
- Bật giảm chuyển động: không còn hiệu ứng nào chạy.
- Lighthouse: Performance ≥ 90, Accessibility ≥ 95.
- Điều hướng được bằng bàn phím: Tab qua menu, Esc đóng dropdown.

## Thay đổi 2026-12-17: PSH là launcher, không phải sản phẩm

Chủ dự án chốt:

- PortableSoftwareHub (PSH) là **launcher**. Muốn dùng Sổ Cái hay bất kỳ phần mềm nào cũng phải tải PSH trước, rồi cài phần mềm từ trong PSH.
- PSH không được liệt kê như một sản phẩm.
- Docs của PSH là **phần hướng dẫn chung** cho mọi sản phẩm.

Các quyết định của người viết thiết kế (đã báo chủ dự án):

- **Giữ nguyên app docs `portable-software-hub` và mọi URL `/portable-software-hub/...`** để không làm gãy link. `projects.json` thêm trường `"launcher": true` cho PSH. Ở mọi nơi liệt kê dự án (bộ chọn dự án trên header docs, menu Tài liệu, khối Tài liệu và footer của landing), PSH:
  - đứng đầu;
  - mang nhãn **"Hướng dẫn chung"**;
  - tách riêng khỏi danh sách sản phẩm.
- **Landing:**
  - Danh sách sản phẩm chỉ còn Sổ Cái, image-converter và newic.
  - Khối chi tiết `#psh` thay bằng khối `#launcher` "PortableSoftwareHub: cửa vào chung", đặt ngay sau hero. Khối này nói rõ: tải PSH một lần, rồi cài, cập nhật, mở và gỡ mọi phần mềm từ PSH; đăng nhập một lần; bộ cài được kiểm tra.
  - Mỗi thẻ sản phẩm ghi "Cài qua PortableSoftwareHub".
  - Menu Sản phẩm bỏ mục PSH.
- **Docs Sổ Cái** (`tai-va-cai-dat.mdx` và các trang nhắc tới chuyện nhận bộ cài):
  - Cách cài chính: tải PSH (link trang `tai-ve`), đăng nhập, rồi cài Sổ Cái ở trang **Ứng dụng** của PSH (link trang `cai-dat`).
  - Bỏ câu "chưa có trang tải công khai".
  - Bỏ mục "Cài qua PortableSoftwareHub: Sắp có".
