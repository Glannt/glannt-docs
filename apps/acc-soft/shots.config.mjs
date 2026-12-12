// Screenshots for the acc-soft user guide, taken by `pnpm shots acc-soft`
// from the browser preview of a committed acc-soft (plan.md §6.4).
// Each shot: file under src/assets/shots/, steps(page) drives the UI and
// returns the locators to mark with a numbered red frame (1, 2, …).
// Only on-screen labels are used, so the script follows UI text, not code.

const WORKFLOW = 'Đối soát theo đơn (HDCT ↔ BC)';

const tab = (page, name) =>
  page
    .getByRole('tab', { name, exact: true })
    .or(page.getByRole('button', { name, exact: true }));

async function openWorkflow(page) {
  await page.getByText(WORKFLOW, { exact: true }).first().click();
  await page.getByRole('button', { name: 'Kỹ thuật' }).waitFor();
}

export default {
  baseUrl: 'http://localhost:1450',
  viewport: { width: 1280, height: 800 },
  // The preview's own notes ("mock data", local DB path) are not part of the real app.
  hideCss:
    '.preview-note, .sidebar-foot .runtime { display: none !important; }',
  shots: [
    {
      file: 'lam-quen/1-danh-sach-quy-trinh.png',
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
      file: 'lam-quen/2-tong-quan.png',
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
      file: 'lam-quen/3-so-do.png',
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
      file: 'lam-quen/4-lich-su.png',
      steps: async (page) => {
        await openWorkflow(page);
        await tab(page, 'Lịch sử').click();
        return [page.getByRole('button', { name: /^Mở lần chạy/ }).first()];
      },
    },
    {
      file: 'lam-quen/5-ket-qua-lan-chay.png',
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
          page
            .getByRole('searchbox', { name: 'Tìm trong bảng kết quả' })
            .first(),
          page.getByRole('button', { name: 'Bộ lọc' }).first(),
        ];
      },
    },
  ],
};
