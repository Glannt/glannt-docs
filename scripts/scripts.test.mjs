import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, writeFile, cp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { assemble } from './assemble.mjs';
import { createProject } from './new-project.mjs';
import { newVersion, versionSlug } from './new-version.mjs';

const repo = resolve(fileURLToPath(import.meta.url), '../..');

async function fixture(projects) {
  const root = await mkdtemp(join(tmpdir(), 'glannt-docs-'));
  await writeFile(join(root, 'projects.json'), JSON.stringify(projects));
  await mkdir(join(root, 'apps'));
  return root;
}

async function app(root, name, files) {
  for (const [path, text] of Object.entries(files)) {
    const full = join(root, 'apps', name, 'dist', path);
    await mkdir(resolve(full, '..'), { recursive: true });
    await writeFile(full, text);
  }
}

test('assemble puts home at / and each project under its slug', async () => {
  const root = await fixture([{ slug: 'a', port: 4322 }]);
  await app(root, 'home', { 'index.html': 'home' });
  await app(root, 'a', { 'index.html': 'a', 'x/index.html': 'ax' });
  const out = await assemble(root);
  assert.equal(await readFile(join(out, 'index.html'), 'utf8'), 'home');
  assert.equal(await readFile(join(out, 'a', 'x', 'index.html'), 'utf8'), 'ax');
});

test('assemble refuses a home path that a project owns', async () => {
  const root = await fixture([{ slug: 'a', port: 4322 }]);
  await app(root, 'home', { 'index.html': 'home', 'a/index.html': 'clash' });
  await app(root, 'a', { 'index.html': 'a' });
  await assert.rejects(assemble(root), /owned by projects: a/);
});

test('assemble refuses an app missing from projects.json, and the reverse', async () => {
  const extra = await fixture([]);
  await app(extra, 'home', { 'index.html': 'home' });
  await app(extra, 'b', { 'index.html': 'b' });
  await assert.rejects(assemble(extra), /not in projects.json: b/);

  const missing = await fixture([{ slug: 'c', port: 4322 }]);
  await app(missing, 'home', { 'index.html': 'home' });
  await assert.rejects(assemble(missing), /without apps\/: c/);
});

test('assemble refuses an app that was not built', async () => {
  const root = await fixture([{ slug: 'a', port: 4322 }]);
  await app(root, 'home', { 'index.html': 'home' });
  await mkdir(join(root, 'apps', 'a'));
  await assert.rejects(assemble(root), /apps\/a\/dist is missing/);
});

test('new-project copies the template, fills tokens and registers the next port', async () => {
  const root = await fixture([{ slug: 'a', port: 4322 }]);
  await cp(join(repo, 'templates'), join(root, 'templates'), {
    recursive: true,
  });
  const { port } = await createProject({
    root,
    slug: 'demo',
    title: 'Demo',
    description: 'Thử',
  });
  assert.equal(port, 4323);
  const config = await readFile(
    join(root, 'apps', 'demo', 'astro.config.mjs'),
    'utf8',
  );
  assert.match(config, /slug: 'demo'/);
  const pkg = JSON.parse(
    await readFile(join(root, 'apps', 'demo', 'package.json'), 'utf8'),
  );
  assert.equal(pkg.name, 'demo');
  const projects = JSON.parse(
    await readFile(join(root, 'projects.json'), 'utf8'),
  );
  assert.deepEqual(
    projects.map((p) => p.slug),
    ['a', 'demo'],
  );
});

test('new-project refuses bad, reserved and duplicate slugs', async () => {
  const root = await fixture([{ slug: 'a', port: 4322 }]);
  await cp(join(repo, 'templates'), join(root, 'templates'), {
    recursive: true,
  });
  await assert.rejects(
    createProject({ root, slug: 'Bad Slug', title: 'x' }),
    /Invalid slug/,
  );
  await assert.rejects(
    createProject({ root, slug: 'home', title: 'x' }),
    /Invalid slug/,
  );
  await assert.rejects(
    createProject({ root, slug: 'a', title: 'x' }),
    /already exists/,
  );
});

test('new-version freezes current pages and shots, then adds the new version first', async () => {
  const root = await fixture([
    {
      slug: 'a',
      port: 4322,
      versions: ['0.1'],
      sections: [
        { slug: 'huong-dan', ready: true },
        { slug: 'ky-thuat', ready: false },
      ],
    },
  ]);
  const docs = join(root, 'apps', 'a', 'src', 'content', 'docs');
  await mkdir(join(docs, 'huong-dan', 'nhom'), { recursive: true });
  await writeFile(
    join(docs, 'huong-dan', 'nhom', 'trang.mdx'),
    "---\ntitle: Trang\n---\n\nimport x from '~/assets/shots/t/1.png';\n",
  );
  await mkdir(join(root, 'apps', 'a', 'src', 'assets', 'shots', 't'), {
    recursive: true,
  });
  await writeFile(
    join(root, 'apps', 'a', 'src', 'assets', 'shots', 't', '1.png'),
    'png',
  );

  const { vslug } = await newVersion({ root, slug: 'a', version: '0.2' });
  assert.equal(vslug, 'v0-1');

  const frozen = await readFile(
    join(docs, 'v0-1', 'huong-dan', 'nhom', 'trang.mdx'),
    'utf8',
  );
  assert.match(
    frozen,
    /^---\npagefind: false\nbanner:\n {2}content: ".*phiên bản 0\.1/,
  );
  assert.match(frozen, /title: Trang/);
  assert.match(frozen, /'~\/assets\/v0-1\/shots\/t\/1\.png'/);
  // The newest pages are untouched.
  assert.match(
    await readFile(join(docs, 'huong-dan', 'nhom', 'trang.mdx'), 'utf8'),
    /^---\ntitle: Trang/,
  );
  assert.equal(
    await readFile(
      join(root, 'apps', 'a', 'src', 'assets', 'v0-1', 'shots', 't', '1.png'),
      'utf8',
    ),
    'png',
  );
  const [project] = JSON.parse(
    await readFile(join(root, 'projects.json'), 'utf8'),
  );
  assert.deepEqual(project.versions, ['0.2', '0.1']);

  await assert.rejects(
    newVersion({ root, slug: 'a', version: '0.2' }),
    /already exists/,
  );
  await assert.rejects(
    newVersion({ root, slug: 'a', version: 'v3' }),
    /Invalid version/,
  );
  await assert.rejects(
    newVersion({ root, slug: 'b', version: '0.3' }),
    /not in projects.json/,
  );
});

test('versionSlug matches the theme rule', () => {
  assert.equal(versionSlug('0.1'), 'v0-1');
  assert.equal(versionSlug('2.10.3'), 'v2-10-3');
});
