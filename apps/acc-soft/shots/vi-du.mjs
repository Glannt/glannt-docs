// Section "Ví dụ: Hóa đơn chi tiết và Báo cáo cuối ngày" — builds a NEW workflow
// step by step. Each shot starts from a fresh page, so builders replay the earlier stages.
import { chooseFile } from './_lib.mjs';

export const NAME = 'Đối soát HĐCT với Báo cáo cuối ngày';
export const HDCT_FILE = 'HOA DON CHI TIET 12-12.xlsx';
export const BC_FILE = 'BAO CAO CUOI NGAY 12-12.xls';
const HDCT_COLS = [
  'Mã hóa đơn',
  'Thành tiền',
  'Tổng tiền hàng',
  'Giảm giá hóa đơn',
  'Thu khác',
];

export const canvas = (page) =>
  page.getByRole('group', { name: 'Sơ đồ đang sửa' });
export const inspector = (page) =>
  page.getByRole('complementary', { name: 'Thuộc tính' });
export const step = (page, name, n = 0) =>
  canvas(page)
    .getByRole('button', { name: new RegExp(`^${name}`) })
    .nth(n);
const dialog = (page, name) => page.getByRole('dialog', { name });

/** Radix select: open, pick an option by name (or index among same names). */
export async function pick(page, combo, name, n = 0) {
  await combo.click();
  await page
    .getByRole('listbox')
    .getByRole('option', { name, exact: true })
    .nth(n)
    .click();
}

/** Moves a step on the canvas to graph position (x, y) with the arrow keys (Shift = 50, plain = 10). */
export async function moveTo(page, node, x, y) {
  const t = await node.getAttribute('transform');
  const [, cx, cy] = t
    .match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/)
    .map(Number);
  await node.focus();
  for (const [d, plus, minus] of [
    [x - cx, 'ArrowRight', 'ArrowLeft'],
    [y - cy, 'ArrowDown', 'ArrowUp'],
  ]) {
    const key = d >= 0 ? plus : minus;
    const a = Math.abs(Math.round(d / 10) * 10);
    for (let i = 0; i < Math.floor(a / 50); i++)
      await page.keyboard.press(`Shift+${key}`);
    for (let i = 0; i < (a % 50) / 10; i++) await page.keyboard.press(key);
  }
}

// Graph positions of the steps, left to right.
const AT = {
  start: [0, 170],
  hdct: [240, 60],
  bc: [240, 280],
  gom: [480, 60],
  doiSoat: [720, 170],
  kiemTra: [960, 170],
};

/** Scrolls the first locator into view; returns all of them (for marking). */
export async function show(...targets) {
  await targets[0].scrollIntoViewIfNeeded();
  return targets;
}

// ---- Stage 2: new workflow ------------------------------------------------

export async function newWorkflow(page) {
  await page
    .getByRole('button', { name: 'Quy trình mới', exact: true })
    .click();
  await page.getByLabel('Tên quy trình mới').fill(NAME);
  await page.getByRole('button', { name: 'Tạo và mở sơ đồ' }).click();
  await canvas(page).waitFor();
}

/** From the selected step's "Gửi dữ liệu", connects to option `target`. */
export async function connect(page, from, target, port = 0, opt = 0) {
  await from.click();
  const combo = inspector(page).getByRole('combobox', { name: /^Nối .* tới$/ });
  await pick(page, combo.nth(port), target, opt);
  await inspector(page)
    .getByRole('button', { name: 'Nối', exact: true })
    .nth(port)
    .click();
}

// ---- Stage 3: HDCT file ---------------------------------------------------

/** Adds a catalogue step and moves it to its place; returns its locator. */
export async function add(page, name, n, at) {
  await page.getByRole('button', { name: `Thêm bước ${name}` }).click();
  const node = step(page, name, n);
  await moveTo(page, node, ...at);
  await fit(page); // keeps every step on screen (and clickable)
  return node;
}

export async function fit(page) {
  const b = page.getByRole('button', { name: 'Vừa khung' });
  if ((await b.getAttribute('aria-pressed')) !== 'true') await b.click();
}

