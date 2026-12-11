import starlight from '@astrojs/starlight';
import type { StarlightUserConfig } from '@astrojs/starlight/types';
import type { AstroUserConfig } from 'astro';
import starlightLinksValidator from 'starlight-links-validator';
import projects from '../../projects.json' with { type: 'json' };

export const SITE = 'https://glannt-docs.pages.dev';
export const HOME_TITLE = 'Glannt Docs';
export const HOME_PORT = 4321;

export type Project = (typeof projects)[number];
export { projects };

export function findProject(slug: string): Project {
  const found = projects.find((p) => p.slug === slug);
  if (!found) throw new Error(`"${slug}" is not in projects.json`);
  return found;
}

interface AppOptions {
  /** Project slug from projects.json; leave out for the home app at "/". */
  slug?: string;
  sidebar?: StarlightUserConfig['sidebar'];
}

/** Astro config every glannt-docs app shares: route, port, theme, link checks. */
export function glanntApp({ slug, sidebar }: AppOptions = {}): AstroUserConfig {
  const project = slug ? findProject(slug) : undefined;
  // Links into another app are checked by that app's own build, not this one.
  const otherApps = projects
    .filter((p) => p.slug !== slug)
    .flatMap((p) => [`/${p.slug}/`, `/${p.slug}/**`]);

  return {
    site: SITE,
    base: project ? `/${project.slug}` : '/',
    trailingSlash: 'always',
    server: { port: project?.port ?? HOME_PORT },
    integrations: [
      starlight({
        title: project?.title ?? HOME_TITLE,
        defaultLocale: 'root',
        locales: { root: { label: 'Tiếng Việt', lang: 'vi' } },
        customCss: ['@glannt/theme/styles/theme.css'],
        components: { SiteTitle: '@glannt/theme/components/SiteTitle.astro' },
        sidebar,
        plugins: [starlightLinksValidator({ exclude: otherApps })],
      }),
    ],
  };
}
