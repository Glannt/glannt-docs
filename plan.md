# plan.md — glannt-docs

Ngày 11/12/2026 · Trạng thái: **đã duyệt hướng đi (Q1–Q7)**; Đ1–Đ4 ở §8 còn mở. Khung monorepo đã dựng (tasks.md, nhóm A).

## 1. Quyết định đã chốt (chủ dự án, 11/12/2026)

| #   | Quyết định                                                                                                                                                                               |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Q1  | **Không đăng tài liệu nghiệp vụ** (`spec.md`, `business-rules.md`, `plan.md`, `tasks.md`, ADR, CR). Hai tệp `spec.md` và `business-rules.md` chỉ là **nguồn để viết** hướng dẫn sử dụng. |
| Q2  | Ví dụ xuyên suốt hướng dẫn: **quy trình phiên bản 6 (v6) đang dùng**.                                                                                                                    |
| Q3  | **Dựng monorepo ngay**, đủ khung cho nhiều dự án, để sau này thêm dự án không phải migrate.                                                                                              |
| Q4  | Mỗi dự án có **2 mảng**: _Hướng dẫn sử dụng_ (trên giao diện) và _Tài liệu kỹ thuật_. Làm **hướng dẫn sử dụng trước**; kỹ thuật làm sau.                                                 |
| Q5  | Hướng dẫn sử dụng phải **chi tiết từng bước, có ảnh chụp rõ ràng**.                                                                                                                      |
| Q6  | **Chỉ pnpm workspace**, không Turborepo.                                                                                                                                                 |
| Q7  | Giao diện dùng **shadcn/ui**; có **sáng/tối**; **sidebar phân cấp rõ**; header có **dropdown dự án** và **dropdown phiên bản** để cập nhật khi app nâng cấp.                             |

## 2. Hiện trạng

- `Glannt/glannt-docs`: rỗng, công khai.
- `Glannt/acc-soft`: riêng tư. App có bản xem trước chạy trên trình duyệt với dữ liệu mẫu (`apps/desktop`, `vite --port 1440`) và bộ Playwright sẵn (`e2e/*.e2e.ts`, viewport 1280×800, `vi-VN`).
- Quy trình v6 **không có** trong dữ liệu mẫu của bản xem trước: nó nằm trong máy thật. Xem §8, Đ2.
- acc-soft có kế hoạch cũ `docs/plans/user-guide-site.md` (VitePress, đặt trong repo acc-soft). Kế hoạch này thay thế nó. Xem §8, Đ3.

## 3. Kiến trúc: mỗi dự án một app, gộp lại thành một site

Mỗi dự án là một app Astro + Starlight riêng trong `apps/`, build với `base` là route của nó. Một script gộp các `dist/` lại thành một thư mục, deploy một lần lên một dự án Cloudflare Pages.

```text
glannt-docs.pages.dev/            ← apps/home
glannt-docs.pages.dev/acc-soft/   ← apps/acc-soft
   ├─ huong-dan/...               ← Hướng dẫn sử dụng (làm ngay)
   └─ ky-thuat/...                ← Tài liệu kỹ thuật (làm sau, chưa có route)
glannt-docs.pages.dev/<du-an>/    ← apps/<du-an> (thêm sau)
```

Lý do chọn mỗi dự án một app (thay vì một site chung):

- thêm dự án = thêm một thư mục từ mẫu, không đụng app khác;
- một dự án hỏng build không chặn dự án khác khi sửa (CI báo đúng app hỏng);
- tách sang nhiều dự án Pages về sau (nếu cần) chỉ đổi bước deploy, không đổi URL.

Đánh đổi: mỗi app có ô tìm kiếm riêng (tìm trong dự án đó). Chấp nhận được với site tài liệu theo dự án.

Không dùng Pages Functions hay `_redirects` để proxy: site tĩnh, gộp lúc build là đủ.

## 4. Cấu trúc thư mục