export async function addHdctStep(page) {
  await moveTo(page, step(page, 'Bấm chạy'), ...AT.start);
  await add(page, 'Tệp Excel', 0, AT.hdct);
  await connect(page, step(page, 'Bấm chạy'), 'Tệp Excel · Tín hiệu');
}

export async function openSchema(page, n) {
  await step(page, 'Tệp Excel', n).click();
  await inspector(page).getByRole('button', { name: 'Khai báo cột…' }).click();
  return dialog(page, 'Tệp Excel');
}

/** Fills the HDCT declaration up to `upTo`: 'name' | 'file' | 'cols' | 'save'. */
export async function declareHdct(page, upTo = 'save') {
  const d = await openSchema(page, 0);
  await d.getByLabel('Tên tệp').fill('Hóa đơn chi tiết');
  await d.getByLabel('Mã ngắn').fill('HDCT');
  if (upTo === 'name') return d;
  await chooseFile(
    page,
    d.getByRole('button', { name: 'Chọn tệp Excel…' }),
    HDCT_FILE,
  );
  await d.getByRole('table').waitFor();
  if (upTo === 'file') return d;
  for (const c of HDCT_COLS)
    await d
      .getByRole('checkbox', { name: `Dùng cột ${c}`, exact: true })
      .check();
  await d
    .getByRole('row', { name: /^Dùng cột Mã hóa đơn/ })
    .getByRole('checkbox', { name: 'Bắt buộc' })
    .check();
  if (upTo === 'cols') return d;
  await d.getByRole('contentinfo').getByRole('button', { name: 'Lưu' }).click();
  await d.waitFor({ state: 'hidden' });
}

// ---- Stage 4: daily report file -------------------------------------------

export async function addBcStep(page) {
  await add(page, 'Tệp Excel', 1, AT.bc);
  // Both file steps are called "Tệp Excel"; the list keeps the order they were added.
  await connect(page, step(page, 'Bấm chạy'), 'Tệp Excel · Tín hiệu', 0, 1);
}

/** Fills the BC declaration up to 'mode' | 'file' | 'filter' | 'tried' | 'save'. */
export async function declareBc(page, upTo = 'save') {
  const d = await openSchema(page, 1);
  await d.getByLabel('Tên tệp').fill('Báo cáo cuối ngày');
  await d.getByLabel('Mã ngắn').fill('BC');
  await d.getByRole('radio', { name: /^Báo cáo cuối ngày KiotViet/ }).check();
  if (upTo === 'mode') return d;
  await chooseFile(
    page,
    d.getByRole('button', { name: 'Chọn tệp Excel…' }),
    BC_FILE,
  );
  await d.getByRole('button', { name: 'Chọn tệp khác…' }).waitFor();
  if (upTo === 'file') return d;
  await d.getByRole('button', { name: 'Bộ lọc' }).click();
  await page.getByRole('switch', { name: 'Chỉ giữ một loại dòng' }).click();
  await pick(
    page,
    page.getByRole('combobox', { name: 'Cột lọc dòng' }),
    'Mã chứng từ',
  );
  await page.getByRole('textbox', { name: 'Tiền tố cần giữ' }).fill('HD');
  if (upTo === 'filter') return d;
  await page.getByRole('button', { name: 'Thử trên tệp mẫu' }).click();
  await page.waitForTimeout(400);
  if (upTo === 'tried') return d;
  await d.getByRole('button', { name: 'Bộ lọc' }).click(); // close the popover
  await d.getByRole('contentinfo').getByRole('button', { name: 'Lưu' }).click();
  await d.waitFor({ state: 'hidden' });
}

export async function stage4(page) {
  await newWorkflow(page);
  await addHdctStep(page);
  await declareHdct(page);
  await addBcStep(page);
}

// ---- Stage 5: group the invoice lines by invoice code ---------------------

const GROUP = {
  'Mã hóa đơn': 'Nhóm theo',
  'Tổng tiền hàng': 'Lấy 1 lần',
  'Giảm giá hóa đơn': 'Lấy 1 lần',
  'Thu khác': 'Lấy 1 lần',
  'Thành tiền': 'Cộng dồn',
};

export async function addGroupStep(page) {
  await add(page, 'Gom nhóm', 0, AT.gom);
  await connect(
    page,
    step(page, 'Tệp Excel', 0),
    'Gom nhóm · Bảng từ tệp Excel',
  );
}

