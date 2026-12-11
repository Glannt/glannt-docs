// Merges each app's build into one site: apps/home/dist → dist/, apps/<slug>/dist → dist/<slug>/.
import { cp, readdir, readFile, rm, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

async function isDir(path) {
  return stat(path).then(
    (s) => s.isDirectory(),
    () => false,
  );
}

export async function assemble(root) {
  const projects = JSON.parse(
    await readFile(join(root, 'projects.json'), 'utf8'),
  );
  const slugs = projects.map((p) => p.slug);

  // Every app folder must be home or a registered project, and the reverse.
  const apps = (await readdir(join(root, 'apps'), { withFileTypes: true }))
    .filter((e) => e.isDirectory())
    .map((e) => e.name);
  const unregistered = apps.filter((a) => a !== 'home' && !slugs.includes(a));
  if (unregistered.length)
    throw new Error(`apps/ not in projects.json: ${unregistered.join(', ')}`);
  const missing = slugs.filter((s) => !apps.includes(s));
  if (missing.length)
    throw new Error(
      `projects.json entries without apps/: ${missing.join(', ')}`,
    );

  const out = join(root, 'dist');
  await rm(out, { recursive: true, force: true });

  for (const app of ['home', ...slugs]) {
    if (!(await isDir(join(root, 'apps', app, 'dist')))) {
      throw new Error(`apps/${app}/dist is missing: build the app first`);
    }
  }

  const home = join(root, 'apps', 'home', 'dist');
  const clash = (await readdir(home)).filter((name) => slugs.includes(name));
  if (clash.length)
    throw new Error(
      `Home build has paths owned by projects: ${clash.join(', ')}`,
    );

  await cp(home, out, { recursive: true });
  for (const slug of slugs) {
    await cp(join(root, 'apps', slug, 'dist'), join(out, slug), {
      recursive: true,
    });
  }
  return out;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const out = await assemble(resolve(fileURLToPath(import.meta.url), '../..'));
  console.log(`Assembled ${out}`);
}
