// @ts-check
import { defineConfig } from 'astro/config';
import { glanntApp } from '@glannt/theme';

// The site root "/": lists every project in projects.json.
export default defineConfig(glanntApp());
