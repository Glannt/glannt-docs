// pnpm shots <slug> [--url http://localhost:1450] [--only <chuỗi trong tên tệp>]
// Takes the guide screenshots of a project from its running browser preview,
// as listed in apps/<slug>/shots.config.mjs, into apps/<slug>/src/assets/shots/.
// Uses the installed Chrome (no browser download).
import { mkdir, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';

const root = resolve(fileURLToPath(import.meta.url), '../..');

/**
 * Draws a red frame and a numbered badge over each target, so a step's
 * screenshot shows where to click. Targets are Playwright locators.
 */
export async function mark(page, targets) {
  const boxes = [];
  for (const target of targets) {
    const box = await target.boundingBox({ timeout: 5000 });
    if (!box) throw new Error(`Marked element is not visible: ${target}`);
    boxes.push(box);
  }
  await page.evaluate((list) => {
    list.forEach((b, i) => {
      const frame = document.createElement('div');
      frame.className = 'glannt-shot-mark';
      Object.assign(frame.style, {
        position: 'fixed',
        left: `${b.x - 4}px`,
        top: `${b.y - 4}px`,
        width: `${b.width + 8}px`,
        height: `${b.height + 8}px`,
        border: '2.5px solid #ef4444',
        borderRadius: '8px',
        zIndex: '2147483646',
        pointerEvents: 'none',
      });
      const badge = document.createElement('div');
      badge.textContent = String(i + 1);
      Object.assign(badge.style, {
        position: 'absolute',
        left: '-12px',
        top: '-12px',
        width: '22px',
        height: '22px',
        borderRadius: '9999px',
        background: '#ef4444',
        color: '#fff',
        font: '700 13px/22px Inter, system-ui, sans-serif',
        textAlign: 'center',
      });
      frame.append(badge);
      document.body.append(frame);
    });
  }, boxes);
}

function checkConfig(config) {
  const files = config.shots.map((s) => s.file);
  const dup = files.find((f, i) => files.indexOf(f) !== i);
  if (dup) throw new Error(`Two shots write ${dup}`);
  for (const f of files) {
    if (!/^[a-z0-9-]+\/[a-z0-9-]+\.webp$/.test(f)) {
      throw new Error(
        `Shot file "${f}" must look like <trang>/<so-buoc-mo-ta>.webp`,
      );
    }
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { url: { type: 'string' }, only: { type: 'string' } },
  });
  const [slug] = positionals;
  if (!slug) throw new Error('Usage: pnpm shots <slug> [--url …] [--only …]');

  const app = join(root, 'apps', slug);
  const { default: config } = await import(
    pathToFileURL(join(app, 'shots.config.mjs')).href
  );
  // Shot lists: one module per page group in apps/<slug>/shots/; _*.mjs are helpers.
  config.shots = [];
  const lists = (await readdir(join(app, 'shots')))
    .filter((f) => f.endsWith('.mjs') && !f.startsWith('_'))
    .sort();
  for (const f of lists) {
    const { default: list } = await import(
      pathToFileURL(join(app, 'shots', f)).href
    );
    config.shots.push(...list);
  }
  checkConfig(config);
  const baseUrl = values.url ?? config.baseUrl;
  const shots = config.shots.filter(
    (s) => !values.only || s.file.includes(values.only),
  );

  // sharp is already a dependency of every docs app (Astro images).
  const sharp = createRequire(join(app, 'package.json'))('sharp');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const shot of shots) {
      // A fresh context per shot: the preview keeps its mock data in memory.
      const context = await browser.newContext({
        viewport: config.viewport,
        deviceScaleFactor: 2,
        locale: 'vi-VN',
        colorScheme: 'light',
      });
      const page = await context.newPage();
      await page.goto(baseUrl);
      if (config.hideCss) await page.addStyleTag({ content: config.hideCss });
      const targets = (await shot.steps(page)) ?? [];
      await page.evaluate(() => document.fonts.ready);
      if (config.beforeShot) await config.beforeShot(page);
      await mark(page, targets);
      const path = join(app, 'src', 'assets', 'shots', shot.file);
      await mkdir(dirname(path), { recursive: true });
      const clip = shot.clip ? await shot.clip(page) : undefined;
      const png = await (clip ?? page).screenshot({ animations: 'disabled' });
      await sharp(png).webp({ lossless: true }).toFile(path);
      console.log(`✓ ${shot.file}`);
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await main();
}
