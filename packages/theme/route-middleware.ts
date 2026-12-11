// Keeps a page inside its own docs version: the sidebar lists only that
// version's groups, and Trước / Tiếp never jump into another version.
import {
  defineRouteMiddleware,
  type StarlightRouteData,
} from '@astrojs/starlight/route-data';
import { findProject, versionOfPath, versionPrefix } from './lib/projects';

type Entry = StarlightRouteData['sidebar'][number];
type Link = Extract<Entry, { type: 'link' }>;

function links(entries: Entry[]): Link[] {
  return entries.flatMap((e) => (e.type === 'link' ? [e] : links(e.entries)));
}

export const onRequest = defineRouteMiddleware((context) => {
  const base = import.meta.env.BASE_URL;
  const slug = base.replace(/^\/|\/$/g, '');
  if (!slug) return;

  const project = findProject(slug);
  const route = context.locals.starlightRoute;
  const own = `${base}${versionPrefix(project, versionOfPath(project, context.url.pathname))}`;
  const archived = project.versions
    .slice(1)
    .map((v) => `${base}${versionPrefix(project, v)}`);
  const inVersion = (href: string) =>
    href.startsWith(own) &&
    (own !== base || !archived.some((a) => href.startsWith(a)));

  // A group belongs to the version its first page belongs to.
  route.sidebar = route.sidebar.filter((e) =>
    inVersion(links([e])[0]?.href ?? ''),
  );

  const pages = links(route.sidebar);
  const i = pages.findIndex((l) => l.isCurrent);
  const { pagination } = route;
  // Only replace links that leave the version; frontmatter prev/next: false stays off.
  if (pagination.prev && !inVersion(pagination.prev.href))
    pagination.prev = pages[i - 1];
  if (pagination.next && !inVersion(pagination.next.href))
    pagination.next = pages[i + 1];
});