```text
glannt-docs/
├─ package.json            # scripts: dev, build, check, new-project, shots:pull
├─ pnpm-workspace.yaml     # apps/*, packages/*
├─ projects.json           # danh sách dự án: slug, tên, mô tả, mảng đang có
├─ .prettierrc.json, .editorconfig, .gitignore, .nvmrc
├─ apps/
│  ├─ home/                # trang chủ "/": thẻ các dự án đọc từ projects.json
│  └─ acc-soft/            # Astro + Starlight, base "/acc-soft"
│     ├─ astro.config.mjs  # dùng preset từ packages/theme
│     └─ src/
│        ├─ content/docs/huong-dan/*.mdx
│        └─ assets/shots/<trang>/<bước>.webp
├─ packages/
│  └─ theme/               # dùng chung cho mọi app
│     ├─ starlight.ts      # preset Starlight: locale vi, logo, header, footer, customCss
│     ├─ styles/           # màu, font, khoảng cách
│     └─ components/       # Screenshot, SiteTitle ("Glannt Docs / <dự án>")
├─ templates/project/      # khung app mới, `pnpm new-project <slug>` chép ra
├─ scripts/
│  ├─ assemble.mjs         # gộp apps/*/dist → dist/<slug>/, báo trùng đường dẫn
│  ├─ new-project.mjs
│  └─ shots-pull.mjs       # chép ảnh chụp từ thư mục acc-soft xuất ra
└─ .github/workflows/
   └─ ci.yml               # check + build mọi push/PR (deploy: Cloudflare Workers Builds, wrangler.jsonc)
```

## 5. Layout và theme dùng chung

- `packages/theme` export hàm `glanntApp({ slug })` trả cả cấu hình Astro: route `base`, cổng dev, Starlight tiếng Việt, React, Tailwind, sidebar, kiểm link. Mọi app gọi hàm này; tên, cổng, mảng tài liệu và phiên bản lấy từ `projects.json`.
- **Giao diện (Q7, 11/12/2026):** Starlight lo nội dung (Markdown, tìm kiếm, mục lục trang, Trước/Tiếp); phần điều khiển dùng **shadcn/ui** (React + Tailwind v4 + Radix), cài bằng CLI `shadcn` vào `packages/theme/components/ui/`.
  - Tailwind nối với Starlight qua `@astrojs/starlight-tailwind`: cùng một bảng màu (navy + slate) cho cả hai. Không bật preflight đầy đủ của Tailwind (sẽ phá kiểu của Starlight); các phần shadcn (có `data-slot`) được reset riêng.
  - **Sáng / tối:** dùng cơ chế sẵn của Starlight (`data-theme` trên `<html>`, `localStorage['starlight-theme']`, áp trước khi vẽ nên không nháy). Biến `dark:` của Tailwind và token shadcn theo `data-theme`. Nút chọn: Sáng / Tối / Theo hệ thống.
- **Header:** "Glannt Docs" / dropdown **dự án** / dropdown **phiên bản** / tìm kiếm / nút sáng-tối. Màn hẹp ẩn chữ "Glannt Docs" để đủ chỗ cho hai dropdown.
- **Sidebar phân cấp:** nhóm cấp 1 là tiêu đề mảng (luôn mở); thư mục con là nhóm thu gọn được (shadcn Collapsible), trang con nằm trên một đường dẫn hướng thụt vào; trang đang đọc được tô màu. Tên, thứ tự, trạng thái thu gọn của mỗi thư mục đặt trong `_meta.yml` (plugin `starlight-auto-sidebar`, MIT).
- Hai mảng trong một dự án là hai nhóm sidebar (`huong-dan`, `ky-thuat`); một mảng chỉ hiện khi `ready: true` trong `projects.json` và đã có thư mục.
- Component dùng chung:
  - `<Screenshot src alt caption />`: ảnh có khung, chú thích, bấm để mở cỡ thật; Astro tự tối ưu ảnh.
  - Các bước dùng `<Steps>` có sẵn của Starlight; ghi chú/cảnh báo dùng `<Aside>` có sẵn.

### 5.1 Phiên bản tài liệu

