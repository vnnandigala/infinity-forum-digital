// Run from the website repository with Node 22 or later.
// Usage: node scripts/build-org-redirect.mjs /path/to/new-output-folder
// Deploy only that folder as a separate GitHub Pages site for infinityforum.org.
// The main app remains deployed at infinityforum.club.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { runInNewContext } from 'node:vm';

const destination = 'https://infinityforum.club';
const folder = process.argv[2];
assert.ok(folder, 'Specify a new output directory for the redirect site.');
const out = resolve(folder);
const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const paths = [...app.matchAll(/<Route\s+path="(\/[^"]*)"/g)].map(([, p]) => p.replace(/\/?$/, '/'));
assert.ok(paths.includes('/') && paths.includes('/apply/') && paths.includes('/rsvp/'));
assert.equal(paths.length, new Set(paths).size);
for (const path of paths) assert.match(path, /^\/(?:[a-z0-9-]+\/)*$/);

function page(path) {
  const url = destination + (path || '/');
  const script = [
    'const target = new URL(' + JSON.stringify(url) + ');',
    ...(path ? [] : ['target.pathname = location.pathname;']),
    'target.search = location.search;',
    'target.hash = location.hash;',
    'location.replace(target.href);',
  ].join('\n    ');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>The Infinity Forum</title>
  <link rel="canonical" href="${url}">
  <script>
    ${script}
  </script>
  <meta http-equiv="refresh" content="0; url=${url}">
</head>
<body>
  <p><a href="${url}">Continue to The Infinity Forum</a></p>
</body>
</html>
`;
}

const files = new Map(paths.map(path => [path.slice(1) + 'index.html', page(path)]));
files.set('404.html', page(null));
let checks = 0;
for (const [name, html] of files) {
  const [, script] = html.match(/<script>([\s\S]*?)<\/script>/);
  const samples = name === '404.html' ? ['/old/', '//example.org/foo', '/new/test/'] : ['/' + name.slice(0, -10)];
  for (const slug of samples) {
    for (const extra of ['', '?via=org&place=East%20Lansing#details', '?next=https%3A%2F%2Fexample.org#go']) {
      const location = new URL('https://infinityforum.org' + slug + extra);
      let result;
      location.replace = href => { result = href; };
      runInNewContext(script, { URL, location });
      assert.equal(result, destination + slug + extra);
      checks++;
    }
  }
}
files.set('.nojekyll', '\n');
// Refuse to overwrite a checkout or existing directory.
await mkdir(out);
for (const [name, html] of files) {
  const file = join(out, name);
  await mkdir(join(file, '..'), { recursive: true });
  await writeFile(file, html, { flag: 'wx' });
}
console.log(`Built ${paths.length} route redirects and a 404 fallback. Passed ${checks} checks.`);
