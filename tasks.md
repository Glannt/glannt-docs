# tasks.md — glannt-docs

Ngày 11/12/2026 · Tham chiếu: `plan.md`. Trạng thái: `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `BLOCKED`, `DONE`.

## A. Khung monorepo (làm trước)

| Mã    | Việc                                                                                                                                                                                                                                | Phụ thuộc    | Ưu tiên | Trạng thái               | Xong khi                                                                                                                                |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| GD-01 | Root: `pnpm-workspace.yaml` (kèm `allowBuilds` cho esbuild, workerd, sharp), `package.json` (`packageManager: pnpm@12.23.0`, Node ≥ 22.23.4), `.nvmrc` (24), prettier, `.editorconfig`, `.gitattributes`, `.gitignore`, `README.md` | —            | P0      | DONE                     | `pnpm install` sạch                                                                                                                     |
| GD-02 | `packages/theme`: `glanntApp()` (route, cổng dev, Starlight tiếng Việt, kiểm link), CSS chung (màu navy, font Be Vietnam Pro), `SiteTitle` ("Glannt Docs / <dự án>"), `<Screenshot>`                                                | GD-01        | P0      | DONE                     | Một app gọi `glanntApp()` là có đủ giao diện chung                                                                                      |
| GD-03 | `projects.json` + `apps/home`: trang chủ liệt kê dự án                                                                                                                                                                              | GD-02        | P0      | DONE                     | `/` hiện thẻ acc-soft, bấm vào tới `/acc-soft/` (đã kiểm trên bản xem trước)                                                            |
| GD-04 | `apps/acc-soft`: Starlight, `base: "/acc-soft"`, sidebar nhóm `huong-dan`, trang chủ dự án có 2 mảng (kỹ thuật ghi "Đang soạn")                                                                                                     | GD-02        | P0      | DONE                     | `/acc-soft/huong-dan/` chạy, tìm kiếm chạy. `<Screenshot>` trong `<Steps>` đã thử bằng trang tạm rồi xóa; trang thật có ảnh làm ở UG-06 |
| GD-05 | `scripts/assemble.mjs`: gộp `apps/*/dist` → `dist/`, lỗi khi trùng đường dẫn, app chưa build, app chưa khai báo; script `build`, `dev`, `check`, `preview` ở root                                                                   | GD-03, GD-04 | P0      | DONE                     | `pnpm build` ra một `dist/` mở được cả `/` và `/acc-soft/`; 4 test `node:test`                                                          |
| GD-06 | `templates/project/` + `scripts/new-project.mjs` + mục "Thêm dự án" trong README                                                                                                                                                    | GD-04, GD-05 | P1      | DONE                     | `apps/acc-soft` được tạo bằng chính lệnh này; 2 test `node:test`                                                                        |
| GD-07 | `.github/workflows/ci.yml`: cài, `pnpm check` (astro check, prettier, test), `pnpm build` (kèm kiểm link) cho mọi push và PR                                                                                                        | GD-05        | P0      | IN_REVIEW                | Lần chạy CI đầu trên GitHub xanh                                                                                                        |
| GD-08 | Tạo dự án Cloudflare Pages tên `glannt-docs` (Direct Upload), API token (Pages: Edit), thêm `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` vào secret repo                                                                         | —            | P0      | TODO (**chủ dự án làm**) | Secret có trong repo                                                                                                                    |
| GD-09 | Bước deploy trong `ci.yml`: push `main` → production, nhánh khác → preview; link ghi vào Summary của lần chạy. Bỏ qua (không lỗi) khi chưa có secret                                                                                | GD-07, GD-08 | P0      | IN_REVIEW (chờ GD-08)    | Push nhánh → có URL preview; merge → production đổi                                                                                     |
| GD-10 | Gắn domain riêng                                                                                                                                                                                                                    | GD-09, Đ1    | P2      | TODO                     | Domain mở được, HTTPS                                                                                                                   |

## B. Hướng dẫn sử dụng acc-soft

| Mã    | Việc                                                                                                                                                  | Phụ thuộc    | Ưu tiên | Trạng thái           | Xong khi                                                  |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------- | -------------------- | --------------------------------------------------------- |
| UG-01 | Chốt mục lục (plan §6.3) và kịch bản dựng lại quy trình v6 từng bước; đối chiếu mỗi trang với mã yêu cầu trong `spec.md` / `business-rules.md`        | Đ2           | P0      | BLOCKED (chờ bản v6) | Chủ dự án duyệt mục lục + kịch bản                        |
| UG-02 | **(repo acc-soft)** CR thay kế hoạch `docs/plans/user-guide-site.md`; thêm task cho dữ liệu mẫu v6 và bộ chụp ảnh                                     | Đ3           | P0      | TODO                 | CR được duyệt trong acc-soft                              |
| UG-03 | **(repo acc-soft)** Dữ liệu mẫu dựng lại quy trình v6 với dữ liệu giả, trong bản xem trước                                                            | UG-01, UG-02 | P0      | TODO                 | Bản xem trước mở được quy trình v6, chạy thử ra kết quả   |
| UG-04 | **(repo acc-soft)** `e2e/guide-shots.e2e.ts`: chụp theo trang/bước, khoanh và đánh số chỗ bấm, che ô nhạy cảm, 1280×800 ×2, ghi vào `GUIDE_SHOTS_DIR` | UG-03        | P0      | TODO                 | Chạy một lệnh ra đủ ảnh cho mọi bước trong kịch bản UG-01 |
| UG-05 | glannt-docs: `scripts/shots-pull.mjs`, quy ước tên ảnh `<trang>/<số bước>-<mô tả>.png`; báo ảnh thiếu/thừa so với các trang                           | GD-04, UG-04 | P0      | TODO                 | Kéo ảnh xong, build không có ảnh hỏng                     |
| UG-06 | Viết mục 1–3 (bắt đầu, khái niệm, tạo quy trình và sơ đồ)                                                                                             | UG-05        | P0      | TODO                 | Mỗi trang đủ 5 phần theo khuôn plan §6.2                  |
| UG-07 | Viết mục 4–5 (bước tệp Excel, Gom nhóm)                                                                                                               | UG-05        | P0      | TODO                 | Như UG-06                                                 |
| UG-08 | Viết mục 6–7 (đối soát, bộ tiêu chí)                                                                                                                  | UG-05        | P0      | TODO                 | Như UG-06                                                 |
| UG-09 | Viết mục 8–10 (chạy và đọc kết quả, phiên bản/bản nháp, câu hỏi thường gặp, thuật ngữ)                                                                | UG-05        | P0      | TODO                 | Như UG-06                                                 |
| UG-10 | Rà ảnh: không có dữ liệu thật; chữ trên ảnh khớp chữ trong bài                                                                                        | UG-06…UG-09  | P0      | TODO                 | Danh sách ảnh đã rà, chủ dự án ký                         |
| UG-11 | Chủ dự án và một kế toán làm theo hướng dẫn trên máy thật, ghi chỗ khó hiểu; sửa                                                                      | UG-10, GD-09 | P0      | TODO                 | Người đọc tự dựng được quy trình v6 chỉ bằng hướng dẫn    |
| UG-12 | Deploy production lần đầu                                                                                                                             | UG-11        | P0      | TODO                 | Site chạy ở domain đã chọn                                |

UG-06 đến UG-09 làm song song được sau UG-05.

## C. Làm sau

| Mã    | Việc                                                                                              |
| ----- | ------------------------------------------------------------------------------------------------- |
| KT-01 | Mảng tài liệu kỹ thuật `/acc-soft/ky-thuat/`: chọn nội dung, cách kéo từ repo riêng tư, quyền xem |
| KT-02 | Chụp ảnh hướng dẫn trong CI (cần token đọc acc-soft)                                              |
| KT-03 | Tự build lại site khi acc-soft đổi giao diện                                                      |

## Thứ tự

1. GD-01 → GD-02 → GD-03, GD-04 → GD-05 → GD-06, GD-07. GD-08 (chủ dự án) làm song song → GD-09.
2. Song song với bước 1: Đ2, Đ3 → UG-01, UG-02 → UG-03 → UG-04 → UG-05.
3. UG-06…UG-09 → UG-10 → UG-11 → UG-12. GD-10 khi có domain.
