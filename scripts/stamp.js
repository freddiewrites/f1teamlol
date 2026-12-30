// Browsers keep a file for about 10 minutes before checking for a newer one. After an update,
// that could leave somebody with the new page and the old styles or scripts.
//
// This adds a version to every address in index.html, such as "styles.css?v=3f9a1c20". The version
// is worked out from what's in the files, so when one changes, the page asks for new copies of them all.
//
// GitHub runs this each time it publishes the site (see .github/workflows/publish.yml). Nobody needs
// to run it by hand, and the versions don't belong in the repo: two pull requests would clash over them.

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8').replace(/\r\n/g, '\n');

/** Swaps one piece of the page for another. Stops if it isn't there exactly once, so a page without versions never goes live. */
function swap(page, before, after) {
  const parts = page.split(before);
  if (parts.length !== 2) throw new Error(`index.html should contain this exactly once: ${before}`);
  return parts.join(after);
}

/** Returns index.html with versions in it. */
export function stampedPage() {
  const scripts = readdirSync(new URL('js/', root)).filter((name) => name.endsWith('.js')).sort();
  const hash = createHash('sha256');
  for (const file of ['styles.css', ...scripts.map((name) => `js/${name}`)]) hash.update(`${file}\n${read(file)}`);
  const version = hash.digest('hex').slice(0, 8);

  // app.js loads the other scripts by name. An import map tells the browser which address each name means.
  const others = scripts.filter((name) => name !== 'app.js');
  const lines = others.map((name) => `    "./js/${name}": "./js/${name}?v=${version}"`);
  const importMap = `  <script type="importmap">\n  { "imports": {\n${lines.join(',\n')}\n  } }\n  </script>\n`;

  // The browser would only find these after reading app.js. Preloading fetches them all at once.
  // They have to come after the import map, or some browsers ignore it.
  const preloads = others.map((name) => `  <link rel="modulepreload" href="js/${name}?v=${version}">\n`).join('');

  const page = swap(read('index.html'), '<link rel="stylesheet" href="styles.css">', `<link rel="stylesheet" href="styles.css?v=${version}">`);
  return swap(
    page,
    '  <script type="module" src="js/app.js"></script>\n',
    `${importMap}${preloads}  <script type="module" src="js/app.js?v=${version}"></script>\n`,
  );
}

// Only save when run directly, not when the tests load this file.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(new URL('index.html', root), stampedPage());
  console.log('Added versions to index.html');
}
