// @ts-check
import { defineConfig } from 'astro/config';
import { glanntApp } from '@glannt/theme';

export default defineConfig(
  glanntApp({
    slug: 'acc-soft',
    sidebar: [
      {
        label: 'Hướng dẫn sử dụng',
        items: [{ autogenerate: { directory: 'huong-dan' } }],
      },
    ],
  }),
);
