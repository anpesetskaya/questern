// Скриншот элемента: node tests/tools/shot.mjs page width "selector" out.png
import { chromium } from 'playwright';
import { serve, open } from '../helpers.mjs';
const [page, w, sel, out] = process.argv.slice(2);
const srv = await serve(); const b = await chromium.launch();
const { pg } = await open(b, srv.url, page, +w);
const el = pg.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await pg.waitForTimeout(300);
await el.screenshot({ path: out });
await b.close(); srv.close();
