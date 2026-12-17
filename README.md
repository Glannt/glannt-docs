# glannt-docs

Trang giới thiệu hệ sinh thái phần mềm Glannt (trang chủ "/") và tài liệu cho người dùng. Mỗi dự án nằm dưới một route riêng, ví dụ `/acc-soft/`.

Kế hoạch: [plan.md](plan.md) · Công việc: [tasks.md](tasks.md)

## Cấu trúc

```text
apps/home/         trang chủ "/", liệt kê dự án
apps/<dự án>/      một app Astro + Starlight cho mỗi dự án, route "/<dự án>/"
packages/theme/    cấu hình, giao diện và component dùng chung: glanntApp, shadcn/ui, header, sidebar, Screenshot
templates/project/ khung app mới
scripts/           gộp các bản build (assemble), tạo dự án (new-project), lưu phiên bản (new-version)
projects.json      danh sách dự án: slug, tên, mô tả, cổng dev, phiên bản, các mảng tài liệu
```

## Lệnh

Cần Node ≥ 22.23.4 và pnpm 12 (`corepack enable`).

| Lệnh                         | Việc                                                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install`               | Cài                                                                                                                       |
| `pnpm dev`                   | Chạy mọi app; trang chủ ở cổng 4321, mỗi dự án ở cổng trong `projects.json` (acc-soft: 4322, portable-software-hub: 4323) |
| `pnpm --filter acc-soft dev` | Chỉ chạy một dự án                                                                                                        |
| `pnpm build`                 | Build mọi app và gộp vào `dist/`                                                                                          |
| `pnpm preview`               | Xem `dist/` như trên Cloudflare (`wrangler dev`), ở http://localhost:8788                                                 |
| `pnpm check`                 | `astro check`, prettier, test các script                                                                                  |
| `pnpm format`                | Định dạng lại mã                                                                                                          |
| `pnpm new-project …`         | Thêm dự án (xem dưới)                                                                                                     |
| `pnpm new-version …`         | Lưu phiên bản tài liệu (xem dưới)                                                                                         |

## Thêm dự án

```sh
pnpm new-project <slug> "<Tên dự án>" "<Mô tả một câu>"
pnpm install
```

Lệnh này chép `templates/project/` sang `apps/<slug>/` và thêm dự án vào `projects.json` với cổng dev kế tiếp. Viết trang trong `apps/<slug>/src/content/docs/huong-dan/`.

## Viết một trang hướng dẫn

- Tệp `.mdx` trong `src/content/docs/huong-dan/`; route theo tên tệp.
- Frontmatter `sources`: các mã yêu cầu trong spec của dự án mà trang dựa vào (không hiện lên trang).
- Các bước dùng `<Steps>`, ghi chú dùng `<Aside>` (của Starlight), ảnh dùng `<Screenshot>`:

```mdx
import { Steps } from '@astrojs/starlight/components';
import Screenshot from '@glannt/theme/components/Screenshot.astro';
import buoc1 from '~/assets/shots/tao-quy-trinh/1-nut-tao.webp';

<Steps>

1. Bấm **Tạo quy trình**.

   <Screenshot
     src={buoc1}
     alt='Nút Tạo quy trình'
     caption='Nút ở góc trên bên phải'
   />

</Steps>
```

Ảnh chụp ở tỉ lệ 2× và được commit vào repo công khai này: chỉ được chứa dữ liệu giả. Import ảnh qua `~/assets/shots/...` (không dùng `../../`), để `new-version` chuyển được sang bản chép của phiên bản cũ.

### Sidebar

Mỗi thư mục con là một nhóm thu gọn được. Đặt tên, thứ tự bằng `_meta.yml` trong thư mục:

```yaml
label: Tạo quy trình
order: 2
collapsed: false
```

Thứ tự trang trong một thư mục: frontmatter `sidebar: { order: 1 }`.

## Phiên bản tài liệu

`versions` trong `projects.json`: phần tử đầu là bản mới nhất (ở `/<dự án>/`), các bản sau là bản cũ (ở `/<dự án>/v0-1/`...). Dropdown phiên bản trên header đọc danh sách này.

Khi app ra bản mới, ví dụ 0.2:

```sh
pnpm new-version acc-soft 0.2
```

Lệnh này chép trang và ảnh của bản hiện tại sang `v0-1/` (ẩn khỏi tìm kiếm, có banner "phiên bản cũ"), rồi thêm `0.2` lên đầu `versions`. Sau đó sửa trang ở gốc cho bản mới.

## Thêm component shadcn/ui

```sh
cd packages/theme
pnpm dlx shadcn@latest add <tên>
```

Sau khi thêm, kiểm tra import `cn`: phải là `@glannt/theme/lib/utils`, và CLI không được cài thêm package nào tên `cn`.

## Deploy

Cloudflare Workers Builds gắn với repo này build và deploy, đọc `wrangler.jsonc` (Worker `glannt-docs`, tệp tĩnh trong `dist/`). Cài đặt trong Cloudflare:

- Build command: `pnpm build`
- Deploy command: `npx wrangler deploy`
- Thư mục gốc: `/` (gốc repo)

GitHub Actions (`.github/workflows/ci.yml`) chỉ chạy `check` và `build` cho mọi push và PR, không deploy.
