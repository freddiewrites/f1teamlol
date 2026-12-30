import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { stampedPage } from '../scripts/stamp.js';

test('index.html has no file versions saved in it', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(!page.includes('?v='), 'GitHub adds the versions when it publishes the site. Take every "?v=" out of index.html.');
});

test('the published page asks for the same version of every file', () => {
  const page = stampedPage();
  const files = ['styles.css', ...readdirSync(new URL('../js/', import.meta.url)).map((name) => `js/${name}`)];
  for (const file of files) assert.match(page, new RegExp(`"(\\./)?${file}\\?v=\\w{8}"`), `${file} has no version`);
  assert.equal(new Set(page.match(/\?v=\w+/g)).size, 1);
});
