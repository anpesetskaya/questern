import { chromium } from 'playwright';
import { serve, open } from '../helpers.mjs';
const srv = await serve(); const b = await chromium.launch();
const { pg } = await open(b, srv.url, process.argv[2], +process.argv[3]);
console.log(await pg.evaluate((q) => [...document.querySelectorAll('h1,h2,h3')].filter(h => h.textContent.includes(q)).map(h => [h.tagName, h.className, h.parentElement.className, getComputedStyle(h).textWrap, getComputedStyle(h).textWrapStyle, h.getBoundingClientRect().width, getComputedStyle(h).fontSize, h.innerHTML.slice(0,160)]), process.argv[4]));
await b.close(); srv.close();
