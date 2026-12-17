# Landing page glannt-docs: kế hoạch triển khai

> **Cho agent thực thi:** BẮT BUỘC dùng kèm skill superpowers:subagent-driven-development hoặc superpowers:executing-plans để làm theo kế hoạch này, từng task một. Các bước có ô `- [ ]` để đánh dấu tiến độ.

**Mục tiêu:** thay trang splash `/` bằng một landing page tối, tối giản, nhiều hiệu ứng. Có header co thành thanh nổi khi cuộn, mỗi sản phẩm một hình SVG động, nội dung đầy đủ và đúng sự thật.

**Kiến trúc:**

- `apps/home/src/pages/index.astro` là trang Astro riêng, có `<html>` riêng, không dùng layout của Starlight.
- Trang import CSS theme để dùng chung token màu và font.
- Mỗi khối là một component `.astro`. Mỗi hình minh họa là một component SVG viết tay.
- Hiệu ứng làm bằng CSS. Một script nhỏ lo ba việc: header nổi, class `in-view`, ánh sáng theo con trỏ.
- App home vẫn giữ Starlight cho trang `mau-giao-dien`.

**Công nghệ:** Astro 7.5, Starlight 0.43, Tailwind 4 (qua `@glannt/theme/styles/theme.css`), `astro:assets`, `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-17-landing-page-design.md`

## Ràng buộc chung

- Không thêm dependency.
- JS tổng của landing ≤ 60 dòng.
- Chỉ animate `transform`, `opacity`, `clip-path`, `stroke-dashoffset`.
- `@media (prefers-reduced-motion: reduce)` tắt mọi animation và transition; hình hiện ở trạng thái cuối.
- Landing chỉ có nền tối: nền zinc-950, chữ zinc-100 / zinc-400, màu nhấn indigo (`--color-accent-500: #6366f1`).
- Màu riêng của hình: PSH indigo, Sổ Cái đỏ rượu (`#9f1239` → `#7f1d1d`), image-converter teal, newic xám zinc.
- Header nổi khi cuộn quá 40px:
  - `max-width: 64rem`, cách đỉnh `top: 12px`;
  - `rounded-2xl`, nền `zinc-900/80` với `backdrop-blur`;
  - viền `white/10`;
  - transition 300ms ease-out.
- Màn hình < 768px: menu thu vào nút ☰. Phím Esc đóng mọi menu.
- Link tải PSH: `https://github.com/Glannt/PortableSoftwareHub/releases/latest/download/portable-software-hub.exe`.
- Link sang docs luôn qua `appHref(slug, import.meta.env.DEV)` từ `@glannt/theme/lib/projects`.
- Nội dung chỉ lấy từ docs trong repo, README `D:\WorkSpace\project\image-converter\README.md` và release PSH v0.1.0. newic chỉ ghi "Đang phát triển. Khi phát hành, app sẽ có trong PortableSoftwareHub."
- Ngôn ngữ trang `lang="vi"`.

## Rủi ro cần soát kỹ

1. **Bật giảm chuyển động:** trang vẫn đọc được, mọi hình ở trạng thái cuối, không có phần tử nào kẹt ở `opacity: 0`. Có test kiểm tra CSS chứa khối `prefers-reduced-motion` đặt `.reveal` về `opacity: 1` (Task 1).
2. **Tắt JS:** class `in-view` không bao giờ được thêm. Nội dung vẫn phải hiện. Cách làm: CSS chỉ ẩn khi `html.js` có mặt, và script đặt class `js` lên `<html>`. Test ở Task 1.
3. **Dev chạy nhiều cổng:** link "Tài liệu" phải mở đúng cổng app docs. Test build ở Task 4 kiểm tra link ở bản build là `/acc-soft/huong-dan/` và `/portable-software-hub/huong-dan/`.
4. **Màn hình hẹp 375px:** các hình SVG không làm tràn ngang (`overflow-x`). Kiểm bằng trình duyệt ở Task 5.
5. **Bàn phím:**
   - Tab đi được qua menu header.
   - Dropdown dùng `<details>`, có `aria` đúng.
   - Esc đóng dropdown.
   - Có viền focus (focus ring).
     Kiểm bằng trình duyệt ở Task 5.

---

### Task 1: Khung trang + header + script hiệu ứng

**Files:**

