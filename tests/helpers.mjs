// Общие помощники для тестов: список страниц, статический сервер для dist/, браузер.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DIST = path.join(ROOT, 'dist');

// Черновики и лаборатории: проверяем мягче (их не видят посетители)
export const DRAFTS = ['intro-lab', 'modal-lab', 'cards-lab', 'home-a', 'home-b', 'home-c', 'home-variants'];

export function pages({ drafts = false } = {}) {
  return fs.readdirSync(DIST).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5))
    .filter((p) => drafts || !DRAFTS.includes(p)).sort();
}
export const html = (p) => fs.readFileSync(path.join(DIST, p + '.html'), 'utf8');

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
export function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let f = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (f.endsWith('/')) f += 'index.html';
      const fp = path.join(DIST, f);
      if (!fp.startsWith(DIST) || !fs.existsSync(fp)) { res.writeHead(404); return res.end('404'); }
      res.writeHead(200, { 'content-type': TYPES[path.extname(fp)] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${srv.address().port}/`, close: () => srv.close() }));
  });
}

// Открыть страницу с выключенными декорациями (снег, заставка) и дождаться шрифтов
export async function open(browser, base, page, width, height = 900) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', (e) => errors.push(String(e)));
  await pg.goto(base + page + '.html#nointro', { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  // проявить всё, что появляется при прокрутке
  await pg.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
    window.scrollTo(0, 0);
    document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-in', 'in', 'visible'));
  });
  await pg.waitForTimeout(150);
  return { pg, ctx, errors };
}
