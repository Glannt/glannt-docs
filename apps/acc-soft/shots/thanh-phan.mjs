// Pages "Thành phần giao diện" (huong-dan/thanh-phan/): one full screen per part, numbered.
import {
  SAMPLE_WORKFLOW as WORKFLOW,
  chooseFile,
  openWorkflow,
  tab,
} from './_lib.mjs';

// Lines only the browser preview shows (the desktop app reads the file): hidden before a shot.
const PREVIEW_ONLY =
  /^(Bản xem trước trong trình duyệt|Trình duyệt không đọc được)/;

async function hidePreviewText(page) {
  await page.evaluate((source) => {
    const re = new RegExp(source);
    for (const el of document.querySelectorAll('main *, [role=dialog] *')) {
      if (el.children.length === 0 && re.test(el.textContent.trim())) {
        el.style.display = 'none';
      }
    }
  }, PREVIEW_ONLY.source);
}

/** Blurs every leaf element whose text contains one of the codes (they may come from a real file). */
async function blurCodes(page, codes = ['HD300381', 'HD300293', 'HD300294']) {
  await page.evaluate((list) => {
    for (const el of document.querySelectorAll('body *')) {
      if (
        el.children.length === 0 &&
        list.some((c) => el.textContent.includes(c))
      ) {
        el.style.filter = 'blur(5px)';
      }
    }
  }, codes);
}

/** Picks an option in the app's own select (button + listbox). */
async function pick(page, combobox, name) {
  await combobox.click();
  await page
    .getByRole('listbox')
    .getByRole('option', { name, exact: typeof name === 'string' })
    .first()
    .click();
}

const collapseSidebar = (page) =>
  page.getByRole('button', { name: 'Thu gọn thanh bên' }).click();

const listReady = (page) =>
  page.getByText(WORKFLOW, { exact: true }).first().waitFor();

const canvas = (page) => page.getByRole('group', { name: 'Sơ đồ đang sửa' });
const inspector = (page) =>
  page.getByRole('complementary', { name: 'Thuộc tính' });
const step = (page, name, nth = 0) =>
  canvas(page).getByRole('button', { name, exact: true }).nth(nth);

async function openEditor(page) {
  await openWorkflow(page);
  await page.getByRole('button', { name: 'Sửa', exact: true }).click();
  await canvas(page).waitFor();
}

/** Opens the settings dialog of a step of the sample workflow. */
async function openStepDialog(page, stepName, button, nth = 0) {
  await openEditor(page);
  await step(page, stepName, nth).click();
  await inspector(page).getByRole('button', { name: button }).click();
  const dialog = page.getByRole('dialog').last();
  await dialog.waitFor();
  return dialog;
}

/** A new workflow: Bấm chạy → Tệp Excel, plus a second Tệp Excel left unconnected (one error). */
async function smallWorkflow(page) {
  await page.getByRole('button', { name: 'Quy trình mới' }).click();
  await page.getByLabel('Tên quy trình mới').fill('Ví dụ');
  await page.getByRole('button', { name: 'Tạo và mở sơ đồ' }).click();
  await canvas(page).waitFor();
  await page.getByRole('button', { name: 'Thêm bước Tệp Excel' }).click();
  await page.getByRole('button', { name: 'Thêm bước Tệp Excel' }).click();
  // New steps land on top of "Bấm chạy": move them apart with the keyboard.
  const files = canvas(page).getByRole('button', { name: /^Tệp Excel/ });
  for (const [nth, vertical] of [
    [0, 'Shift+ArrowUp'],
    [1, 'Shift+ArrowDown'],
  ]) {
    await files.nth(nth).focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+ArrowRight');
    await page.keyboard.press(vertical);
  }
  await step(page, 'Bấm chạy').click();
  await pick(
    page,
    inspector(page).getByRole('combobox', { name: 'Nối Tín hiệu tới' }),
    /^Tệp Excel/,
  );
  await inspector(page).getByRole('button', { name: 'Nối' }).click();
}

async function openRun(page) {
  await openWorkflow(page);
  await page.getByRole('button', { name: /^1\s*Lần chạy/ }).click();
  await page.getByRole('button', { name: /Ngày 03\/12\/2026/ }).click();
  await page.getByRole('region', { name: 'Bảng kết quả theo đơn' }).waitFor();
}

const results = (page) =>
  page.getByRole('region', { name: 'Bảng kết quả theo đơn' });