- Xóa: `apps/home/src/content/docs/index.mdx`
- Tạo:
  - `apps/home/src/pages/index.astro`
  - `apps/home/src/components/landing/Header.astro`
  - `apps/home/src/components/landing/Footer.astro`
  - `apps/home/src/styles/landing.css`
  - `apps/home/src/scripts/landing.ts`
  - `apps/home/src/data/landing.ts`
- Test: `scripts/landing.test.mjs`. Test đọc `apps/home/dist/index.html` và các file CSS mà trang đó link tới.

**Interfaces (Produces):**

- Từ `data/landing.ts`:
  - `PSH_DOWNLOAD: string`
  - `PSH_RELEASE: string`, là `https://github.com/Glannt/PortableSoftwareHub/releases/latest`
  - `products: Product[]`, với `Product = { id: 'psh'|'so-cai'|'image-converter'|'newic'; name; status: 'Hub chính'|'Đã phát hành'|'Sắp ra mắt'|'Đang phát triển'; tagline; docs?: string }`. `docs` là slug trong `projects.json`.
- Từ CSS:
  - Class `.reveal`: phần tử ẩn cho tới khi có `.in-view`, và chỉ ẩn khi `html.js`.
  - Biến `--x` / `--y` trên `.spotlight`.
- Script: thêm `js` vào `<html>`, gắn observer, xử lý Esc.

- [ ] **Bước 1: viết test hỏng trước** trong `scripts/landing.test.mjs` (`node:test`, `assert`):
  - `test('landing has PSH download link')`: HTML chứa `PSH_DOWNLOAD`.
  - `test('header has nav and CTA')`: có `<header`, có chữ `Sản phẩm`, `Tài liệu`, `Tải PSH`.
  - `test('reduced motion resets reveal')`: CSS chứa `prefers-reduced-motion`, và trong khối đó có `.reveal` với `opacity: 1`.
  - `test('hidden state only with js')`: CSS chứa selector `html.js .reveal:not(.in-view)`. Không có `.reveal{opacity:0` đứng một mình, không phụ thuộc `html.js`.
  - Nếu chưa có `apps/home/dist` thì bỏ qua test, ghi rõ "run pnpm --filter ./apps/home build first".
- [ ] **Bước 2:** chạy `node --test scripts/landing.test.mjs` sau `pnpm --filter ./apps/home build`. Kỳ vọng: FAIL.
- [ ] **Bước 3: dựng trang và header.**
  - `index.astro`: `<html lang="vi" class="dark">`, `<title>Phần mềm Glannt</title>`, meta description lấy từ `index.mdx` cũ, `og:image` = `/favicon.svg`, import `@glannt/theme/styles/theme.css` và `../styles/landing.css`.
  - Header theo phần "Header" trong spec:
    - logo bằng `import Logo from '@glannt/theme/assets/logo.svg'`;
    - dropdown "Sản phẩm" là các anchor `#psh`, `#so-cai`, `#image-converter`, `#newic`;
    - dropdown "Tài liệu" lấy từ `projects`;
    - "Hướng dẫn" trỏ `appHref('portable-software-hub')+'huong-dan/'`;
    - nút "Tải PSH" là `PSH_DOWNLOAD`.
  - Script: `IntersectionObserver` trên một mốc ẩn cao 40px ở đầu trang, đổi class `is-floating`; một observer `threshold: 0.2` thêm `in-view` một lần cho `.reveal`; `pointermove` trên `.spotlight` đặt `--x` / `--y`.
  - Footer: logo, link docs, `© 2026 Glannt`.
- [ ] **Bước 4:** build lại rồi chạy test. Kỳ vọng: PASS. Chạy thêm `pnpm --filter ./apps/home build` không có lỗi link.
- [ ] **Bước 5: commit**, message `feat(home): landing shell with floating header`.

### Task 2: Hero + hình PSH

**Files:**

- Tạo:
  - `apps/home/src/components/landing/Hero.astro`
  - `apps/home/src/components/illustrations/Psh.astro`
- Sửa:
  - `index.astro`
  - `scripts/landing.test.mjs`

**Interfaces:**

- Dùng: `PSH_DOWNLOAD`, `.reveal`, logo.
- Tạo: `<Psh />`, là SVG với `role="img"` và `aria-label`.

- [ ] **Bước 1: thêm test hỏng trước**:
  - `test('hero copy')`: HTML chứa "Phần mềm nhỏ, gọn cho máy Windows của bạn" và "v0.1 · Windows 64-bit".
  - `test('psh illustration labelled')`: có `aria-label` chứa "PortableSoftwareHub".
