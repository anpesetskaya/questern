// Правки Лены (документ «Правки 2026», аудит от 30.10.2026, требования к политикам).
// Каждый тест — один её пункт. Сначала тест падает, потом сайт правится.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pages, html, DIST } from './helpers.mjs';

const visitor = pages();
const QUESTS = ['agent007', 'gangstercity', 'keepalive', 'pioneerquest', 'survivalgame', 'treasurehunt', 'treasureisland', 'zombieinvasion'];
const CATS = ['corporate-quests', 'teenager-quests', 'adult-corporate-quests', 'horror-quests', 'city-quests', 'interactive-quests'];
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/\s+/g, ' ');

test('Лена: кнопка во всех формах заявки — «Жду звонка»', () => {
  const bad = [];
  for (const p of visitor) for (const f of html(p).match(/<form[\s\S]*?<\/form>/g) || []) {
    if (!/type="tel"/.test(f)) continue;
    const b = (f.match(/<button[^>]*type="submit"[^>]*>([\s\S]*?)<\/button>/) || [])[1];
    if (!b || text(b).trim() !== 'Жду звонка') bad.push(`${p}: «${b && text(b).trim()}»`);
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('Лена: на карточке квеста кнопка «Узнать больше»', () => {
  const bad = visitor.filter((p) => /class="qc__go"/.test(html(p)) && /class="qc__go">(?!Узнать больше<)/.test(html(p)));
  assert.deepEqual(bad, []);
});

test('Аудит №21: у каждой страницы есть превью для мессенджеров (og:title, og:description, og:image)', () => {
  const bad = [];
  for (const p of visitor) for (const k of ['og:title', 'og:description', 'og:image'])
    if (!new RegExp(`<meta property="${k}" content="[^"]{3,}"`).test(html(p))) bad.push(`${p}: ${k}`);
  assert.deepEqual(bad, []);
});

test('Лена: карта сайта со всеми страницами и robots.txt', () => {
  const sm = path.join(DIST, 'sitemap.xml');
  assert.ok(fs.existsSync(sm), 'нет sitemap.xml');
  const s = fs.readFileSync(sm, 'utf8');
  const missing = visitor.filter((p) => !s.includes(`/${p === 'index' ? '' : p + '.html'}</loc>`));
  assert.deepEqual(missing, []);
  assert.ok(fs.existsSync(path.join(DIST, 'robots.txt')), 'нет robots.txt');
});

test('Лена: на каждой странице категории есть отзывы и вопросы-ответы', () => {
  const bad = [];
  for (const p of CATS) {
    if (!/class="rvs/.test(html(p))) bad.push(`${p}: нет отзывов`);
    if (!/class="faq__cols/.test(html(p))) bad.push(`${p}: нет FAQ`);
  }
  assert.deepEqual(bad, []);
});

test('Лена: над ценами подсказка, что вкладки кликабельны', () => {
  const bad = QUESTS.filter((p) => (html(p).match(/data-tab-btn/g) || []).length > 1 && !/Выберите, для кого квест/.test(text(html(p))));
  assert.deepEqual(bad, []);
});

test('Лена: «Остаться в живых» — сразу под описанием сказано, для кого квест', () => {
  assert.match(text(html('keepalive')), /Выездной квест на природе для взрослых и подростков 10\+/);
});

test('Политики: в формах согласие и политика — две отдельные ссылки, галочка изначально пустая', () => {
  const bad = [];
  for (const p of visitor) for (const f of html(p).match(/<form[\s\S]*?<\/form>/g) || []) {
    if (!/type="tel"/.test(f)) continue;
    if (!/href="consent\.html"/.test(f)) bad.push(`${p}: нет ссылки на согласие`);
    if (!/href="privatepolicy\.html"/.test(f)) bad.push(`${p}: нет ссылки на политику`);
    if (/name="consent"[^>]*checked|checked[^>]*name="consent"/.test(f)) bad.push(`${p}: галочка стоит заранее`);
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('Политики и аудит №6: в подвале ИП, ОГРНИП, кликабельные телефон и почта', () => {
  const bad = [];
  for (const p of visitor) {
    const f = (html(p).match(/<footer[\s\S]*?<\/footer>/) || [''])[0];
    if (!/ИП Кузнецова/.test(text(f))) bad.push(`${p}: ИП`);
    if (!/ОГРНИП/.test(text(f))) bad.push(`${p}: ОГРНИП`);
    if (!/href="tel:\+7/.test(f)) bad.push(`${p}: tel`);
    if (!/href="mailto:/.test(f)) bad.push(`${p}: mailto`);
  }
  assert.deepEqual(bad, []);
});

test('Лена: фильтры каталога — «На корпоратив», «Для детей и подростков», «Улица»', () => {
  const t = text(html('categories'));
  for (const w of ['На корпоратив', 'Для детей и подростков', 'Улица', 'Помещение']) assert.ok(t.includes(w), `нет «${w}»`);
  for (const w of ['Детям от 10 лет', 'Для всех возрастов']) assert.ok(!t.includes(w), `осталось «${w}»`);
});

test('Лена: ярлык «Корпоративный» на карточках заменён на «На корпоратив»', () => {
  const bad = visitor.filter((p) => /<span[^>]*>Корпоративный<\/span>/.test(html(p)));
  assert.deepEqual(bad, []);
});

test('На странице «Квесты по городу» нет квестов на природе под видом городских', () => {
  const h = html('city-quests');
  assert.ok(!/href="(keepalive|pioneerquest|treasurehunt|treasureisland)\.html"/.test(h), 'в городских квестах показаны квесты на природе');
});
