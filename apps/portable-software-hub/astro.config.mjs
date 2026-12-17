// @ts-check
import { defineConfig } from 'astro/config';
import { glanntApp } from '@glannt/theme';

// Route, sidebar (per section and version) and theme come from projects.json.
export default defineConfig(glanntApp({ slug: 'portable-software-hub' }));
