document.documentElement.classList.add('ready'); // tells the CSS fallback the script is running
// Header floats once the 40px sentinel at the page top leaves the viewport.
const header = document.querySelector('header.site-header');
const sentinel = document.querySelector('#top-sentinel');
if (header && sentinel)
  new IntersectionObserver(([e]) =>
    header.classList.toggle('is-floating', !e.isIntersecting),
  ).observe(sentinel);

// Reveal once, then stop watching.
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in-view');
      io.unobserve(e.target);
    }),
  { threshold: 0.2 },
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Pointer-following light: --x / --y in px relative to the element.
document.querySelectorAll<HTMLElement>('.spotlight').forEach((el) =>
  el.addEventListener('pointermove', (ev) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--x', `${ev.clientX - r.left}px`);
    el.style.setProperty('--y', `${ev.clientY - r.top}px`);
  }),
);

// Close every dropdown <details> and the mobile sheet; name="nav" already keeps one open at a time.
const toggle = document.querySelector<HTMLInputElement>('#nav-toggle')!;
const closeMenus = () => {
  document
    .querySelectorAll('header details[open]')
    .forEach((d) => d.removeAttribute('open'));
  toggle.checked = false;
};
// Esc: return focus to the control that opened the menu, then close.
addEventListener('keydown', (ev) => {
  if (ev.key !== 'Escape') return;
  const open = document.querySelector<HTMLElement>(
    'header details[open] > summary',
  );
  (open ?? (toggle.checked ? toggle : null))?.focus();
  closeMenus();
});
// Picking a menu link, or clicking outside the header, closes the menus.
document
  .querySelectorAll('.menu a')
  .forEach((a) => a.addEventListener('click', closeMenus));
addEventListener('click', (ev) => {
  if (!(ev.target as Element).closest('header')) closeMenus();
});
