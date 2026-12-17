// Project and version data from projects.json, safe to import in the browser.
import projects from '../../../projects.json' with { type: 'json' };

export type Project = (typeof projects)[number];
export { projects };

/** Label shown for the launcher (PSH) wherever projects are listed. */
export const LAUNCHER_LABEL = 'Hướng dẫn chung';

/** The one project with `launcher: true`: every product is installed through it. */
export const launcher: Project = (() => {
  const found = projects.filter((p) => p.launcher);
  if (found.length !== 1)
    throw new Error('projects.json needs exactly one "launcher": true');
  return found[0];
})();

/** Every project except the launcher, in projects.json order. */
export const products: Project[] = projects.filter((p) => !p.launcher);

export const HOME_TITLE = 'Glannt Docs';
export const HOME_PORT = 4321;

export function findProject(slug: string): Project {
  const found = projects.find((p) => p.slug === slug);
  if (!found) throw new Error(`"${slug}" is not in projects.json`);
  return found;
}

/**
 * Folder and route segment of an archived version: "0.1" → "v0-1".
 * The newest version (versions[0]) has none: it lives at the project root.
 */
export function versionSlug(version: string): string {
  return `v${version.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;
}

/** Content folder prefix of a version: "" for the newest, "v0-1/" for older ones. */
export function versionPrefix(project: Project, version: string): string {
  return version === project.versions[0] ? '' : `${versionSlug(version)}/`;
}

/** Root URL of an app. In dev each app has its own port. */
export function appHref(slug: string | undefined, dev: boolean): string {
  if (!slug) return dev ? `http://localhost:${HOME_PORT}/` : '/';
  return dev
    ? `http://localhost:${findProject(slug).port}/${slug}/`
    : `/${slug}/`;
}

/** The version a path belongs to, by its archived-version segment. */
export function versionOfPath(project: Project, pathname: string): string {
  const base = `/${project.slug}/`;
  return (
    project.versions
      .slice(1)
      .find((v) => pathname.startsWith(`${base}${versionSlug(v)}/`)) ??
    project.versions[0]
  );
}