export async function openGroup(page) {
  await step(page, 'Gom nhóm').click();
  await inspector(page).getByRole('button', { name: 'Chọn cách gom…' }).click();
  return dialog(page, 'Gom các dòng thành một dòng mỗi nhóm');
}

/** upTo: 'open' | 'set' | 'save'. */
export async function configGroup(page, upTo = 'save') {
  const d = await openGroup(page);
  if (upTo === 'open') return d;
  for (const [col, how] of Object.entries(GROUP))
    await pick(
      page,
      d.getByRole('combobox', { name: `Cách lấy cột ${col}` }),
      how,
    );
  if (upTo === 'set') return d;
  await d.getByRole('contentinfo').getByRole('button', { name: 'Lưu' }).click();
  await d.waitFor({ state: 'hidden' });
}

export async function stage5(page) {
  await stage4(page);
  await declareBc(page);
  await addGroupStep(page);
}

// ---- Stage 6: reconcile ---------------------------------------------------

export async function addReconcileStep(page) {
  await add(page, 'Đối soát', 0, AT.doiSoat);
  await connect(
    page,
    step(page, 'Gom nhóm'),
    'Đối soát · Bảng từ tệp Excel (bên trái)',
  );
}

/** Connects BC to the right side; the app then opens the reconcile settings by itself. */
export async function connectRight(page) {
  await connect(
    page,
    step(page, 'Tệp Excel', 1),
    'Đối soát · Bảng từ tệp Excel (bên phải)',
  );
}

/**
 * Fills the reconcile settings (copied from the app's sample set "HDCT ↔ BC theo đơn")
 * up to 'name' | 'keys' | 'agg' | 'cmp1' | 'cmp2' | 'tried' | 'save'.
 */
export async function configReconcile(page, upTo = 'save') {
  const d = dialog(page, 'Đối soát');
  await d.getByLabel('Tên cấu hình').fill('HDCT ↔ BC theo đơn');
  if (upTo === 'name') return d;
  await pick(
    page,
    d.getByRole('combobox', { name: 'Cột khóa HDCT' }),
    'Mã hóa đơn',
  );
  await pick(
    page,
    d.getByRole('combobox', { name: 'Cột khóa BC' }),
    'Mã chứng từ',
  );
  if (upTo === 'keys') return d;
  await d
    .getByRole('group', { name: 'Báo cáo cuối ngày (BC)' })
    .getByRole('radio', { name: /^Cộng các dòng cùng mã/ })
    .check();
  if (upTo === 'agg') return d;
  const code = d.getByRole('textbox', { name: 'Mã phép so' });
  const label = d.getByRole('textbox', { name: 'Tên phép so' });
  const left = d.getByRole('combobox', { name: 'Cột HDCT' });
  const right = d.getByRole('combobox', { name: 'Cột BC' });
  const more = d.getByRole('button', { name: '+ cột' });
  // Comparison 1: Thành tiền (summed by Gom nhóm) = Thực thu + Ghi nợ.
  await d.getByRole('button', { name: 'Thêm phép so', exact: true }).click();
  await code.nth(0).fill('tong_don');
  await label.nth(0).fill('Tổng đơn');
  await pick(page, left.nth(0), 'Thành tiền');
  await pick(page, right.nth(0), 'Thực thu');
  await more.nth(1).click();
  await pick(page, right.nth(1), 'Ghi nợ');
  if (upTo === 'cmp1') return d;
  // Comparison 2: Tổng tiền hàng − Giảm giá hóa đơn + Thu khác = Thực thu + Ghi nợ.
  await d.getByRole('button', { name: 'Thêm phép so', exact: true }).click();
  await code.nth(1).fill('sau_giam_gia');
  await label.nth(1).fill('Sau giảm giá');
  await pick(page, left.nth(1), 'Tổng tiền hàng');
  await more.nth(2).click();
  await pick(page, left.nth(2), 'Giảm giá hóa đơn');
  await pick(page, d.getByRole('combobox', { name: 'Dấu' }).nth(4), '−');
  await more.nth(2).click();
  await pick(page, left.nth(3), 'Thu khác');
  await pick(page, right.nth(2), 'Thực thu');
  await more.nth(3).click();
  await pick(page, right.nth(3), 'Ghi nợ');
  if (upTo === 'cmp2') return d;
  await chooseFile(
    page,
    d.getByRole('button', { name: 'Tệp mẫu HDCT…' }),
    HDCT_FILE,
  );
  await chooseFile(
    page,
    d.getByRole('button', { name: 'Tệp mẫu BC…' }),
    BC_FILE,
  );
  await d.getByRole('button', { name: 'Xem bảng đối soát' }).click();
  await d.getByTestId('result-row').first().waitFor();
  if (upTo === 'tried') return d;
  await d.getByRole('contentinfo').getByRole('button', { name: 'Lưu' }).click();
  await d.waitFor({ state: 'hidden' });
}