- `projects.json` → `versions`: phần tử đầu là bản mới nhất, nằm ở gốc dự án (`/acc-soft/huong-dan/`). Bản cũ nằm dưới `/acc-soft/v<số>/`, ví dụ `0.1` → `/acc-soft/v0-1/huong-dan/`.
- Số phiên bản tài liệu theo **phiên bản phát hành của app** (acc-soft hiện là `0.1`, theo `tauri.conf.json` 0.1.0).
- Khi app ra bản mới: `pnpm new-version acc-soft 0.2` đóng băng bản hiện tại (chép trang và ảnh chụp sang `v0-1/`, ẩn khỏi tìm kiếm, thêm banner "Đây là tài liệu phiên bản 0.1"), rồi đặt `0.2` là bản mới nhất. Sau đó sửa trang ở gốc cho bản mới.
- Trang chỉ thấy sidebar và nút Trước/Tiếp của phiên bản mình (`route-middleware.ts`).
- Ảnh trong trang import qua alias `~/assets/shots/...` để bản đóng băng trỏ được sang bản chép ảnh của nó.

## 6. Hướng dẫn sử dụng acc-soft

### 6.1 Cách viết

- Viết tay bằng tiếng Việt, cho kế toán / chủ cửa hàng, không thuật ngữ kỹ thuật.
- Dùng **đúng chữ trên giao diện** (tên nút, tên ô).
- Nội dung lấy từ `spec.md` và `business-rules.md`, nhưng **không chép** công thức, quy tắc nghiệp vụ, mã yêu cầu lên trang. Mỗi trang ghi trong frontmatter (không hiển thị) các mã yêu cầu nó dựa vào, để khi spec đổi biết trang nào cần sửa.
- Không dùng lời kết luận pháp lý hay gian lận (acc-soft AGENTS.md §8).
- Ví dụ xuyên suốt là quy trình v6.

### 6.2 Khuôn mỗi trang

1. **Mục đích**: làm xong trang này thì được gì (1–2 câu).
2. **Trước khi bắt đầu**: cần gì sẵn (tệp Excel nào, đã làm bước nào).
3. **Các bước**: đánh số; mỗi bước một hành động và **một ảnh chụp**, chỗ cần bấm được khoanh/đánh số trên ảnh.
4. **Kết quả mong đợi**: ảnh màn hình sau khi làm xong.
5. **Lỗi thường gặp**: thông báo lỗi và cách sửa.

### 6.3 Mục lục (sẽ chốt ở task UG-01)

1. Bắt đầu: app làm gì và không làm gì; mở app lần đầu.
2. Khái niệm: quy trình, bước, dây nối, phiên bản, bản nháp, lần chạy, phát hiện.
3. Tạo quy trình và sơ đồ: thêm, kéo, nối bước; thu phóng; kiểm tra sơ đồ.
4. Bước tệp Excel: khai báo cột, kiểu cột, lọc dòng.
5. Bước Gom nhóm: nhóm theo, lấy 1 lần, cộng dồn, gộp chữ.
6. Bước đối soát hai tệp: cột khóa, phép so, đọc bảng đối soát.
7. Bộ tiêu chí: quy tắc Nếu – Thì – Ngược lại; Bắt buộc có / Cấm có / Tùy chọn.
8. Chạy thử, chạy thật, đọc kết quả, xác minh từng phát hiện.
9. Phiên bản và bản nháp.
10. Câu hỏi thường gặp; bảng thuật ngữ.

Mỗi mục từ 3 đến 6 trở đi dựng lại đúng quy trình v6 từng bước.

### 6.4 Ảnh chụp

