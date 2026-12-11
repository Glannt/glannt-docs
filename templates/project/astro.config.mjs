// @ts-check
import { defineConfig } from 'astro/config';
import { glanntApp } from '@glannt/theme';

export default defineConfig(
  glanntApp({
    slug: '__SLUG__',
    sidebar: [
      {
        label: 'Hướng dẫn sử dụng',
        items: [{ autogenerate: { directory: 'huong-dan' } }],
      },
    ],
  }),
);