- [ ] **Bước 2:** chạy test. Kỳ vọng: FAIL.
- [ ] **Bước 3: làm Hero và hình PSH.**
  - Tiêu đề tách thành từng `<span>` theo chữ, mỗi span có `style="--i:N"`. Animation chuyển từ blur 8px sang nét, so le 40ms.
  - Hai nút bấm:
    - "Tải PSH": `PSH_DOWNLOAD`;
    - "Đọc hướng dẫn": hướng dẫn PSH.
  - Dòng nhỏ "v0.1 · Windows 64-bit · Kiểm tra SHA-256", trỏ trang `tai-ve`.
  - `Psh.astro`:
    - logo G ở giữa;
    - 4 ô app trên quỹ đạo bằng `transform: rotate`, lặp 24s;
    - vòng tiến trình chạy `stroke-dashoffset` từ đầy về 0 trong khoảng 1.6s khi `in-view`.
- [ ] **Bước 4:** chạy test. Kỳ vọng: PASS.
- [ ] **Bước 5: commit**, message `feat(home): hero and PSH illustration`.

### Task 3: Lưới sản phẩm + khối chi tiết + 3 hình còn lại

**Files:**

- Tạo:
  - `components/landing/Products.astro`
  - `components/landing/ProductDetail.astro`
  - `components/illustrations/SoCai.astro`
  - `components/illustrations/ImageConverter.astro`
  - `components/illustrations/Newic.astro`
- Sửa:
  - `index.astro`
  - test

**Interfaces:**

- Dùng: `products`, `.spotlight`, `.reveal`.
- Tạo: `ProductDetail` nhận props `{ id: string; title: string; status: string }` và có slots `illustration`, `default`.

- [ ] **Bước 1: thêm test hỏng trước**:
  - `test('every product has a section')`: có các anchor `id="psh"`, `id="so-cai"`, `id="image-converter"`, `id="newic"`.
  - `test('so-cai uses thumbnail image')`: HTML có `<img` mà `src` chứa `so-cai` và có `alt` không rỗng.
  - `test('so-cai states limits')`: chứa "không đối chiếu sao kê ngân hàng" (hoặc câu tương đương lấy từ docs) và "lời nhắc".
  - `test('newic has no invented features')`: khối `id="newic"` chỉ có câu "Đang phát triển".
- [ ] **Bước 2:** chạy test. Kỳ vọng: FAIL.
- [ ] **Bước 3: làm theo bảng hiệu ứng và mục Nội dung trong spec.**
  - Bento: PSH và Sổ Cái chiếm 2 cột trên màn ≥ 1024px.
  - Thẻ Sổ Cái dùng `<Image src={soCai} width={96} alt="Sổ Cái" />`, với `soCai` từ `../../assets/products/so-cai.webp`.
  - `SoCai.astro`:
    - 2 tờ, mỗi tờ 4 dòng. Các dòng trượt vào so le 80ms.
    - 3 nét nối `stroke-dashoffset`.
    - Dấu ✓ bật lên bằng `cubic-bezier(.34,1.56,.64,1)`.
    - Một dòng chênh có dấu ! nhấp nháy 2 lần.
  - `ImageConverter.astro`:
    - lưới 6×4 ô pixel mờ dần so le;
    - `clip-path` quét từ trái sang phải;
    - nhãn JPG → WebP;
    - thanh dung lượng `scaleX` từ 1 về 0.4.
  - `Newic.astro`: skeleton với gradient lướt qua, lặp.
  - Khối Sổ Cái có 3 cột: "Làm gì", "Không làm" (chữ nhỏ), "Lợi ích".
- [ ] **Bước 4:** chạy test. Kỳ vọng: PASS.
- [ ] **Bước 5: commit**, message `feat(home): product grid, details and illustrations`.

### Task 4: Bắt đầu + Tài liệu + FAQ

**Files:**

- Tạo:
  - `components/landing/Steps.astro`
  - `components/landing/DocsLinks.astro`
  - `components/landing/Faq.astro`
- Sửa:
  - `index.astro`
  - test

- [ ] **Bước 1: thêm test hỏng trước**:
  - `test('docs links use project slugs')`: có `href="/acc-soft/huong-dan/"` và `href="/portable-software-hub/huong-dan/"`.
  - `test('faq has no pricing question')`: không có chữ "miễn phí".
  - `test('faq uses details')`: có ít nhất 4 `<details`.
