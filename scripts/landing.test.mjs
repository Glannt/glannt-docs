import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const dist = resolve(fileURLToPath(import.meta.url), '../../apps/home/dist');
const skip = existsSync(join(dist, 'index.html'))
  ? false
  : 'run pnpm --filter ./apps/home build first';

function newest(dir) {
  return readdirSync(dir, { withFileTypes: true }).reduce((m, e) => {
    const p = join(dir, e.name);
    return Math.max(m, e.isDirectory() ? newest(p) : statSync(p).mtimeMs);
  }, 0);
}

export async function landing() {
  const app = resolve(dist, '..');
  const theme = resolve(app, '../../packages/theme');
  const srcs = [join(app, 'src')];
  for (const d of ['assets', 'styles', 'components', 'lib', 'public'])
    if (existsSync(join(theme, d))) srcs.push(join(theme, d));
  if (
    statSync(join(dist, 'index.html')).mtimeMs < Math.max(...srcs.map(newest))
  )
    assert.fail('stale dist: rebuild with pnpm --filter ./apps/home build');
  return read();
}

async function read() {
  const html = await readFile(join(dist, 'index.html'), 'utf8');
  const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(
    (m) => m[1],
  );
  const linked = [...html.matchAll(/href="(\/_astro\/[^"]+\.css)"/g)].map((m) =>
    readFile(join(dirname(dist), 'dist', m[1]), 'utf8'),
  );
  const css = [...inline, ...(await Promise.all(linked))].join('\n');
  return { html, css };
}

const PSH_DOWNLOAD =
  'https://github.com/Glannt/PortableSoftwareHub/releases/latest/download/portable-software-hub.exe';

test('landing has PSH download link', { skip }, async () => {
  const { html } = await landing();
  assert.ok(html.includes(PSH_DOWNLOAD));
});

test('header has nav and CTA', { skip }, async () => {
  const { html } = await landing();
  for (const s of ['<header', 'Sản phẩm', 'Tài liệu', 'Tải Launcher'])
    assert.ok(html.includes(s), s);
});

test('reduced motion resets reveal', { skip }, async () => {
  const { css } = await landing();
  const i = css.indexOf('prefers-reduced-motion');
  assert.ok(i >= 0);
  const block = css.slice(i);
  assert.match(block, /\.reveal[^{}]*\{[^}]*opacity:\s*1/);
});

test('hidden state only with js', { skip }, async () => {
  const { css } = await landing();
  const flat = css.replace(/\s+/g, '');
  assert.ok(flat.includes('html.js.reveal:not(.in-view)'));
  // every rule that hides .reveal must be scoped to html.js
  for (const m of flat.matchAll(/([^{}]*\.reveal[^{}]*)\{[^}]*opacity:0/g))
    assert.ok(m[1].includes('html.js'), m[1]);
});

