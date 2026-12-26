// Browsers keep a file for about 10 minutes before checking for a newer one. After an update,
// that could leave somebody with the new page and the old styles or scripts.
//
// This adds a version to every address in index.html, such as "styles.css?v=3f9a1c20". The version
// is worked out from what's in the files, so when one changes, the page asks for new copies of them all.
//
// Run "npm run stamp" after changing styles.css or anything in js/. "npm test" tells you if you forget.

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8').replace(/\r\n/g, '\n');

/** Returns index.html with up-to-date versions in it. */
export function stampedPage() {
  const scripts = readdirSync(new URL('js/', root)).filter((name) => name.endsWith('.js')).sort();
  const hash = createHash('sha256');
  for (const file of ['styles.css', ...scripts.map((name) => `js/${name}`)]) hash.update(`${file}\n${read(file)}`);
  const version = hash.digest('hex').slice(0, 8);

  // app.js loads the other scripts by name. An import map tells the browser which address each name means.
  const others = scripts.filter((name) => name !== 'app.js');
  const lines = others.map((name) => `    "./js/${name}": "./js/${name}?v=${version}"`);
  const importMap = `<script type="importmap">\n  { "imports": {\n${lines.join(',\n')}\n  } }\n  </script>`;

  // The browser would only find these after reading app.js. Preloading fetches them all at once.
  const preloads = others.map((name) => `  <link rel="modulepreload" href="js/${name}?v=${version}">\n`).join('');

  return read('index.html')
    .replace(/<script type="importmap">.*?<\/script>/s, importMap)
    .replace(/(  <link rel="modulepreload"[^\n]*\n)+/, preloads)
    .replace(/(styles\.css|js\/app\.js)(\?v=\w+)?"/g, `$1?v=${version}"`);
}

// Only save when run directly, not when the tests load this file.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(new URL('index.html', root), stampedPage());
  console.log('index.html is up to date');
}
