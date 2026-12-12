// Page "Làm quen với màn hình".
import { SAMPLE_WORKFLOW as WORKFLOW, openWorkflow, tab } from './_lib.mjs';

export default [
  {
    file: 'lam-quen/1-danh-sach-quy-trinh.webp',
    steps: async (page) => {
      await page.getByText(WORKFLOW, { exact: true }).first().waitFor();
      return [
        page.getByRole('button', { name: 'Quy trình', exact: true }),
        page.getByPlaceholder('Tìm theo tên hoặc mã'),
        page.getByRole('button', { name: 'Quy trình mới' }),
        page.getByRole('listitem').filter({ hasText: WORKFLOW }),
      ];
    },
  },
  {
    file: 'lam-quen/2-tong-quan.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await tab(page, 'Tổng quan').click();
      return [
        tab(page, 'Tổng quan'),
        tab(page, 'Sơ đồ'),
        tab(page, 'Phiên bản'),
        tab(page, 'Lịch sử'),
        page.getByRole('button', { name: /^Chạy/ }),
      ];
    },
  },
  {
    file: 'lam-quen/3-so-do.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await tab(page, 'Sơ đồ').click();
      await page.getByRole('button', { name: 'Vừa khung' }).click();
      return [
        page.getByRole('button', { name: 'Sửa', exact: true }),
        page.getByRole('button', { name: 'Vừa khung' }),
      ];
    },
  },
  {
    file: 'lam-quen/4-lich-su.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await tab(page, 'Lịch sử').click();
      return [page.getByRole('button', { name: /^Mở lần chạy/ }).first()];
    },
  },
  {
    file: 'lam-quen/5-ket-qua-lan-chay.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await tab(page, 'Lịch sử').click();
      await page
        .getByRole('button', { name: /^Mở lần chạy/ })
        .first()
        .click();
      await page
        .getByRole('searchbox', { name: 'Tìm trong bảng kết quả' })
        .first()
        .waitFor();
      return [
        page.getByRole('button', { name: 'Vừa khung' }),
        page.getByRole('searchbox', { name: 'Tìm trong bảng kết quả' }).first(),
        page.getByRole('button', { name: 'Bộ lọc' }).first(),
      ];
    },
  },
];
