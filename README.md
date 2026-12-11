# glannt-docs

Site tài liệu các dự án của Glannt. Mỗi dự án nằm dưới một route riêng, ví dụ `/acc-soft/`.

Kế hoạch: [plan.md](plan.md) · Công việc: [tasks.md](tasks.md)

## Cấu trúc

```text
apps/home/         trang chủ "/", liệt kê dự án
apps/<dự án>/      một app Astro + Starlight cho mỗi dự án, route "/<dự án>/"
packages/theme/    cấu hình, giao diện và component dùng chung (glanntApp, Screenshot)
templates/project/ khung app mới
scripts/           gộp các bản build (assemble), tạo dự án (new-project)
projects.json      danh sách dự án: slug, tên, mô tả, cổng dev, các mảng tài liệu
```

## Lệnh

Cần Node ≥ 22.23.4 và pnpm 12 (`corepack enable`).

| Lệnh                         | Việc                                                                                         |
| ---------------------------- | -------------------------------------------------------------------------------------------- |
| `pnpm install`               | Cài                                                                                          |
| `pnpm dev`                   | Chạy mọi app; trang chủ ở cổng 4321, mỗi dự án ở cổng trong `projects.json` (acc-soft: 4322) |
| `pnpm --filter acc-soft dev` | Chỉ chạy một dự án                                                                           |
| `pnpm build`                 | Build mọi app và gộp vào `dist/`                                                             |
| `pnpm preview`               | Xem `dist/` như trên Cloudflare Pages, ở http://localhost:8788                               |
| `pnpm check`                 | `astro check`, prettier, test các script                                                     |
| `pnpm format`                | Định dạng lại mã                                                                             |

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
import buoc1 from '../../../assets/shots/tao-quy-trinh/1-nut-tao.png';

<Steps>

1. Bấm **Tạo quy trình**.

   <Screenshot
     src={buoc1}
     alt='Nút Tạo quy trình'
     caption='Nút ở góc trên bên phải'
   />

</Steps>
```

Ảnh chụp ở tỉ lệ 2× và được commit vào repo công khai này: chỉ được chứa dữ liệu giả.

## Deploy

GitHub Actions (`.github/workflows/ci.yml`) chạy `check` và `build` cho mọi push và PR, rồi deploy `dist/` lên dự án Cloudflare Pages `glannt-docs`:

- push `main` → production;
- push nhánh khác → bản xem trước `<nhánh>.glannt-docs.pages.dev`, link ghi trong Summary của lần chạy.

Cần hai secret của repo: `CLOUDFLARE_API_TOKEN` (quyền Cloudflare Pages: Edit) và `CLOUDFLARE_ACCOUNT_ID`. Chưa có secret thì bước deploy được bỏ qua.
