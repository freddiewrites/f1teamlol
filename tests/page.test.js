import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stampedPage } from '../scripts/stamp.js';

test('index.html asks for the latest styles and scripts', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.ok(page === stampedPage(), 'The file versions in index.html are out of date. Run "npm run stamp" and commit the result.');
});
