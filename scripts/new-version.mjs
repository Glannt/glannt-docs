// pnpm new-version <slug> <phiên bản mới>
// Freezes the current docs of a project as its current version, then makes
// <phiên bản mới> the newest one:
//   src/content/docs/<section>/  → src/content/docs/v<cũ>/<section>/  (hidden from search, with a banner)
//   src/assets/shots/            → src/assets/v<cũ>/shots/           (so old pages keep old screenshots)
import { cp, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = /^[0-9]+(\.[0-9]+)*$/;

async function exists(path) {
  return stat(path).then(
    () => true,
    () => false,
  );
}

async function* pages(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* pages(path);
    else if (/\.mdx?$/.test(entry.name)) yield path;
  }
}

// Same rule as versionSlug() in packages/theme/lib/projects.ts.
export function versionSlug(version) {
  return `v${version.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;
}

/** Adds frontmatter keys right after the opening "---" and points images at the frozen copy. */
export function freezePage(text, { banner, vslug }) {
  if (!text.startsWith('---')) throw new Error('Page has no frontmatter');
  const head = `---\npagefind: false\nbanner:\n  content: ${JSON.stringify(banner)}\n`;
  return (head + text.slice(text.indexOf('\n') + 1)).replaceAll(
    '~/assets/shots/',
    `~/assets/${vslug}/shots/`,
  );
}

export async function newVersion({ root, slug, version }) {
  if (!VERSION.test(version ?? ''))
    throw new Error(`Invalid version "${version}": use 1.2 style`);
  const projectsPath = join(root, 'projects.json');
  const projects = JSON.parse(await readFile(projectsPath, 'utf8'));
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`"${slug}" is not in projects.json`);
  if (project.versions.includes(version))
    throw new Error(`Version ${version} already exists`);

  const current = project.versions[0];
  const vslug = versionSlug(current);
  const app = join(root, 'apps', slug);
  const docs = join(app, 'src', 'content', 'docs');
  if (await exists(join(docs, vslug)))
    throw new Error(`${vslug}/ already exists in ${docs}`);

  const banner =
    `Đây là tài liệu phiên bản ${current}. ` +
    `<a href="/${slug}/">Xem tài liệu phiên bản mới nhất</a>.`;
  for (const section of project.sections.filter((s) => s.ready)) {
    const from = join(docs, section.slug);
    if (!(await exists(from))) continue;
    const to = join(docs, vslug, section.slug);
    await cp(from, to, { recursive: true });
    for await (const page of pages(to)) {
      await writeFile(
        page,
        freezePage(await readFile(page, 'utf8'), { banner, vslug }),
      );
    }
  }
  const shots = join(app, 'src', 'assets', 'shots');
  if (await exists(shots)) {
    await cp(shots, join(app, 'src', 'assets', vslug, 'shots'), {
      recursive: true,
    });
  }

  project.versions.unshift(version);
  await writeFile(projectsPath, `${JSON.stringify(projects, null, 2)}\n`);
  return { archived: current, vslug };
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [slug, version] = process.argv.slice(2);
  const root = resolve(fileURLToPath(import.meta.url), '../..');
  const { archived, vslug } = await newVersion({ root, slug, version });
  console.log(
    `Froze ${slug} v${archived} under /${slug}/${vslug}/; v${version} is now the newest.`,
  );
}
