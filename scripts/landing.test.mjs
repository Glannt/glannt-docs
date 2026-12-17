import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const dist = resolve(fileURLToPath(import.meta.url), '../../apps/home/dist');
const skip = existsSync(join(dist, 'index.html'))
  ? false
  : 'run pnpm --filter ./apps/home build first';

export async function landing() {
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
  for (const s of ['<header', 'Sản phẩm', 'Tài liệu', 'Tải PSH'])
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
