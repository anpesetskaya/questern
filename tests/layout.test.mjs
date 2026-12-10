// Проверки вёрстки в настоящем браузере: переполнение, выравнивание, формы.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pages, serve, open } from './helpers.mjs';

let browser, srv;
before(async () => { srv = await serve(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const WIDTHS = [360, 390, 768, 1024, 1440];
const QUESTS = ['agent007', 'gangstercity', 'keepalive', 'pioneerquest', 'survivalgame', 'treasurehunt', 'treasureisland', 'zombieinvasion'];

test('нет горизонтальной прокрутки ни на одной странице и ширине', async () => {
  const bad = [];
  for (const p of pages({ drafts: true })) for (const w of WIDTHS) {
    const { pg, ctx } = await open(browser, srv.url, p, w);
    const sw = await pg.evaluate(() => document.documentElement.scrollWidth);
    if (sw > w + 1) bad.push(`${p}@${w}: ${sw}px`);
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('на страницах нет ошибок JavaScript', async () => {
  const bad = [];
  for (const p of pages({ drafts: true })) {
    const { ctx, errors } = await open(browser, srv.url, p, 1440);
    if (errors.length) bad.push(`${p}: ${errors[0]}`);
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

// Элементы одного ряда: группируем по верху карточки, сравниваем вложенные части
async function rowMisalign(pg, item, part) {
  return pg.evaluate(([item, part]) => {
    const rows = {};
    for (const el of document.querySelectorAll(item)) {
      if (!el.offsetParent) continue;
      const r = el.getBoundingClientRect(); const k = Math.round(r.top + scrollY);
      const sub = el.querySelector(part); if (!sub) continue;
      (rows[k] ||= []).push(Math.round(sub.getBoundingClientRect().top));
    }
    return Object.values(rows).filter((v) => v.length > 1).map((v) => Math.max(...v) - Math.min(...v)).filter((d) => d > 2);
  }, [item, part]);
}

test('карточки квестов в одном ряду: заголовки, описания и кнопки на одной линии', async () => {
  const bad = [];
  for (const p of ['categories', 'corporate-quests', 'teenager-quests', 'adult-corporate-quests', 'city-quests', 'home-a', 'home-b']) for (const w of [1024, 1440]) {
    const { pg, ctx } = await open(browser, srv.url, p, w);
    for (const part of ['.qc__t', '.qc__d', '.qc__go']) {
      const d = await rowMisalign(pg, '.qc', part);
      if (d.length) bad.push(`${p}@${w} ${part}: разброс ${d.join(',')}px`);
    }
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('ярлыки на карточках не растягиваются по высоте', async () => {
  const bad = [];
  for (const p of ['categories', 'home-a', 'cards-lab']) for (const w of [390, 1440]) {
    const { pg, ctx } = await open(browser, srv.url, p, w);
    const h = await pg.evaluate(() => Math.max(0, ...[...document.querySelectorAll('.qc__tags>span,.qc1__tag,.qc2__tag')].map((e) => e.getBoundingClientRect().height)));
    if (h > 36) bad.push(`${p}@${w}: ярлык ${Math.round(h)}px`);
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('колонки «иконка + заголовок + текст» и шаги квеста не идут лесенкой', async () => {
  const bad = [];
  for (const p of [...QUESTS, 'corporate-quests', 'aboutus']) {
    const { pg, ctx } = await open(browser, srv.url, p, 1440);
    for (const [item, part] of [['.feat li', 'p'], ['.steps li', 'p']]) {
      const d = await rowMisalign(pg, item, part);
      if (d.length) bad.push(`${p} ${item}: разброс ${d.join(',')}px`);
    }
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('последний ряд каталога не висит наполовину пустым', async () => {
  const bad = [];
  for (const w of [1024, 1440]) {
    const { pg, ctx } = await open(browser, srv.url, 'categories', w);
    const r = await pg.evaluate(() => {
      const g = document.querySelector('.cat .qgrid, .qgrid');
      const cols = getComputedStyle(g).gridTemplateColumns.split(' ').length;
      const n = [...g.children].filter((c) => c.offsetParent).length;
      return { cols, n };
    });
    if (r.n % r.cols) bad.push(`categories@${w}: ${r.n} карточек в ${r.cols} колонки — в последнем ряду ${r.n % r.cols}`);
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('карточка цены на странице квеста не прижата к левому краю', async () => {
  const bad = [];
  for (const p of QUESTS) {
    const { pg, ctx } = await open(browser, srv.url, p, 1440);
    const r = await pg.evaluate(() => {
      const ul = document.querySelector('.tz-tab:not([hidden]) .tb43 ul') || document.querySelector('.tb43 ul');
      const wrap = ul.closest('.wrap').getBoundingClientRect(); const u = ul.getBoundingClientRect();
      return { fill: u.width / wrap.width, price: parseFloat(getComputedStyle(ul.querySelector('.i-price strong') || ul).fontSize) };
    });
    if (r.fill < 0.6) bad.push(`${p}: занимает ${Math.round(r.fill * 100)}% ширины`);
    if (r.price < 18) bad.push(`${p}: цена ${r.price}px`);
    await ctx.close();
    // на телефоне цена и место не разваливаются на строки («от 20 000» / «₽»)
    const m = await open(browser, srv.url, p, 360);
    const lines = await m.pg.evaluate(() => [...document.querySelectorAll('.tz-tab:not([hidden]) .tb43 strong')].map((e) => {
      const lh = parseFloat(getComputedStyle(e).lineHeight); return [e.textContent, Math.round(e.getBoundingClientRect().height / lh)];
    }).filter(([, n]) => n > 1));
    lines.forEach(([t, n]) => bad.push(`${p}@360: «${t}» в ${n} строки`));
    await m.ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('окно заявки: без галочки не отправляется и страницу не перезагружает', async () => {
  const bad = [];
  for (const p of ['agent007', 'contacts', 'categories']) {
    const { pg, ctx } = await open(browser, srv.url, p, 1440);
    await pg.click('.hdr__side [data-open-modal]');
    await pg.fill('#m-name', 'Тест'); await pg.fill('#m-phone', '9161234567');
    await pg.click('#modalForm [type=submit]'); await pg.waitForTimeout(200);
    if (pg.url().includes('?')) bad.push(`${p}: перезагрузка с данными в адресе`);
    const msg = await pg.textContent('#modalOk');
    if (!/соглас/i.test(msg || '')) bad.push(`${p}: нет сообщения про согласие`);
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('в заголовках нет висячих слов на последней строке', async () => {
  const bad = [];
  for (const p of pages()) for (const w of [390, 1440]) {
    const { pg, ctx } = await open(browser, srv.url, p, w);
    const o = await pg.evaluate(() => {
      const out = [];
      for (const h of document.querySelectorAll('h1,h2,h3')) {
        if (!h.offsetParent || h.closest('[hidden],.mnav,.modal')) continue;
        const words = []; const tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        for (let n; (n = tw.nextNode());) for (const m of n.data.matchAll(/\S+/g)) words.push([n, m.index, m[0].length]);
        if (words.length < 3) continue;
        const top = ([n, i, l]) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + l); return Math.round(r.getBoundingClientRect().top); };
        const a = top(words[words.length - 1]), b = top(words[words.length - 2]);
        // висячее слово: одно на последней строке, и при этом короткое или заголовок длинный
        const last = words[words.length - 1][2];
        if (a > b + 2 && (last <= 8 || words.length >= 5)) out.push(h.textContent.trim().replace(/\s+/g, ' ').slice(0, 70));
      }
      return out;
    });
    o.forEach((t) => bad.push(`${p}@${w}: «${t}»`));
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('на страницах категорий и квестов все заголовки разделов стоят по одной левой линии', async () => {
  const bad = [];
  for (const p of [...QUESTS, 'corporate-quests', 'teenager-quests', 'adult-corporate-quests', 'horror-quests', 'city-quests', 'interactive-quests']) {
    const { pg, ctx } = await open(browser, srv.url, p, 1440);
    const xs = await pg.evaluate(() => [...document.querySelectorAll('main h2')].filter((h) => h.offsetParent && !h.closest('.lead2,.slant,.cover,.story')).map((h) => Math.round(h.getBoundingClientRect().left)));
    const u = [...new Set(xs)];
    if (u.length > 1) bad.push(`${p}: левые края ${u.join(', ')}`);
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});