test('html.js is set before first paint', { skip }, async () => {
  const { html } = await landing();
  assert.match(html, /<head>[\s\S]*classList\.add\("?'?js[\s\S]*<\/head>/);
});

test('hero copy', { skip }, async () => {
  const { html } = await landing();
  assert.ok(html.includes('Phần mềm nhỏ, gọn cho máy Windows của bạn'));
  assert.ok(html.includes('v0.1 · Windows 64-bit'));
});

test('psh illustration labelled', { skip }, async () => {
  const { html } = await landing();
  assert.match(html, /aria-label="[^"]*PortableSoftwareHub[^"]*"/);
});

test(
  'hero animations are disabled under reduced motion',
  { skip },
  async () => {
    const { css } = await landing();
    assert.match(
      css.slice(css.lastIndexOf('prefers-reduced-motion')),
      /animation:\s*none/,
    );
  },
);

test('every product has a section', { skip }, async () => {
  const { html } = await landing();
  for (const id of ['launcher', 'so-cai', 'image-converter', 'newic'])
    assert.ok(html.includes(`id="${id}"`), id);
});

test('so-cai uses thumbnail image', { skip }, async () => {
  const { html } = await landing();
  assert.match(html, /<img[^>]*src="[^"]*so-cai[^"]*"[^>]*alt[ >=]/);
});

test('so-cai states limits', { skip }, async () => {
  const { html } = await landing();
  assert.ok(html.includes('không đối chiếu sao kê ngân hàng'));
  assert.ok(html.includes('lời nhắc'));
});

test('newic has no invented features', { skip }, async () => {
  const { html } = await landing();
  const m = html.match(/<section[^>]*id="newic"[\s\S]*?<\/section>/);
  assert.ok(m, 'newic section');
  const text = m[0]
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<h2[\s\S]*?<\/h2>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  assert.ok(text.includes('Đang phát triển'));
  assert.ok(
    !/(?<!\p{L})(tính năng|hỗ trợ|chuyển|tạo)(?!\p{L})/iu.test(text),
    text,
  );
});

test('new illustrations are labelled', { skip }, async () => {
  const { html } = await landing();
  for (const s of ['Sổ Cái', 'image-converter', 'newic'])
    assert.match(html, new RegExp(`role="img"[^>]*aria-label="[^"]*${s}`));
});

test('docs links use project slugs', { skip }, async () => {
  const { html } = await landing();
  assert.ok(html.includes('href="/acc-soft/huong-dan/"'));
  assert.ok(html.includes('href="/portable-software-hub/huong-dan/"'));
});

test('faq has no pricing question', { skip }, async () => {
  const { html } = await landing();
  assert.ok(!/miễn phí/iu.test(html));
});

test('faq uses details', { skip }, async () => {
  const { html } = await landing();
  const faq = html.slice(html.indexOf('id="faq"'));
  assert.ok((faq.match(/<details/g) ?? []).length >= 4);
});

test(
  'global reduced-motion rule has no ::details-content',
  { skip },
  async () => {
    const { css } = await landing();
    const rule = css.match(/\*,\s*\*?:{1,2}before,[^{]*\{/g) ?? [];
    assert.ok(rule.length > 0);
    for (const r of rule) assert.ok(!r.includes('::details-content'), r);
  },
);

test('in-menu download link is mobile-only', { skip }, async () => {
  const { html, css } = await landing();
  assert.match(html, /<a[^>]*class="[^"]*cta-mobile[^"]*"[^>]*>/);
  const flat = css.replace(/\s+/g, '');
  assert.match(flat, /\.menu-body>\.cta-mobile[^{]*\{display:none/);
});

test('desktop nav is centered between logo and CTA', { skip }, async () => {
  const { css } = await landing();
  const flat = css.replace(/\s+/g, '');
  assert.match(flat, /\.menu-body\{[^}]*justify-content:center/);
});

test('so-cai text columns sit in a full-width row', { skip }, async () => {
  const { html, css } = await landing();
  const m = html.match(/<section[^>]*id="so-cai"[\s\S]*?<\/section>/);
  assert.ok(m, 'so-cai section');
  assert.match(m[0], /class="detail-extra[^"]*"[\s\S]*Làm gì/);
  assert.match(
    css.replace(/\s+/g, ''),
    /\.detail-extra\{[^}]*grid-column:1\/-1/,
  );
});

test('detail-extra is a sibling of detail-body', { skip }, async () => {
  const { html } = await landing();
  const m = html.match(/<section[^>]*id="so-cai"[\s\S]*?<\/section>/);
  assert.ok(m, 'so-cai section');
  assert.match(
    m[0],
    /class="detail-body"[\s\S]*?<\/div><div class="detail-extra"/,
  );
  assert.match(m[0].replace(/\s+/g, ''), /<\/div><divclass="detail-extra"/);
});

test('PSH is the launcher, not a product', { skip }, async () => {
  const { html } = await landing();
  assert.ok(!html.includes('id="psh"'));
  assert.ok(!html.includes('href="#psh"'));
  assert.ok(html.includes('id="launcher"'));
  assert.ok(html.includes('Hướng dẫn chung'));
  const grid = html.match(/<div class="bento"[\s\S]*?<\/section>/);
  assert.ok(grid, 'bento');
  assert.ok(!/card-psh/.test(grid[0]));
  const cards = grid[0].match(/<a [^>]*class="[^"]*card [\s\S]*?<\/a>/g) ?? [];
  assert.equal(cards.length, 3);
  for (const c of cards)
    assert.ok(c.includes('Cài qua PortableSoftwareHub'), c);
});

test('launcher section follows hero and has CTAs', { skip }, async () => {
  const { html } = await landing();
  const m = html.match(/<section[^>]*id="launcher"[\s\S]*?<\/section>/);
  assert.ok(m, 'launcher section');
  assert.ok(m[0].includes(PSH_DOWNLOAD));
  assert.ok(m[0].includes('href="/portable-software-hub/huong-dan/"'));
  assert.ok(html.indexOf('class="hero"') < html.indexOf('id="launcher"'));
  assert.ok(html.indexOf('id="launcher"') < html.indexOf('class="products"'));
});

test('so-cai is shown as Sổ Cái in docs lists', { skip }, async () => {
  const { html } = await landing();
  assert.ok(!html.includes('>acc-soft<'));
});

test('header dropdowns are exclusive', { skip }, async () => {
  const { html } = await landing();
  const h = html.match(/<header[\s\S]*?<\/header>/)[0];
  assert.equal((h.match(/<details[^>]*name="nav"/g) ?? []).length, 2);
  const js = await readFile(resolve(dist, '../src/scripts/landing.ts'), 'utf8');
  assert.ok(js.includes('summary') && js.includes("closest('header')"));
});

test('logo mask id is inlined once', { skip }, async () => {
  const { html } = await landing();
  assert.equal((html.match(/id="glannt-logo-mask"/g) ?? []).length, 1);
});

test('no unsourced size figure', { skip }, async () => {
  const { html } = await landing();
  assert.ok(!html.replace(/data:[^"]*/g, '').includes('40%'));
});

test('reveal has a css-only fallback', { skip }, async () => {
  const { css } = await landing();
  const flat = css.replace(/\s+/g, '');
  assert.match(
    flat,
    /html\.js:not\(\.ready\)\.reveal:not\(\.in-view\)\{[^}]*reveal-fallback/,
  );
  const js = await readFile(resolve(dist, '../src/scripts/landing.ts'), 'utf8');
  assert.match(js, /classList\.add\('ready'\)/);
  assert.ok(flat.includes('@keyframesreveal-fallback'));
});

test('spotlight overlay stays under card content', { skip }, async () => {
  const { css } = await landing();
  assert.match(css.replace(/\s+/g, ''), /\.spotlight>\*\{[^}]*z-index:1/);
});

test('floating header keeps a side margin', { skip }, async () => {
  const { css } = await landing();
  assert.match(
    css.replace(/\s+/g, ''),
    /\.is-floating\.bar\{[^}]*width:calc\(100%-1\.5rem\)/,
  );
});

test('dock tile labels do not break mid-word', { skip }, async () => {
  const { css } = await landing();
  const m = css.match(/\.dock-tile\s*\{[^}]*\}/);
  assert.ok(m && !/overflow-wrap:\s*anywhere/.test(m[0]));
});
