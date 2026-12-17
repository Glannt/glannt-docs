import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  launcher,
  products,
  projects,
} from '../packages/theme/lib/projects.ts';

test('exactly one launcher, and it is PSH', () => {
  assert.equal(projects.filter((p) => p.launcher).length, 1);
  assert.equal(launcher.slug, 'portable-software-hub');
});

test('products excludes the launcher and keeps projects.json order', () => {
  assert.ok(!products.includes(launcher));
  assert.deepEqual(
    products.map((p) => p.slug),
    projects.filter((p) => !p.launcher).map((p) => p.slug),
  );
});
