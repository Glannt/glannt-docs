// Screenshots for the acc-soft user guide, taken by `pnpm shots acc-soft`
// from the browser preview of a committed acc-soft (plan.md §6.4).
// Shot lists live in ./shots/*.mjs (one file per page or page group, files
// starting with _ are helpers). Each shot: file under src/assets/shots/,
// steps(page) drives the UI and returns the locators to mark with a numbered
// red frame (1, 2, …). Only on-screen labels are used, not code.

export default {
  baseUrl: 'http://localhost:1450',
  viewport: { width: 1280, height: 800 },
  // The preview's own notes ("mock data", local DB path) are not part of the real app.
  hideCss:
    '.preview-note, .sidebar-foot .runtime { display: none !important; }',
  // Runs before every shot (after steps): hide text only the preview shows, and
  // blur invoice codes that may come from a real sample file (public repo).
  beforeShot: (page) =>
    page.evaluate(() => {
      const previewOnly =
        /^\s*(Bản xem trước trong trình duyệt|Trình duyệt không đọc được)/;
      const realCodes = /HD300293|HD300294|CHHD000123|HD300381/;
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
      );
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const el = n.parentElement;
        if (!el) continue;
        if (previewOnly.test(n.textContent)) el.style.display = 'none';
        else if (realCodes.test(n.textContent))
          el.closest('p, li, td, div, span').style.filter = 'blur(6px)';
      }
      for (const input of document.querySelectorAll('input, textarea')) {
        if (realCodes.test(input.value) || realCodes.test(input.placeholder))
          input.style.filter = 'blur(6px)';
      }
    }),
};
