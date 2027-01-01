// Packs the turn-based game into one file that opens with a double-click. Use: npm run build

import { mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('..', import.meta.url);
const read = (f) => readFile(new URL(f, root), 'utf8');
const strip = (js) => js.replace(/^import .*;\r?\n/gm, '').replace(/^export /gm, '');

const [page, css, ...parts] = await Promise.all(['turn-based.html', 'style.css', 'src/flatwoods.js', 'src/scenarios.js', 'src/engine.js', 'src/screen.js'].map(read));
const screen = parts.pop();
// The screen goes in its own block so its names cannot clash with the engine's.
const code = `${parts.map(strip).join('\n')}\n{\n${strip(screen)}\n}`;
const html = page
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`)
  .replace('<script type="module" src="src/screen.js"></script>', () => `<script type="module">\n${code}\n</script>`);
if (/^import |href="style|src="src/m.test(html)) throw new Error('Something was left out of the single file.');

await mkdir(new URL('dist/', root), { recursive: true });
await writeFile(new URL('dist/balancing-act.html', root), html);
console.log(`Built dist/balancing-act.html (${Math.round(html.length / 1024)} KB)`);