- [ ] **Bước 2:** chạy test. Kỳ vọng: FAIL.
- [ ] **Bước 3: làm các khối.**
  - Steps: 3 bước theo `index.mdx` cũ: tải PSH, cài app ở trang Ứng dụng, cập nhật. Đường nối dùng `animation-timeline: view()` trong `@supports`. Nếu trình duyệt không hỗ trợ thì đường hiện sẵn.
  - DocsLinks: map `projects` thành thẻ, `href = appHref(slug)+'huong-dan/'`.
  - FAQ: 4 câu theo spec (máy chạy được, cần mạng, dữ liệu Sổ Cái, tài khoản). Mở mượt bằng `interpolate-size: allow-keywords` và `::details-content`.
- [ ] **Bước 4:** chạy test. Kỳ vọng: PASS.
- [ ] **Bước 5: commit**, message `feat(home): steps, docs links and FAQ`.

### Task 5: Kiểm tra cuối

- [ ] Chạy `pnpm build`. Kỳ vọng: cả 3 app build xong và `assemble` không lỗi.
- [ ] Chạy `pnpm check`. Kỳ vọng: không lỗi. Nếu prettier báo thì chạy `pnpm format`.
- [ ] Chạy `node --test scripts/*.test.mjs`. Kỳ vọng: PASS.
- [ ] Preview rồi mở bằng trình duyệt ở 1440, 768, 375px:
  - cuộn thì header nổi lên;
  - không bị tràn ngang;
  - Tab và Esc chạy đúng;
  - hình chạy khi cuộn tới.
- [ ] Giả lập `prefers-reduced-motion: reduce`: không còn hiệu ứng nào, nội dung hiện đủ.
- [ ] Commit các chỉnh sửa còn lại nếu có.

---

## Bổ sung: PSH là launcher (spec, mục "Thay đổi 2026-12-17")

### Task 6: PSH thành phần hướng dẫn chung trong docs

**Files:**

- Sửa:
  - `projects.json` (thêm `"launcher": true` cho portable-software-hub)
  - `packages/theme/lib/projects.ts` (thêm `launcher` và `products`)
  - `packages/theme/components/SiteTitle.astro` (bộ chọn dự án: PSH đứng đầu, nhãn "Hướng dẫn chung")
  - `apps/acc-soft/src/content/docs/huong-dan/tai-va-cai-dat.mdx` và các trang acc-soft nhắc chuyện nhận bộ cài từ người phụ trách
- Test: `scripts/*.test.mjs` (thêm test cho `launcher` và `products`)

**Interfaces (Produces):** từ `@glannt/theme/lib/projects`:

- `launcher: Project`: project duy nhất có `launcher: true`.
- `products: Project[]`: các project còn lại, giữ thứ tự trong `projects.json`.

**Các bước:**

- [ ] Viết test trước rồi chạy, phải FAIL:
  - đúng một project có `launcher: true`;
  - `products` không chứa launcher.
- [ ] Code cho test qua:
  - thêm `launcher` và `products` vào `lib/projects.ts`;
  - SiteTitle hiện launcher trước với nhãn/hint "Hướng dẫn chung".
- [ ] Sửa docs acc-soft theo spec. Chỉ giữ những gì PSH v0.1.0 thật sự làm được (release notes và các trang docs PSH).
- [ ] Chạy `pnpm build`. Link checker không được báo lỗi.
- [ ] Chạy `node --test "scripts/*.test.mjs"`.
- [ ] Commit.

### Task 7: Landing coi PSH là launcher

**Files:** sửa

- `apps/home/src/data/landing.ts`
- `apps/home/src/pages/index.astro`
- `components/landing/{Header,Products,DocsLinks,Footer}.astro`
- `styles/landing.css`
- `scripts/landing.test.mjs`

**Interfaces (Consumes):** `launcher` và `products` từ Task 6.

**Các bước:**

- [ ] Viết test trước, phải FAIL:
  - không còn `id="psh"`, có `id="launcher"`;
  - lưới sản phẩm không chứa chữ "PortableSoftwareHub" như một thẻ sản phẩm;
  - menu Sản phẩm không có `#psh`;
  - có chữ "Hướng dẫn chung";
  - mỗi thẻ sản phẩm có chữ "Cài qua PortableSoftwareHub".
- [ ] Code cho test qua:
  - khối `#launcher` đặt ngay sau hero;
  - lưới 3 thẻ không có ô trống ở mọi độ rộng;
  - giữ nguyên hiệu ứng và chế độ giảm chuyển động.
- [ ] Build, chạy test, commit.