- **Chụp tự động** bằng Playwright (`playwright-core`, dùng Chrome đã cài) từ **bản xem trước trên trình duyệt** của acc-soft (dữ liệu mẫu trong bộ nhớ, không đọc SQLite). Giao diện đổi thì chạy lại là ảnh mới.
- **Đổi so với bản trước (12/12/2026):** script chụp nằm trong glannt-docs (`scripts/shots.mjs` + `apps/<slug>/shots.config.mjs`), không nằm trong e2e của acc-soft, để không phải sửa repo acc-soft và không cần CR chỉ để chụp ảnh. Kịch bản chụp chỉ dùng chữ hiển thị trên giao diện (role, nhãn), nên ít phụ thuộc mã nguồn acc-soft.
- Cách chạy: lấy bản đã commit của acc-soft (`git archive HEAD apps/desktop crates/audit-core/tests/fixtures`) ra thư mục tạm, `npm ci`, `npx vite --port 1450`; rồi `pnpm shots acc-soft` (hoặc `--only <trang>`). Không chạy trên thư mục acc-soft đang có thay đổi chưa commit.
- Khoanh vị trí cần bấm: `mark()` vẽ viền đỏ + số thứ tự lên phần tử trước khi chụp. Ô có thể chứa dữ liệu nhạy cảm thì che lại.
- Cỡ cố định 1280×800, `deviceScaleFactor: 2` cho ảnh nét; giao diện sáng. Trang hiển thị ảnh bằng `<Screenshot>`, bấm để phóng to.
- **Ảnh được commit** vào glannt-docs (repo công khai), nên chỉ được chứa dữ liệu giả.
- Kịch bản chụp: `apps/<slug>/shots/*.mjs` (tệp bắt đầu bằng `_` là hàm dùng chung), mỗi tệp một nhóm trang. `shots.config.mjs` có `beforeShot` chạy trước mỗi ảnh: ẩn chữ chỉ bản xem trước mới có và làm mờ các mã có thể lấy từ tệp thật.
- Ví dụ đầu–cuối (`vi-du-hdct-bc`) dựng một quy trình mới từ đầu trong bản xem trước. Bản xem trước không đọc được tệp Excel thật, nên ảnh kết quả chạy lấy từ lần chạy mẫu và ghi rõ "ảnh minh họa từ lần chạy mẫu". Cấu hình đối soát và bộ tiêu chí trong ví dụ chép theo mẫu `hdct-bc-theo-don` đi kèm app.
- Quy trình v6 thật chưa có trong dữ liệu mẫu (Đ2).
- Chưa chụp trong CI của glannt-docs, vì CI cần đọc repo acc-soft riêng tư. Có thể làm sau, cùng lúc với tài liệu kỹ thuật.

## 7. Build, deploy, preview, domain

- `pnpm build` = `pnpm -r --filter "./apps/*" build` rồi `node scripts/assemble.mjs` → `dist/`.
- Deploy bằng **Cloudflare Workers Builds** gắn với repo (chủ dự án chọn 12/12/2026, thay cho GitHub Actions + Pages Direct Upload ở bản trước): build `pnpm build`, deploy `npx wrangler deploy` theo `wrangler.jsonc` (Worker `glannt-docs`, tệp tĩnh trong `dist/`, trang 404 của từng app). Không cần secret trong GitHub.
- Bản xem trước theo nhánh: dùng tính năng preview của Workers Builds nếu bật trong Cloudflare. GitHub Actions chỉ chạy `check` và `build`.
- Hệ quả cho tài liệu kỹ thuật sau này (KT-01): build trên Cloudflare không đọc được repo acc-soft riêng tư; khi làm KT-01 phải chọn lại (token trong Cloudflare build, hoặc quay về deploy từ GitHub Actions).
- Kiểm link: `starlight-links-validator` trong từng app; `assemble.mjs` báo trùng đường dẫn giữa các app.
- Domain: `glannt-docs.pages.dev`, hoặc domain riêng nếu bạn chọn (Đ1).

## 8. Quyết định còn mở

- **Đ1. Domain:** `glannt-docs.pages.dev` hay domain riêng (tên gì)?
- **Đ2. Quy trình v6:** cần một bản để dựng lại trong dữ liệu mẫu: xuất từ app, hoặc ảnh chụp từng bước của v6. Dữ liệu tệp Excel trong ví dụ sẽ là dữ liệu giả.
- **Đ3. Kế hoạch cũ `docs/plans/user-guide-site.md` của acc-soft (VitePress):** xác nhận thay bằng kế hoạch này. Nếu đồng ý, cần một CR trong acc-soft ghi việc đổi và thêm task cho dữ liệu mẫu v6 + Playwright chụp ảnh. glannt-docs không tự sửa tài liệu của acc-soft.
- **Đ4. Site công khai:** hướng dẫn sử dụng không chứa nghiệp vụ, nên đề xuất để công khai. Đúng không?

## 9. Ngoài phạm vi lúc này

- Tài liệu kỹ thuật (mảng `ky-thuat`): kéo từ repo riêng tư, quyết định quyền xem — làm sau.
- Bản hướng dẫn đọc offline kèm bộ cài app.
- Nhiều phiên bản tài liệu theo bản phát hành; đa ngôn ngữ.
