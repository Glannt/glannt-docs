// Pages "Sử dụng hằng ngày" (huong-dan/su-dung/).
import { SAMPLE_WORKFLOW, chooseFile, openWorkflow, tab } from './_lib.mjs';

const dialog = (page) => page.getByRole('dialog');

/** Opens the run dialog of the sample workflow ("Chạy v1…"). */
async function openRunDialog(page) {
  await openWorkflow(page);
  await page.getByRole('button', { name: /^Chạy v\d+…$/ }).click();
  await dialog(page).getByLabel('Ngày bán').waitFor();
}

/** Run dialog with a sale date and a fake file for each file step. */
async function runDialogWithFiles(page) {
  await openRunDialog(page);
  await dialog(page).getByLabel('Ngày bán').fill('2026-12-12');
  const pick = dialog(page).getByRole('button', { name: 'Chọn tệp…' });
  await chooseFile(page, pick.nth(0), 'HOA DON CHI TIET 12-12.xlsx');
  await chooseFile(page, pick.nth(1), 'BAO CAO CUOI NGAY 12-12.xls');
  await dialog(page)
    .getByRole('button', { name: 'Xem chi tiết' })
    .nth(1)
    .waitFor();
}

/** The sample run's page, with the result pane made as wide as it goes. */
async function openSampleRun(page) {
  await page.getByRole('button', { name: 'Thu gọn thanh bên' }).click();
  await openWorkflow(page);
  await tab(page, 'Lịch sử').click();
  await page
    .getByRole('button', { name: /^Mở lần chạy/ })
    .first()
    .click();
  await page.getByTestId('result-row').first().waitFor();
  const handle = page.getByRole('separator', {
    name: 'Kéo để đổi độ rộng hai khung',
  });
  await handle.focus();
  for (let i = 0; i < 12; i++) await handle.press('ArrowLeft');
  await handle.blur();
}

const findings = (page) =>
  page.getByRole('region', { name: 'Kết quả lần chạy' });

/** Scrolls the findings list ("Kết quả lần chạy") into view. */
async function showFindings(page) {
  await openSampleRun(page);
  await findings(page)
    .getByRole('row', { name: /^Mở chi tiết/ })
    .first()
    .scrollIntoViewIfNeeded();
  await findings(page).evaluate((el) => el.scrollIntoView({ block: 'end' }));
}

/** Opens the detail of the sample finding (first row of the findings list). */
async function openFinding(page) {
  await showFindings(page);
  await findings(page)
    .getByRole('row', { name: /^Mở chi tiết/ })
    .first()
    .click();
  await dialog(page).getByRole('heading', { name: 'Xác minh' }).waitFor();
}

/** Picks an option of a Radix select. */
async function pickOption(page, trigger, name) {
  await page.waitForTimeout(300); // a closing listbox swallows the next click
  await trigger.click();
  await page.getByRole('listbox').getByRole('option', { name }).click();
  await page.getByRole('listbox').waitFor({ state: 'detached' });
}

/** Opens the editor of v1 and moves one step a little, so the version differs. */
async function editWithChange(page) {
  await openWorkflow(page);
  await page.getByRole('button', { name: 'Sửa', exact: true }).click();
  const canvas = page.getByRole('group', { name: 'Sơ đồ đang sửa' });
  await canvas.getByRole('button', { name: /^Bấm chạy/ }).focus();
  await page.keyboard.press('Shift+ArrowDown');
  await page
    .getByRole('button', { name: 'Lưu nháp' })
    .and(page.locator(':enabled'))
    .waitFor();
  await page
    .getByRole('button', { name: 'Kiểm tra sơ đồ' })
    .getByText('Hợp lệ')
    .waitFor();
}

const menu = (page) =>
  page.getByRole('button', { name: 'Thao tác với quy trình' });

/** Opens the Settings dialog from the sidebar. */
async function openSettings(page) {
  await page
    .getByRole('navigation', { name: 'Điều hướng chính' })
    .getByRole('button', { name: 'Cài đặt' })
    .click();
  await page.getByLabel('Tệp bên trái').waitFor();
}

