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

// Esc closes every open menu (dropdown <details> and the mobile sheet checkbox).
addEventListener('keydown', (ev) => {
  if (ev.key !== 'Escape') return;
  document
    .querySelectorAll('header details[open]')
    .forEach((d) => d.removeAttribute('open'));
  document.querySelector<HTMLInputElement>('#nav-toggle')!.checked = false;
});

// Tapping any menu link closes the mobile sheet.
document.querySelectorAll('.menu a').forEach((a) =>
  a.addEventListener('click', () => {
    document.querySelector<HTMLInputElement>('#nav-toggle')!.checked = false;
  }),
);