export async function stage6(page) {
  await stage5(page);
  await configGroup(page);
  await addReconcileStep(page);
}

export async function stage7(page) {
  await stage6(page);
  await connectRight(page);
  await configReconcile(page);
}

// ---- Stage 7: check the reconcile table with a criteria set ---------------

/** Adds the Kiểm tra step and connects it; the app opens "Bộ tiêu chí kiểm tra" by itself. */
export async function addCheckStep(page) {
  await add(page, 'Kiểm tra', 0, AT.kiemTra);
  await connect(page, step(page, 'Đối soát'), 'Kiểm tra · Bảng đối soát');
  return dialog(page, 'Kiểm tra');
}

const MESSAGE =
  'Chênh lệch cần kiểm tra: Tổng tiền hàng − Giảm giá hóa đơn + Thu khác của đơn khác Thực thu + Ghi nợ';

/** upTo: 'open' | 'crit-form' | 'crit' | 'rule-form' | 'rule' | 'preview' | 'save'. */
export async function configCriteria(page, upTo = 'save') {
  const d = await addCheckStep(page);
  await d.waitFor();
  await d.getByLabel('Tên bộ tiêu chí').fill('Đơn lệch giữa HDCT và BC');
  if (upTo === 'open') return d;
  await d.getByRole('button', { name: 'Thêm tiêu chí' }).click();
  const c = dialog(page, 'Thêm tiêu chí');
  await c.getByLabel('Tên tiêu chí 1').fill('Sau giảm giá bị lệch');
  await pick(
    page,
    c.getByRole('combobox', { name: /^Cột của/ }),
    'Sau giảm giá · kết quả · chọn trong danh sách',
  );
  await pick(page, c.getByRole('combobox', { name: /^Phép/ }), 'là một trong');
  await c.getByRole('checkbox', { name: 'Lệch', exact: true }).check();
  if (upTo === 'crit-form') return c;
  await c.getByRole('button', { name: 'Thêm', exact: true }).click();
  await c.waitFor({ state: 'hidden' });
  if (upTo === 'crit') return d;
  await d.getByRole('button', { name: 'Thêm quy tắc' }).click();
  const r = dialog(page, 'Thêm quy tắc');
  await r.getByLabel('Tên quy tắc 1').fill('Đơn lệch giữa HDCT và BC');
  await pick(
    page,
    r.getByRole('combobox', { name: /^Mức độ của/ }),
    'Cảnh báo',
  );
  await r.getByRole('textbox', { name: /^Câu báo 1 của/ }).fill(MESSAGE);
  if (upTo === 'rule-form') return r;
  await r.getByRole('button', { name: 'Thêm', exact: true }).click();
  await r.waitFor({ state: 'hidden' });
  if (upTo === 'rule') return d;
  await chooseFile(
    page,
    d.getByRole('button', { name: 'Tệp mẫu HDCT…' }),
    HDCT_FILE,
  );
  await chooseFile(
    page,
    d.getByRole('button', { name: 'Tệp mẫu BC…' }),
    BC_FILE,
  );
  await d.getByRole('button', { name: 'Xem kết quả' }).click();
  await page.waitForTimeout(600);
  if (upTo === 'preview') return d;
  await d.getByRole('contentinfo').getByRole('button', { name: 'Lưu' }).click();
  await d.waitFor({ state: 'hidden' });
}

// ---- Shot list ---------------------------------------------------------------