export default [
  // 1. Chạy quy trình cho một ngày bán
  {
    file: 'su-dung/chay-1-nut-chay.webp',
    steps: async (page) => {
      await openWorkflow(page);
      return [page.getByRole('button', { name: /^Chạy v\d+…$/ })];
    },
  },
  {
    file: 'su-dung/chay-2-ngay-ban-chon-tep.webp',
    steps: async (page) => {
      await openRunDialog(page);
      await dialog(page).getByLabel('Ngày bán').fill('2026-12-12');
      const pick = dialog(page).getByRole('button', { name: 'Chọn tệp…' });
      return [dialog(page).getByLabel('Ngày bán'), pick.nth(0), pick.nth(1)];
    },
  },
  {
    file: 'su-dung/chay-3-chay.webp',
    steps: async (page) => {
      await runDialogWithFiles(page);
      return [
        dialog(page).getByRole('button', { name: 'Xem chi tiết' }).first(),
        dialog(page).getByText('Luôn lưu khi chạy', { exact: true }),
        dialog(page).getByRole('button', { name: 'Chạy', exact: true }),
      ];
    },
  },

  // 2. Đọc kết quả
  {
    file: 'su-dung/ket-qua-1-bang-theo-don.webp',
    steps: async (page) => {
      await openSampleRun(page);
      const table = page.getByTestId('run-reconcile');
      return [
        table.getByTestId('mismatch-count'),
        table.getByRole('searchbox', { name: 'Tìm trong bảng kết quả' }),
        table.getByRole('button', { name: 'Bộ lọc', exact: true }),
        table.getByRole('row', { name: /^HD2/ }).getByRole('cell').nth(4),
      ];
    },
  },
  {
    file: 'su-dung/ket-qua-2-cot-ket-qua.webp',
    steps: async (page) => {
      await openSampleRun(page);
      const table = page.getByTestId('run-reconcile');
      // Scroll the wide table to its last column, "Kết quả".
      await table
        .getByRole('columnheader', { name: 'Kết quả', exact: true })
        .first()
        .scrollIntoViewIfNeeded();
      return [
        table
          .getByRole('columnheader', { name: 'Kết quả', exact: true })
          .first(),
      ];
    },
  },
  {
    file: 'su-dung/ket-qua-3-bo-loc.webp',
    steps: async (page) => {
      await openSampleRun(page);
      const table = page.getByTestId('run-reconcile');
      await table.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
      return [
        page.getByRole('switch', { name: /^Chỉ đơn lệch/ }),
        page.getByRole('switch', { name: /^Chỉ có ở một tệp/ }),
        page.getByRole('switch', { name: /^Mã trùng/ }),
        page.getByRole('combobox', { name: 'Phép so' }),
      ];
    },
  },
  {
    file: 'su-dung/ket-qua-4-dong-nguon.webp',
    steps: async (page) => {
      await openSampleRun(page);
      const table = page.getByTestId('run-reconcile');
      await table.getByRole('row', { name: /^HD2/ }).click();
      return [
        table.getByRole('row', { name: /^HD2/ }).getByRole('cell').first(),
        table.getByTestId('result-sources').first(),
      ];
    },
  },
  {
    file: 'su-dung/ket-qua-5-danh-sach.webp',
    steps: async (page) => {
      await showFindings(page);
      return [
        findings(page).locator('.stat-strip'),
        findings(page).getByRole('searchbox', { name: 'Tìm kết quả' }),
        findings(page).getByRole('button', { name: /^Bộ lọc/ }),
      ];
    },
  },
  {
    file: 'su-dung/ket-qua-6-loc-danh-sach.webp',
    steps: async (page) => {
      await showFindings(page);
      await findings(page)
        .getByRole('button', { name: /^Bộ lọc/ })
        .click();
      return [
        page.getByRole('switch', { name: /^Chỉ lỗi/ }),
        page.getByRole('combobox', { name: 'Lọc theo quy tắc' }),
        page.getByRole('combobox', { name: 'Lọc theo trạng thái xác minh' }),
      ];
    },
  },

  // 3. Xác minh một kết quả
  {
    file: 'su-dung/xac-minh-1-mo-ket-qua.webp',
    steps: async (page) => {
      await showFindings(page);
      return [
        findings(page)
          .getByRole('row', { name: /^Mở chi tiết/ })
          .first(),
      ];
    },
  },
  {
    file: 'su-dung/xac-minh-2-chi-tiet.webp',
    steps: async (page) => {
      await openFinding(page);
      return [
        dialog(page).locator('.finding-block').first(),
        dialog(page).getByRole('combobox', { name: 'Chuyển trạng thái' }),
      ];
    },
  },
  {
    file: 'su-dung/xac-minh-3-ghi-chu.webp',
    steps: async (page) => {
      await openFinding(page);
      await pickOption(
        page,
        dialog(page).getByRole('combobox', { name: 'Chuyển trạng thái' }),
        'Đã xử lý',
      );
      await dialog(page)
        .getByRole('textbox', { name: /^Ghi chú/ })
        .fill('Đã đối chiếu hóa đơn gốc, sửa trên KiotViet.');
      return [
        dialog(page).getByRole('combobox', { name: 'Chuyển trạng thái' }),
        dialog(page).getByRole('textbox', { name: /^Ghi chú/ }),
        dialog(page).getByRole('button', { name: 'Lưu xác minh' }),
      ];
    },
  },
  {
    file: 'su-dung/xac-minh-4-lich-su.webp',
    steps: async (page) => {
      await openFinding(page);
      await pickOption(
        page,
        dialog(page).getByRole('combobox', { name: 'Chuyển trạng thái' }),
        'Đã xử lý',
      );
      await dialog(page)
        .getByRole('textbox', { name: /^Ghi chú/ })
        .fill('Đã đối chiếu hóa đơn gốc, sửa trên KiotViet.');
      await dialog(page).getByRole('button', { name: 'Lưu xác minh' }).click();
      const history = dialog(page).locator('.review-history li').first();
      await history.waitFor();
      return [dialog(page).locator('.finding-badges'), history];
    },
  },

  // 4. Mở lại và chạy lại
  {
    file: 'su-dung/mo-lai-1-lan-chay.webp',
    steps: async (page) => {
      await openWorkflow(page);
      const badge = page.getByRole('button', { name: /^1\s*Lần chạy/ });
      await badge.click();
      return [badge, page.getByRole('button', { name: /Ngày 03\/12\/2026/ })];
    },
  },
  {
    file: 'su-dung/mo-lai-2-lich-su.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await tab(page, 'Lịch sử').click();
      return [
        tab(page, 'Lịch sử'),
        page.getByRole('searchbox', { name: 'Tìm lần chạy' }),
        page.getByRole('button', { name: 'Bộ lọc', exact: true }),
        page.getByRole('button', { name: /^Mở lần chạy/ }).first(),
      ];
    },
  },
  {
    file: 'su-dung/mo-lai-3-chay-lai.webp',
    steps: async (page) => {
      await openSampleRun(page);
      return [
        page.locator('.wf-run-head-meta'),
        page.getByRole('button', { name: 'Chạy lại' }),
      ];
    },
  },

  // 5. Sửa quy trình
  {
    file: 'su-dung/sua-1-phien-ban-va-sua.webp',
    steps: async (page) => {
      await openWorkflow(page);
      const bar = page.getByRole('group', { name: 'Phiên bản và thao tác' });
      return [
        bar.getByRole('combobox').first(),
        bar.getByRole('button', { name: 'Sửa', exact: true }),
        bar.getByRole('button', { name: 'Tạo phiên bản mới' }),
      ];
    },
  },
  {
    file: 'su-dung/sua-2-thanh-luu.webp',
    steps: async (page) => {
      await editWithChange(page);
      const bar = page.getByRole('group', { name: 'Lưu sơ đồ' });
      return [
        bar.getByRole('textbox', { name: 'Ghi chú cho phiên bản' }),
        bar.getByRole('button', { name: 'Chạy thử' }),
        bar.getByRole('button', { name: 'Lưu nháp' }),
        bar.getByRole('button', { name: 'Lưu', exact: true }),
        bar.getByRole('button', { name: 'Tạo phiên bản mới' }),
        bar.getByRole('button', { name: 'Hủy' }),
      ];
    },
  },
  {
    file: 'su-dung/sua-3-ban-nhap.webp',
    steps: async (page) => {
      await editWithChange(page);
      await page.getByRole('button', { name: 'Lưu nháp' }).click();
      const discard = page.getByRole('button', { name: 'Bỏ bản nháp' });
      await discard.waitFor();
      await page
        .getByRole('button', { name: 'Kiểm tra sơ đồ' })
        .getByText('Hợp lệ')
        .waitFor();
      return [
        discard,
        page
          .getByRole('complementary', { name: 'Thuộc tính' })
          .locator('.wf-save-hint'),
      ];
    },
  },
  {
    file: 'su-dung/sua-4-co-ban-nhap.webp',
    steps: async (page) => {
      await editWithChange(page);
      await page.getByRole('button', { name: 'Lưu nháp' }).click();
      await page.getByRole('button', { name: 'Bỏ bản nháp' }).waitFor();
      await page.getByRole('button', { name: 'Hủy' }).click();
      const badge = page
        .getByRole('group', { name: 'Phiên bản và thao tác' })
        .getByText('Có bản nháp');
      await badge.waitFor();
      return [badge];
    },
  },
  {
    file: 'su-dung/sua-5-khoi-phuc.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await menu(page).click();
      await page.getByRole('menuitem', { name: 'Tạo phiên bản mới' }).click();
      await page.getByText('Đã tạo phiên bản').waitFor();
      await tab(page, 'Phiên bản').click();
      return [
        tab(page, 'Phiên bản'),
        page.getByRole('button', { name: 'Sửa v2' }),
        page.getByRole('button', { name: 'Khôi phục v1' }),
      ];
    },
  },
  {
    file: 'su-dung/sua-6-xac-nhan-khoi-phuc.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await menu(page).click();
      await page.getByRole('menuitem', { name: 'Tạo phiên bản mới' }).click();
      await page.getByText('Đã tạo phiên bản').waitFor();
      await tab(page, 'Phiên bản').click();
      await page.getByRole('button', { name: 'Khôi phục v1' }).click();
      const confirm = page.getByRole('alertdialog');
      return [
        confirm.getByRole('button', { name: 'Khôi phục v1' }),
        confirm.getByRole('button', { name: 'Hủy' }),
      ];
    },
  },

  // 6. Đổi tên, nhân bản, lưu trữ
  {
    file: 'su-dung/quan-ly-1-menu.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await menu(page).click();
      return [
        page.getByRole('menuitem', { name: 'Đổi tên…' }),
        page.getByRole('menuitem', { name: /^Nhân bản/ }),
        page.getByRole('menuitem', { name: 'Lưu trữ' }),
      ];
    },
  },
  {
    file: 'su-dung/quan-ly-2-doi-ten.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await menu(page).click();
      await page.getByRole('menuitem', { name: 'Đổi tên…' }).click();
      const field = page.getByLabel('Tên mới của quy trình');
      await field.fill('Đối soát theo đơn hằng ngày');
      return [
        field,
        page.getByRole('button', { name: 'Đổi tên', exact: true }),
      ];
    },
  },
  {
    file: 'su-dung/quan-ly-3-nhan-ban.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await menu(page).click();
      await page.getByRole('menuitem', { name: /^Nhân bản/ }).click();
      const field = page.getByLabel(/^Tên quy trình mới, sao chép từ/);
      await field.waitFor();
      return [
        field,
        page.getByRole('button', { name: 'Nhân bản', exact: true }),
      ];
    },
  },
  {
    file: 'su-dung/quan-ly-4-hien-luu-tru.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await menu(page).click();
      await page.getByRole('menuitem', { name: 'Lưu trữ' }).click();
      await page
        .getByRole('status')
        .getByText('Đã lưu trữ', { exact: true })
        .waitFor();
      await page
        .getByRole('button', { name: 'Về danh sách quy trình' })
        .click();
      const show = page.getByLabel('Hiện quy trình đã lưu trữ');
      await show.check();
      const card = page
        .getByRole('listitem')
        .filter({ hasText: SAMPLE_WORKFLOW });
      return [show, card.getByText('Đã lưu trữ', { exact: true })];
    },
  },
  {
    file: 'su-dung/quan-ly-5-hien-lai.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await menu(page).click();
      await page.getByRole('menuitem', { name: 'Lưu trữ' }).click();
      await page
        .getByRole('status')
        .getByText('Đã lưu trữ', { exact: true })
        .waitFor();
      await menu(page).click();
      return [page.getByRole('menuitem', { name: 'Hiện lại' })];
    },
  },

  // 7. Cài đặt
  {
    file: 'su-dung/cai-dat-1-mo.webp',
    steps: async (page) => {
      await openSettings(page);
      const nav = page.getByRole('navigation', { name: 'Mục cài đặt' });
      return [
        nav.getByRole('button', { name: /^Cấu hình đối soát/ }),
        nav.getByRole('button', { name: /^Bộ tiêu chí kiểm tra/ }),
        page.getByLabel('Tệp bên trái'),
        page.getByLabel('Tệp bên phải'),
      ];
    },
  },
  {
    file: 'su-dung/cai-dat-2-chon-cau-hinh.webp',
    steps: async (page) => {
      await openSettings(page);
      await pickOption(page, page.getByLabel('Tệp bên trái'), /\(HDCT\)/);
      // Typed into the select's "Tìm…" box: right after the left pick, the
      // right-hand list showed only part of its options.
      await page.waitForTimeout(300);
      await page.getByLabel('Tệp bên phải').click();
      await page
        .getByRole('textbox', { name: 'Tìm trong danh sách' })
        .fill('BC');
      await page
        .getByRole('listbox')
        .getByRole('option', { name: /\(BC\)/ })
        .click();
      await page.getByRole('listbox').waitFor({ state: 'detached' });
      await page
        .getByRole('combobox', { name: 'Cấu hình', exact: true })
        .click();
      return [
        page.getByRole('listbox').getByRole('option', { name: /theo đơn/ }),
      ];
    },
  },
  {
    file: 'su-dung/cai-dat-3-tieu-chi.webp',
    steps: async (page) => {
      await openSettings(page);
      await page
        .getByRole('navigation', { name: 'Mục cài đặt' })
        .getByRole('button', { name: /^Bộ tiêu chí kiểm tra/ })
        .click();
      await page
        .getByRole('radio', { name: 'Bảng đối soát của hai tệp' })
        .check();
      return [
        page.getByRole('radio', { name: 'Một tệp Excel' }),
        page.getByRole('radio', { name: 'Bảng đối soát của hai tệp' }),
        page.getByRole('combobox', { name: 'Cấu hình đối soát' }),
      ];
    },
  },
];
