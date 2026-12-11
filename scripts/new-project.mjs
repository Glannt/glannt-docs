// pnpm new-project <slug> "<Tên dự án>" "<Mô tả>"
// Copies templates/project to apps/<slug> and registers it in projects.json.
import { cp, readdir, readFile, writeFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RESERVED = new Set(['home', '_astro', 'pagefind']);
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

async function exists(path) {
  return stat(path).then(
    () => true,
    () => false,
  );
}

async function* files(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else yield path;
  }
}

export async function createProject({ root, slug, title, description }) {
  if (!SLUG.test(slug) || RESERVED.has(slug)) {
    throw new Error(
      `Invalid slug "${slug}": use a-z, 0-9 and "-", not ${[...RESERVED].join('/')}`,
    );
  }
  if (!title) throw new Error('A title is required');

  const projectsPath = join(root, 'projects.json');
  const projects = JSON.parse(await readFile(projectsPath, 'utf8'));
  const target = join(root, 'apps', slug);
  if (projects.some((p) => p.slug === slug) || (await exists(target))) {
    throw new Error(`Project "${slug}" already exists`);
  }

  await cp(join(root, 'templates', 'project'), target, { recursive: true });
  const tokens = {
    __SLUG__: slug,
    __TITLE__: title,
    __DESCRIPTION__: description ?? title,
  };
  for await (const file of files(target)) {
    const text = await readFile(file, 'utf8');
    const replaced = text.replace(
      /__(SLUG|TITLE|DESCRIPTION)__/g,
      (t) => tokens[t],
    );
    if (replaced !== text) await writeFile(file, replaced);
  }

  const port = Math.max(4321, ...projects.map((p) => p.port)) + 1;
  projects.push({
    slug,
    title,
    description: description ?? title,
    port,
    versions: ['1.0'],
    sections: [
      { slug: 'huong-dan', title: 'Hướng dẫn sử dụng', ready: true },
      { slug: 'ky-thuat', title: 'Tài liệu kỹ thuật', ready: false },
    ],
  });
  await writeFile(projectsPath, `${JSON.stringify(projects, null, 2)}\n`);
  return { target, port };
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [slug, title, description] = process.argv.slice(2);
  const root = resolve(fileURLToPath(import.meta.url), '../..');
  const { target, port } = await createProject({
    root,
    slug,
    title,
    description,
  });
  console.log(`Created ${target} (dev port ${port}). Run pnpm install.`);
}
