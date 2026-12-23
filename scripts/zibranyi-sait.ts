// Спільне для перевірок у браузері: роздає зібраний сайт (dist) на вільному порту і запускає Chrome.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const DIST = process.env.DIST ?? fileURLToPath(new URL('../dist', import.meta.url));
const BAZA = '/math';

if (!existsSync(`${DIST}/trenazher/index.html`)) {
  console.error('Немає зібраного сайту (dist): спершу `npm run build`.');
  process.exit(1);
}

const TYPY: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json',
};
export const server = createServer((zapyt, vidpovid) => {
  let shliakh = decodeURIComponent(new URL(zapyt.url!, 'http://x').pathname);
  shliakh = DIST + (shliakh.startsWith(BAZA) ? shliakh.slice(BAZA.length) : shliakh);
  if (existsSync(shliakh) && statSync(shliakh).isDirectory()) shliakh = `${shliakh.replace(/\/$/, '')}/index.html`;
  if (shliakh.includes('..') || !existsSync(shliakh)) return void vidpovid.writeHead(404).end();
  vidpovid.writeHead(200, { 'content-type': TYPY[extname(shliakh)] ?? 'application/octet-stream' }).end(readFileSync(shliakh));
});
await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));

/** Адреса головної без «/» у кінці. */
export const adresa = `http://127.0.0.1:${(server.address() as { port: number }).port}${BAZA}`;

/** Свій Chrome можна вказати змінною CHROME=/шлях/до/chrome. */
export function zapustytyBrauzer() {
  const chrome = [process.env.CHROME, '/opt/pw-browsers/chromium'].find((p) => p && existsSync(p));
  return chromium.launch(chrome ? { executablePath: chrome } : { channel: 'chrome' });
}