/** Widens the result side of the run page by dragging the splitter left. */
async function widenResults(page) {
  await collapseSidebar(page);
  const bar = await page
    .getByRole('separator', { name: 'Kéo để đổi độ rộng hai khung' })
    .boundingBox();
  await page.mouse.move(bar.x + bar.width / 2, bar.y + bar.height / 2);
  await page.mouse.down();
  await page.mouse.move(380, bar.y + bar.height / 2, { steps: 8 });
  await page.mouse.up();
}

const shots = [
  // 1. Thanh bên
  {
    file: 'thanh-phan/thanh-ben-1-tong-the.webp',
    steps: async (page) => {
      await page.getByText(WORKFLOW, { exact: true }).first().waitFor();
      return [
        page.getByText('Rà soát hóa đơn', { exact: true }),
        page.getByRole('button', { name: 'Thu gọn thanh bên' }),
        page.getByRole('button', { name: 'Quy trình', exact: true }),
        page.getByRole('button', { name: 'Cài đặt', exact: true }),
        page.getByRole('button', { name: /Người dùng cục bộ/ }),
        page.getByText('Sổ cục bộ · dữ liệu không rời khỏi máy này'),
        page.getByText(/UTC\+7 · VND/),
      ];
    },
  },
  {
    file: 'thanh-phan/thanh-ben-2-menu-tai-khoan.webp',
    steps: async (page) => {
      await listReady(page);
      await page.getByRole('button', { name: /Người dùng cục bộ/ }).click();
      return [page.getByRole('menuitem', { name: 'Cài đặt' })];
    },
  },
  {
    file: 'thanh-phan/thanh-ben-3-thu-gon.webp',
    steps: async (page) => {
      await listReady(page);
      await collapseSidebar(page);
      return [page.getByRole('button', { name: 'Mở rộng thanh bên' })];
    },
  },

  // 2. Danh sách quy trình
  {
    file: 'thanh-phan/danh-sach-1-tong-the.webp',
    steps: async (page) => {
      const card = page.getByRole('listitem', { name: WORKFLOW, exact: true });
      await card.waitFor();
      return [
        page.getByRole('heading', { name: 'Quy trình', exact: true }),
        page.getByRole('button', { name: 'Quy trình mới' }),
        page.getByRole('searchbox', { name: 'Tìm quy trình' }),
        card,
        card.getByText('Mã user-1'),
        card.getByText('Phiên bản mới nhất'),
        card.getByText('Lần chạy gần nhất'),
        card.getByText('Hoàn tất'),
        card.getByText('Số lần chạy'),
      ];
    },
  },
  {
    file: 'thanh-phan/danh-sach-2-da-luu-tru.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await page
        .getByRole('button', { name: 'Thao tác với quy trình' })
        .click();
      await page.getByRole('menuitem', { name: 'Lưu trữ' }).click();
      await page
        .getByRole('button', { name: 'Về danh sách quy trình' })
        .click();
      await page.getByText('Hiện quy trình đã lưu trữ').click();
      const card = page.getByRole('listitem', { name: WORKFLOW, exact: true });
      return [
        page.getByText('Hiện quy trình đã lưu trữ'),
        card.getByText('Đã lưu trữ', { exact: true }),
      ];
    },
  },
  {
    file: 'thanh-phan/danh-sach-3-quy-trinh-moi.webp',
    steps: async (page) => {
      await page.getByRole('button', { name: 'Quy trình mới' }).click();
      await page.getByLabel('Tên quy trình mới').fill('Đối soát trả hàng');
      await page.waitForTimeout(600);
      return [
        page.getByLabel('Tên quy trình mới'),
        page.getByRole('button', { name: 'Tạo và mở sơ đồ' }),
        page.getByRole('button', { name: 'Hủy', exact: true }),
      ];
    },
  },

  // 3. Màn quy trình: thanh trên
  {
    file: 'thanh-phan/man-quy-trinh-1-thanh-tren.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await collapseSidebar(page);
      const bar = page.getByRole('group', { name: 'Quản lý quy trình' });
      await bar.getByText('Mã user-1').waitFor();
      return [
        bar.getByRole('button', { name: 'Về danh sách quy trình' }),
        bar.getByRole('heading', { name: WORKFLOW }).locator('..'),
        bar.getByRole('tablist', { name: 'Phần của quy trình' }),
        bar.getByRole('button', { name: 'Kỹ thuật' }),
        page.getByRole('button', { name: /^Chạy v\d+…$/ }),
        bar.getByRole('button', { name: 'Thao tác với quy trình' }),
      ];
    },
  },
  {
    file: 'thanh-phan/man-quy-trinh-2-menu.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await page
        .getByRole('button', { name: 'Thao tác với quy trình' })
        .click();
      const menu = page.getByRole('menu', { name: 'Thao tác với quy trình' });
      return [
        menu.getByRole('menuitem', { name: 'Đổi tên…' }),
        menu.getByRole('menuitem', { name: 'Nhân bản thành quy trình mới…' }),
        menu.getByRole('menuitem', { name: 'Tạo phiên bản mới' }),
        menu.getByRole('menuitem', { name: 'Lưu trữ' }),
      ];
    },
  },
  {
    file: 'thanh-phan/man-quy-trinh-3-nhan-ban.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await page
        .getByRole('button', { name: 'Thao tác với quy trình' })
        .click();
      await page
        .getByRole('menuitem', { name: 'Nhân bản thành quy trình mới…' })
        .click();
      const field = page.getByLabel(/Tên quy trình mới, sao chép từ/);
      await field.click(); // moves the pointer off "…", so its tooltip closes
      await page.waitForTimeout(400);
      return [
        field,
        page.getByRole('button', { name: 'Nhân bản', exact: true }),
        page.getByRole('button', { name: 'Hủy', exact: true }),
      ];
    },
  },

  // 4. Bốn thẻ của màn quy trình
  {
    file: 'thanh-phan/the-1-so-do.webp',
    steps: async (page) => {
      await openWorkflow(page);
      const stage = page.getByRole('group', { name: 'Phiên bản và thao tác' });
      await page.getByRole('button', { name: 'Vừa khung' }).click();
      await page
        .getByRole('button', { name: 'Đối soát', exact: true })
        .first()
        .click();
      return [
        stage.getByRole('combobox', { name: 'Phiên bản sơ đồ' }),
        stage.getByRole('button', { name: 'Sửa', exact: true }),
        stage.getByRole('button', { name: 'Tạo phiên bản mới' }),
        page.getByRole('button', { name: /Lần chạy/ }),
        page.getByRole('group', { name: 'Thu phóng sơ đồ' }),
        page.locator('.wf-drawer-right'),
      ];
    },
  },
  {
    file: 'thanh-phan/the-2-lan-chay.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await page.getByRole('button', { name: /^1\s*Lần chạy/ }).click();
      return [page.getByRole('button', { name: /Ngày 03\/12\/2026/ })];
    },
  },
  {
    file: 'thanh-phan/the-3-tong-quan.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await tab(page, 'Tổng quan').click();
      return [
        page.getByRole('region', { name: 'Thông tin chung' }),
        page.getByRole('region', { name: 'Lần chạy' }),
      ];
    },
  },
  {
    file: 'thanh-phan/the-4-phien-ban.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await page
        .getByRole('button', { name: 'Thao tác với quy trình' })
        .click();
      await page.getByRole('menuitem', { name: 'Tạo phiên bản mới' }).click();
      await tab(page, 'Phiên bản').click();
      const table = page.getByRole('table', {
        name: 'Các phiên bản sơ đồ, mới nhất trước',
      });
      await table.getByRole('button', { name: 'Khôi phục v1' }).waitFor();
      return [
        table.getByText('Mới nhất', { exact: true }),
        table.getByText('Đã lưu', { exact: true }),
        table.getByRole('button', { name: 'Xem v2' }),
        table.getByRole('button', { name: 'Sửa v2' }),
        table.getByRole('button', { name: 'Khôi phục v1' }),
      ];
    },
  },
  {
    file: 'thanh-phan/the-5-lich-su.webp',
    steps: async (page) => {
      await openWorkflow(page);
      await tab(page, 'Lịch sử').click();
      await page.getByRole('button', { name: 'Bộ lọc' }).click();
      return [
        page.getByRole('searchbox', { name: 'Tìm lần chạy' }),
        page.getByRole('button', { name: 'Bộ lọc' }),
        page.getByRole('combobox', { name: 'Lọc theo kết quả' }),
        page.getByRole('button', { name: /^Mở lần chạy/ }).first(),
      ];
    },
  },

  // 5. Trình sửa sơ đồ
  {
    file: 'thanh-phan/trinh-sua-1-thanh-luu.webp',
    steps: async (page) => {
      await openEditor(page);
      await collapseSidebar(page);
      const bar = page.getByRole('group', { name: 'Lưu sơ đồ' });
      return [
        bar.getByRole('heading', { name: WORKFLOW }),
        bar.getByRole('button', { name: 'Sửa tên và mô tả' }),
        bar.getByText('Sửa v1', { exact: true }),
        bar.getByRole('button', { name: 'Kiểm tra sơ đồ' }),
        bar.getByRole('button', { name: 'Hoàn tác' }),
        bar.getByRole('button', { name: 'Làm lại' }),
        bar.getByRole('button', { name: 'Giải thích' }),
        bar.getByRole('button', { name: 'Kỹ thuật' }),
        bar.getByRole('textbox', { name: 'Ghi chú cho phiên bản' }),
        bar.getByRole('button', { name: 'Chạy thử' }),
        bar.getByRole('button', { name: 'Lưu nháp' }),
        bar.getByRole('button', { name: 'Lưu', exact: true }),
        bar.getByRole('button', { name: 'Tạo phiên bản mới' }),
        bar.getByRole('button', { name: 'Hủy', exact: true }),
      ];
    },
  },
  {
    file: 'thanh-phan/trinh-sua-2-ba-vung.webp',
    steps: async (page) => {
      await openEditor(page);
      await page.getByRole('button', { name: 'Vừa khung' }).click();
      return [
        page.getByRole('complementary', { name: 'Danh mục bước' }),
        page.getByRole('button', { name: 'Thêm bước Tệp Excel' }),
        page.getByRole('button', { name: 'Thu gọn danh mục bước' }),
        canvas(page),
        page.getByRole('group', { name: 'Thu phóng sơ đồ' }),
        inspector(page),
      ];
    },
  },
  {
    file: 'thanh-phan/trinh-sua-3-buoc-va-day.webp',
    steps: async (page) => {
      await smallWorkflow(page);
      await collapseSidebar(page);
      await page.getByRole('button', { name: 'Vừa khung' }).click();
      return [
        step(page, 'Bấm chạy'),
        canvas(page).locator('.wf-port-out .wf-port-dot').first(),
        canvas(page).locator('.wf-edge').first(),
        canvas(page)
          .getByRole('button', { name: 'Tệp Excel', exact: true })
          .first(),
        canvas(page).getByRole('button', { name: 'Tệp Excel, có lỗi' }),
        canvas(page).getByText('Có lỗi').first(),
        page.getByRole('button', { name: 'Kiểm tra sơ đồ' }),
      ];
    },
  },
  {
    file: 'thanh-phan/trinh-sua-4-thuoc-tinh-buoc.webp',
    steps: async (page) => {
      await openEditor(page);
      await step(page, 'Đối soát').click();
      const box = inspector(page);
      return [
        box.getByRole('button', { name: 'Cấu hình đối soát…' }),
        box.getByRole('heading', { name: 'Nhận dữ liệu' }),
        box.getByRole('button', { name: 'Gỡ' }).first(),
        box.getByRole('heading', { name: 'Gửi dữ liệu' }),
        box.getByRole('combobox', { name: 'Nối Bảng đối soát tới' }),
        box.getByRole('button', { name: 'Nối' }).first(),
        box.getByRole('button', { name: 'Xóa bước này' }),
      ];
    },
  },
  {
    file: 'thanh-phan/trinh-sua-6-kiem-tra-so-do.webp',
    steps: async (page) => {
      await smallWorkflow(page);
      await page.getByRole('button', { name: 'Kiểm tra sơ đồ' }).click();
      return [page.getByRole('dialog', { name: 'Kiểm tra sơ đồ' })];
    },
  },
  {
    file: 'thanh-phan/trinh-sua-7-ban-nhap.webp',
    steps: async (page) => {
      await openEditor(page);
      await collapseSidebar(page);
      await page.getByRole('button', { name: 'Thêm bước Lọc bảng' }).click();
      await page.getByRole('button', { name: 'Lưu nháp' }).click();
      const bar = page.getByRole('group', { name: 'Lưu sơ đồ' });
      await bar.getByRole('button', { name: 'Bỏ bản nháp' }).waitFor();
      return [
        bar.getByRole('button', { name: 'Kiểm tra sơ đồ' }),
        bar.getByRole('button', { name: 'Lưu', exact: true }),
        bar.getByRole('button', { name: 'Bỏ bản nháp' }),
        inspector(page).getByText(/Bản nháp lưu lúc/),
      ];
    },
  },

  // 6. Các loại bước
  {
    file: 'thanh-phan/loai-buoc-1-tren-so-do.webp',
    steps: async (page) => {
      await openEditor(page);
      await collapseSidebar(page);
      await page.getByRole('button', { name: 'Thu gọn danh mục bước' }).click();
      await page.getByRole('button', { name: 'Đóng khung thuộc tính' }).click();
      await page.getByRole('button', { name: 'Vừa khung' }).click();
      return [
        step(page, 'Bấm chạy'),
        step(page, 'Tệp Excel'),
        step(page, 'Gom nhóm'),
        step(page, 'Đối soát'),
        step(page, 'Kiểm tra', 3),
        step(page, 'Gộp kết quả'),
        step(page, 'Lưu lần đối soát'),
      ];
    },
  },

  // 7. Hộp khai báo cột
  {
    file: 'thanh-phan/hop-cot-1-phan-dau.webp',
    steps: async (page) => {
      const d = await openStepDialog(page, 'Tệp Excel', 'Khai báo cột…');
      await hidePreviewText(page);
      return [
        d.getByRole('status'),
        d.getByRole('combobox', { name: 'Khai báo' }),
        d.getByRole('textbox', { name: 'Tên tệp' }),
        d.getByRole('textbox', { name: 'Mã ngắn' }),
        d.getByRole('textbox', { name: 'Mã lưu' }),
        d.getByRole('button', { name: 'Chọn tệp Excel…' }),
        d.getByRole('group', { name: 'Cách đọc tệp' }),
        d.getByRole('searchbox', { name: 'Tìm cột' }),
        d.getByRole('button', { name: /Bộ lọc/ }),
        d.getByRole('button', { name: 'Lưu', exact: true }),
      ];
    },
  },
  {
    file: 'thanh-phan/hop-cot-2-bang-cot.webp',
    steps: async (page) => {
      await smallWorkflow(page);
      await step(page, 'Tệp Excel').click();
      await inspector(page)
        .getByRole('button', { name: 'Khai báo cột…' })
        .click();
      const d = page.getByRole('dialog').last();
      await chooseFile(
        page,
        d.getByRole('button', { name: 'Chọn tệp Excel…' }),
        'HOA DON CHI TIET 03-12.xlsx',
      );
      await d
        .getByText('HOA DON CHI TIET 03-12.xlsx', { exact: false })
        .waitFor();
      await hidePreviewText(page);
      await d.getByRole('table').scrollIntoViewIfNeeded();
      const row = d.getByRole('row').nth(1);
      return [
        d.getByText(/HOA DON CHI TIET 03-12\.xlsx ·/),
        d.getByRole('checkbox', { name: 'Chọn tất cả cột' }),
        row.getByRole('textbox', { name: 'Khóa cột' }),
        row.getByRole('combobox', { name: 'Kiểu cột' }),
        d.getByText('Gợi ý', { exact: true }).first(),
        row.getByRole('checkbox', { name: 'Bắt buộc' }),
      ];
    },
  },
  {
    file: 'thanh-phan/hop-cot-3-loc-dong.webp',
    steps: async (page) => {
      const d = await openStepDialog(page, 'Tệp Excel', 'Khai báo cột…', 1);
      await d.getByRole('button', { name: /Bộ lọc/ }).click();
      const r = page.getByRole('region', { name: 'Bộ lọc dòng' });
      return [
        r.getByRole('switch', { name: 'Chỉ giữ một loại dòng' }),
        r.getByRole('combobox', { name: 'Cột lọc dòng' }),
        r.getByRole('combobox', { name: 'Điều kiện lọc dòng' }),
        r.getByRole('textbox', { name: 'Tiền tố cần giữ' }),
        r.getByRole('button', { name: 'Thử trên tệp mẫu' }),
      ];
    },
  },

  // 8. Hộp Lọc bảng, Gom nhóm
  {
    file: 'thanh-phan/hop-loc-gom-1-loc-bang.webp',
    steps: async (page) => {
      await openEditor(page);
      await page.getByRole('button', { name: 'Thêm bước Lọc bảng' }).click();
      await step(page, 'Tệp Excel').click();
      await pick(
        page,
        inspector(page).getByRole('combobox', {
          name: 'Nối Bảng từ tệp Excel tới',
        }),
        /Lọc bảng/,
      );
      await inspector(page).getByRole('button', { name: 'Nối' }).click();
      await canvas(page)
        .getByRole('button', { name: /^Lọc bảng/ })
        .click();
      await inspector(page)
        .getByRole('button', { name: 'Chọn cột và dòng…' })
        .click();
      const d = page.getByRole('dialog', { name: 'Chọn cột và dòng giữ lại' });
      await d.getByText(/Cột giữ lại/).waitFor();
      return [
        d.getByText(/Cột giữ lại/),
        d.getByRole('button', { name: 'Chọn tất cả' }),
        d.getByRole('button', { name: 'Bỏ tất cả' }),
        d.getByRole('button', { name: /Chọn tệp mẫu/ }),
        d.getByRole('searchbox', { name: 'Tìm cột' }),
        d.getByRole('checkbox').first(),
        d.getByText(/Lọc dòng theo cột/),
        d.getByRole('button', { name: 'Xong' }),
      ];
    },
  },
  {
    file: 'thanh-phan/hop-loc-gom-2-gom-nhom.webp',
    steps: async (page) => {
      const d = await openStepDialog(page, 'Gom nhóm', 'Chọn cách gom…');
      await blurCodes(page);
      return [
        d.getByRole('list').first(),
        d.getByRole('searchbox', { name: 'Tìm cột' }),
        d.getByRole('combobox', { name: 'Cách lấy cột Mã hóa đơn' }),
        d.getByRole('combobox', { name: 'Cách lấy cột Thành tiền' }),
        d.getByRole('button', { name: 'Lưu', exact: true }),
      ];
    },
  },
  {
    file: 'thanh-phan/hop-doi-soat-1-phan-dau.webp',
    steps: async (page) => {
      const d = await openStepDialog(page, 'Đối soát', 'Cấu hình đối soát…');
      return [
        d.getByText('Cột khóa để ghép', { exact: true }).first(),
        d.getByText('Mỗi tệp đem ra so thế nào', { exact: true }).first(),
        d.getByRole('button', { name: 'Lưu', exact: true }),
      ];
    },
  },
  {
    file: 'thanh-phan/hop-doi-soat-2-phep-so.webp',
    steps: async (page) => {
      const d = await openStepDialog(page, 'Đối soát', 'Cấu hình đối soát…');
      await d
        .getByRole('button', { name: 'Thêm phép so', exact: true })
        .scrollIntoViewIfNeeded();
      return [
        d.getByLabel('Mã phép so').first(),
        d.getByRole('button', { name: 'Thêm phép so', exact: true }),
        d.getByRole('button', { name: 'Thêm phép so chữ', exact: true }),
      ];
    },
  },
  {
    file: 'thanh-phan/hop-doi-soat-3-thu-tep-mau.webp',
    steps: async (page) => {
      const d = await openStepDialog(page, 'Đối soát', 'Cấu hình đối soát…');
      for (const code of ['HDCT', 'BC']) {
        await chooseFile(
          page,
          d.getByRole('button', { name: `Tệp mẫu ${code}…` }),
          code === 'HDCT'
            ? 'HOA DON CHI TIET 03-12.xlsx'
            : 'BAO CAO CUOI NGAY 03-12.xls',
        );
      }
      await d.getByRole('button', { name: 'Xem bảng đối soát' }).click();
      const table = d.getByTestId('result-row').first();
      await table.waitFor();
      await table.scrollIntoViewIfNeeded();
      return [
        d.getByRole('button', { name: /HOA DON CHI TIET/ }),
        d.getByRole('button', { name: /BAO CAO CUOI NGAY/ }),
        d.getByRole('button', { name: 'Xem bảng đối soát' }),
      ];
    },
  },
  {
    file: 'thanh-phan/hop-tieu-chi-1-tong-the.webp',
    steps: async (page) => {
      // The sample's sets are old-style (view only): open one and start a new-style copy.
      const d = await openStepDialog(page, 'Kiểm tra', 'Bộ tiêu chí…');
      await d
        .getByRole('button', { name: 'Tạo bản mới theo cách mới' })
        .click();
      await d.getByRole('button', { name: 'Thêm tiêu chí' }).waitFor();
      return [
        d.getByText('1. Tiêu chí', { exact: true }).first(),
        d.getByRole('button', { name: 'Thêm tiêu chí' }),
        d.getByText('2. Quy tắc', { exact: true }).first(),
        d.getByRole('button', { name: 'Thêm quy tắc' }),
      ];
    },
  },
];

// Room above the top bar, so the numbered badges there are not cut off.
const TOP_ROOM = 'main { padding-top: 22px !important; }';

export default shots.map((shot) => ({
  ...shot,
  steps: async (page) => {
    await page.addStyleTag({ content: TOP_ROOM });
    return shot.steps(page);
  },
}));