const catalogue = (page) =>
  page.getByLabel('Danh mục bước', { exact: true }).first();
const footerSave = (d) =>
  d.getByRole('contentinfo').getByRole('button', { name: 'Lưu' });

export default [
  // Chặng 2: tạo quy trình
  {
    file: 'vi-du/2-1-quy-trinh-moi.webp',
    steps: async (page) => {
      await page
        .getByText('Đối soát theo đơn (HDCT ↔ BC)', { exact: true })
        .first()
        .waitFor();
      return [page.getByRole('button', { name: 'Quy trình mới', exact: true })];
    },
  },
  {
    file: 'vi-du/2-2-dat-ten.webp',
    steps: async (page) => {
      await page
        .getByRole('button', { name: 'Quy trình mới', exact: true })
        .click();
      await page.getByLabel('Tên quy trình mới').fill(NAME);
      return [
        page.getByLabel('Tên quy trình mới'),
        page.getByRole('button', { name: 'Tạo và mở sơ đồ' }),
      ];
    },
  },
  {
    file: 'vi-du/2-3-trinh-sua.webp',
    steps: async (page) => {
      await newWorkflow(page);
      return [catalogue(page), canvas(page), inspector(page)];
    },
  },
  // Chặng 3: tệp Hóa đơn chi tiết
  {
    file: 'vi-du/3-1-them-tep-excel.webp',
    steps: async (page) => {
      await newWorkflow(page);
      await moveTo(page, step(page, 'Bấm chạy'), ...AT.start);
      await add(page, 'Tệp Excel', 0, AT.hdct);
      return [
        page.getByRole('button', { name: 'Thêm bước Tệp Excel' }),
        step(page, 'Tệp Excel'),
      ];
    },
  },
  {
    file: 'vi-du/3-2-noi-day.webp',
    steps: async (page) => {
      await newWorkflow(page);
      await moveTo(page, step(page, 'Bấm chạy'), ...AT.start);
      await add(page, 'Tệp Excel', 0, AT.hdct);
      await step(page, 'Bấm chạy').click();
      const combo = inspector(page)
        .getByRole('combobox', { name: /^Nối .* tới$/ })
        .first();
      await pick(page, combo, 'Tệp Excel · Tín hiệu');
      return [
        step(page, 'Bấm chạy'),
        combo,
        inspector(page)
          .getByRole('button', { name: 'Nối', exact: true })
          .first(),
      ];
    },
  },
  {
    file: 'vi-du/3-3-mo-khai-bao-cot.webp',
    steps: async (page) => {
      await newWorkflow(page);
      await addHdctStep(page);
      await step(page, 'Tệp Excel').click();
      return [
        step(page, 'Tệp Excel'),
        inspector(page).getByRole('button', { name: 'Khai báo cột…' }),
      ];
    },
  },
  {
    file: 'vi-du/3-4-ten-va-chon-tep.webp',
    steps: async (page) => {
      await newWorkflow(page);
      await addHdctStep(page);
      const d = await declareHdct(page, 'name');
      return [
        d.getByLabel('Tên tệp'),
        d.getByLabel('Mã ngắn'),
        d.getByRole('button', { name: 'Chọn tệp Excel…' }),
      ];
    },
  },
  {
    file: 'vi-du/3-5-danh-sach-cot.webp',
    steps: async (page) => {
      await newWorkflow(page);
      await addHdctStep(page);
      const d = await declareHdct(page, 'file');
      return [d.getByRole('table')];
    },
  },
  {
    file: 'vi-du/3-6-chon-cot.webp',
    steps: async (page) => {
      await newWorkflow(page);
      await addHdctStep(page);
      const d = await declareHdct(page, 'cols');
      const row = d.getByRole('row', { name: /^Dùng cột Mã hóa đơn/ });
      return [
        row.getByRole('checkbox', { name: 'Dùng cột Mã hóa đơn', exact: true }),
        row.getByRole('checkbox', { name: 'Bắt buộc' }),
        footerSave(d),
      ];
    },
  },
  {
    file: 'vi-du/3-7-da-khai-bao.webp',
    steps: async (page) => {
      await newWorkflow(page);
      await addHdctStep(page);
      await declareHdct(page);
      await step(page, 'Tệp Excel').click();
      return [step(page, 'Tệp Excel')];
    },
  },
  // Chặng 4: tệp Báo cáo cuối ngày
  {
    file: 'vi-du/4-1-them-tep-thu-hai.webp',
    steps: async (page) => {
      await stage4(page);
      return [step(page, 'Tệp Excel', 1)];
    },
  },
  {
    file: 'vi-du/4-2-cach-doc.webp',
    steps: async (page) => {
      await stage4(page);
      const d = await declareBc(page, 'mode');
      return [
        d.getByLabel('Tên tệp'),
        d.getByLabel('Mã ngắn'),
        d.getByRole('radio', { name: /^Báo cáo cuối ngày KiotViet/ }),
      ];
    },
  },
  {
    file: 'vi-du/4-3-chon-tep.webp',
    steps: async (page) => {
      await stage4(page);
      const d = await declareBc(page, 'file');
      return [d.getByRole('button', { name: 'Chọn tệp khác…' })];
    },
  },
  {
    file: 'vi-du/4-4-loc-dong.webp',
    steps: async (page) => {
      await stage4(page);
      await declareBc(page, 'filter');
      return [
        page.getByRole('switch', { name: 'Chỉ giữ một loại dòng' }),
        page.getByRole('combobox', { name: 'Cột lọc dòng' }),
        page.getByRole('textbox', { name: 'Tiền tố cần giữ' }),
        page.getByRole('button', { name: 'Thử trên tệp mẫu' }),
      ];
    },
  },
  // Chặng 5: gom nhóm
  {
    file: 'vi-du/5-1-them-gom-nhom.webp',
    steps: async (page) => {
      await stage5(page);
      await step(page, 'Gom nhóm').click();
      return [
        step(page, 'Gom nhóm'),
        inspector(page).getByRole('button', { name: 'Chọn cách gom…' }),
      ];
    },
  },
  {
    file: 'vi-du/5-2-cach-lay-cot.webp',
    steps: async (page) => {
      await stage5(page);
      const d = await configGroup(page, 'set');
      return [
        d.getByRole('combobox', { name: 'Cách lấy cột Mã hóa đơn' }),
        d.getByRole('combobox', { name: 'Cách lấy cột Thành tiền' }),
        d.getByRole('combobox', { name: 'Cách lấy cột Tổng tiền hàng' }),
        footerSave(d),
      ];
    },
  },
  // Chặng 6: đối soát
  {
    file: 'vi-du/6-1-them-doi-soat.webp',
    steps: async (page) => {
      await stage6(page);
      return [step(page, 'Đối soát')];
    },
  },
  {
    file: 'vi-du/6-2-noi-ben-phai.webp',
    steps: async (page) => {
      await stage6(page);
      await connectRight(page);
      const d = await configReconcile(page, 'name');
      return [d.getByLabel('Tên cấu hình')];
    },
  },
  {
    file: 'vi-du/6-3-cot-khoa.webp',
    steps: async (page) => {
      await stage6(page);
      await connectRight(page);
      const d = await configReconcile(page, 'agg');
      return show(
        d.getByRole('combobox', { name: 'Cột khóa HDCT' }),
        d.getByRole('combobox', { name: 'Cột khóa BC' }),
      );
    },
  },
  {
    file: 'vi-du/6-3b-cong-dong.webp',
    steps: async (page) => {
      await stage6(page);
      await connectRight(page);
      const d = await configReconcile(page, 'agg');
      const group = d.getByRole('group', { name: 'Báo cáo cuối ngày (BC)' });
      await group
        .getByRole('radio', { name: /^Cộng các dòng cùng mã/ })
        .scrollIntoViewIfNeeded();
      return [
        d.getByText('Hóa đơn chi tiết (HDCT)', { exact: true }).first(),
        group.getByRole('radio', { name: /^Cộng các dòng cùng mã/ }),
      ];
    },
  },
  {
    file: 'vi-du/6-4-phep-so-1.webp',
    steps: async (page) => {
      await stage6(page);
      await connectRight(page);
      const d = await configReconcile(page, 'cmp1');
      return show(
        d.getByRole('textbox', { name: 'Mã phép so' }).first(),
        d.getByRole('combobox', { name: 'Cột HDCT' }).first(),
        d.getByRole('combobox', { name: 'Cột BC' }).nth(1),
      );
    },
  },
  {
    file: 'vi-du/6-5-phep-so-2.webp',
    steps: async (page) => {
      await stage6(page);
      await connectRight(page);
      const d = await configReconcile(page, 'cmp2');
      return show(
        d.getByRole('textbox', { name: 'Mã phép so' }).nth(1),
        d.getByRole('combobox', { name: 'Dấu' }).nth(4),
      );
    },
  },
  {
    file: 'vi-du/6-6-xem-bang-doi-soat.webp',
    steps: async (page) => {
      await stage6(page);
      await connectRight(page);
      const d = await configReconcile(page, 'tried');
      return show(
        d.getByRole('button', { name: 'Xem bảng đối soát' }),
        d.getByTestId('mismatch-count').first(),
        footerSave(d),
      );
    },
  },
  // Chặng 7: kiểm tra theo bộ tiêu chí
  {
    file: 'vi-du/7-1-mo-bo-tieu-chi.webp',
    steps: async (page) => {
      await stage7(page);
      const d = await configCriteria(page, 'open');
      return [
        d.getByLabel('Tên bộ tiêu chí'),
        d.getByRole('button', { name: 'Thêm tiêu chí' }),
      ];
    },
  },
  {
    file: 'vi-du/7-2-tieu-chi.webp',
    steps: async (page) => {
      await stage7(page);
      const c = await configCriteria(page, 'crit-form');
      return [
        c.getByLabel('Tên tiêu chí 1'),
        c.getByRole('combobox', { name: /^Cột của/ }),
        c.getByRole('combobox', { name: /^Phép/ }),
        c.getByRole('button', { name: 'Thêm', exact: true }),
      ];
    },
  },
  {
    file: 'vi-du/7-3-quy-tac.webp',
    steps: async (page) => {
      await stage7(page);
      const r = await configCriteria(page, 'rule-form');
      return [
        r.getByLabel('Tên quy tắc 1'),
        r.getByRole('combobox', { name: /^Mức độ của/ }),
        r.getByRole('textbox', { name: /^Câu báo 1 của/ }),
        r.getByRole('button', { name: 'Thêm', exact: true }),
      ];
    },
  },
  {
    file: 'vi-du/7-4-xem-ket-qua.webp',
    steps: async (page) => {
      await stage7(page);
      const d = await configCriteria(page, 'preview');
      return show(
        d.getByRole('button', { name: 'Xem kết quả' }),
        footerSave(d),
      );
    },
  },
  // Chặng 8: lưu và chạy
  {
    file: 'vi-du/8-1-so-do-hop-le.webp',
    steps: async (page) => {
      await stage7(page);
      await configCriteria(page);
      await fit(page);
      return [
        page.getByText('Hợp lệ', { exact: true }).first(),
        page.getByRole('button', { name: 'Lưu', exact: true }),
      ];
    },
  },
  {
    file: 'vi-du/8-2-da-luu-v1.webp',
    steps: async (page) => {
      await stage7(page);
      await configCriteria(page);
      await page.getByRole('button', { name: 'Lưu', exact: true }).click();
      const run = page.getByRole('button', { name: /^Chạy v1…$/ });
      await run.waitFor();
      return [run];
    },
  },
  {
    file: 'vi-du/8-3-hop-chay.webp',
    steps: async (page) => {
      await stage7(page);
      await configCriteria(page);
      await page.getByRole('button', { name: 'Lưu', exact: true }).click();
      await page.getByRole('button', { name: /^Chạy v1…$/ }).click();
      const d = page.getByRole('dialog').last();
      await d.getByLabel('Ngày bán').fill('2026-12-12');
      const picks = d.getByRole('button', { name: 'Chọn tệp…' });
      await chooseFile(page, picks.first(), HDCT_FILE);
      await chooseFile(page, picks.nth(1), BC_FILE);
      return [
        d.getByLabel('Ngày bán'),
        d.getByText(HDCT_FILE),
        d.getByText(BC_FILE),
        d.getByRole('button', { name: 'Chạy', exact: true }),
      ];
    },
  },
];
