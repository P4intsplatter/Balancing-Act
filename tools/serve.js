// Runs the game on this computer only, for development. Use: npm start

import http from 'node:http';
import { readFile } from 'node:fs/promises';

const TYPES = { webp: 'image/webp',  html: 'text/html', css: 'text/css', js: 'text/javascript' };
const port = Number(process.env.PORT) || 5173;

http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = path.slice(1) + (path.endsWith('/') ? 'index.html' : '');
  // Only the page's own files are served.
  if (!/^(art\/(field\.css|beetle\.webp|fir\.webp|soil-life\.webp|meadow\.webp|lava\.webp|pioneers\.webp|dry\.webp|logged\.webp|biome[0-3]\.webp|herd\.webp|prairie\.webp|plains-grasshopper\.webp|plains\.webp|woods\.webp|species\.webp)|index\.html|race\.html|tests\/turn-based\/(index\.html|style\.css|src\/[a-z]+\.js|dist\/[a-z-]+\.html))$/.test(file)) { res.writeHead(404).end('Not found'); return; }
  try {
    const body = await readFile(new URL(file, new URL('..', import.meta.url)));
    res.writeHead(200, { 'content-type': `${TYPES[file.split('.').pop()]}; charset=utf-8`, 'cache-control': 'no-store' }).end(body);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`Tipping Point is running at http://localhost:${port}`));
