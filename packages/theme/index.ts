import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import type { StarlightUserConfig } from '@astrojs/starlight/types';
import tailwindcss from '@tailwindcss/vite';
import type { AstroUserConfig } from 'astro';
import starlightAutoSidebar from 'starlight-auto-sidebar';
import starlightLinksValidator from 'starlight-links-validator';
import {
  HOME_PORT,
  HOME_TITLE,
  findProject,
  projects,
  versionPrefix,
} from './lib/projects';
import type { Project } from './lib/projects';

export * from './lib/projects';
export const SITE = 'https://glannt-docs.pages.dev';

interface AppOptions {
  /** Project slug from projects.json; leave out for the home app at "/". */
  slug?: string;
  /** Replaces the sidebar built from projects.json. */
  sidebar?: StarlightUserConfig['sidebar'];
}

/**
 * One sidebar group per ready section and version. The Sidebar component
 * shows only the groups of the version being read.
 */
function projectSidebar(
  project: Project,
): NonNullable<StarlightUserConfig['sidebar']> {
  // astro runs from the app folder (pnpm -r and pnpm --filter both cd into it).
  const docs = join(process.cwd(), 'src', 'content', 'docs');
  return project.versions.flatMap((version) =>
    project.sections
      .filter((s) => s.ready)
      .map((s) => ({
        title: s.title,
        dir: `${versionPrefix(project, version)}${s.slug}`,
      }))
      .filter(({ dir }) => existsSync(join(docs, dir)))
      .map(({ title, dir }) => ({
        label: title,
        items: [{ autogenerate: { directory: dir } }],
      })),
  );
}

/** Astro config every glannt-docs app shares: route, port, theme, sidebar, link checks. */
export function glanntApp({ slug, sidebar }: AppOptions = {}): AstroUserConfig {
  const project = slug ? findProject(slug) : undefined;
  // Links into another app are checked by that app's own build, not this one;
  // "/" is the custom landing page, which the validator cannot see.
  const otherApps = projects
    .filter((p) => p.slug !== slug)
    .flatMap((p) => [`/${p.slug}/`, `/${p.slug}/**`]);

  return {
    site: SITE,
    base: project ? `/${project.slug}` : '/',
    trailingSlash: 'always',
    // shortcut: every app shares this dir, so no app may have its own public/; split per app if one needs it.
    // Shared static files for every app, e.g. favicon.svg (Starlight's default favicon path).
    publicDir: fileURLToPath(new URL('./public', import.meta.url)),
    server: { port: project?.port ?? HOME_PORT },
    vite: { plugins: [tailwindcss()] },
    integrations: [
      starlight({
        title: project?.title ?? HOME_TITLE,
        defaultLocale: 'root',
        locales: { root: { label: 'Tiếng Việt', lang: 'vi' } },
        customCss: ['@glannt/theme/styles/theme.css'],
        // Code blocks: theme pair follows data-theme; fonts and radius from the design system.
        expressiveCode: {
          themes: ['github-dark', 'github-light'],
          styleOverrides: {
            borderRadius: '0.5rem',
            borderColor: 'var(--border)',
            codeFontFamily: "'IBM Plex Mono', ui-monospace, monospace",
            uiFontFamily:
              "'Inter Variable', ui-sans-serif, system-ui, sans-serif",
          },
        },
        components: {
          SiteTitle: '@glannt/theme/components/SiteTitle.astro',
          ThemeSelect: '@glannt/theme/components/ThemeSelect.astro',
          Sidebar: '@glannt/theme/components/Sidebar.astro',
        },
        routeMiddleware: '@glannt/theme/route-middleware',
        sidebar: sidebar ?? (project ? projectSidebar(project) : undefined),
        plugins: [
          starlightAutoSidebar(),
          starlightLinksValidator({ exclude: ['/', ...otherApps] }),
        ],
      }),
      react(),
    ],
  };
}
