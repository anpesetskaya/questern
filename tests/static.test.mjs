// Проверки собранного HTML без браузера: разметка, формы, ссылки, SEO.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pages, html, DIST, DRAFTS } from './helpers.mjs';

const all = pages({ drafts: true });

test('в собранных страницах не осталось шаблонных меток', () => {
  const bad = all.filter((p) => /\{\{[a-z_:]+\}\}|<!--#/.test(html(p)));
  assert.deepEqual(bad, []);
});

test('на каждой странице ровно один <h1>', () => {
  const bad = pages().map((p) => [p, (html(p).match(/<h1[\s>]/g) || []).length]).filter(([, n]) => n !== 1);
  assert.deepEqual(bad, []);
});

test('каждая форма отправляет заявку (data-lead) и содержит обязательную галочку согласия', () => {
  const bad = [];
  for (const p of all) {
    for (const f of html(p).match(/<form[\s\S]*?<\/form>/g) || []) {
      if (!/type="tel"/.test(f)) continue; // не форма заявки (например, подбор квеста)
      const id = (f.match(/id="([^"]+)"/) || [])[1] || f.slice(0, 40);
      if (!/data-lead/.test(f.slice(0, f.indexOf('>')))) bad.push(`${p}: ${id} без data-lead`);
      if (!/type="checkbox"[^>]*name="consent"|name="consent"[^>]*type="checkbox"/.test(f)) bad.push(`${p}: ${id} без галочки согласия`);
    }
  }
  assert.deepEqual(bad, []);
});

test('все внутренние ссылки и файлы существуют', () => {
  const bad = new Set();
  for (const p of all) {
    for (const [, u] of html(p).matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:|#|data:|javascript:)/.test(u)) continue;
      const f = decodeURIComponent(u.split('#')[0].split('?')[0]);
      if (f && !fs.existsSync(path.join(DIST, f))) bad.add(`${p} → ${u}`);
    }
  }
  assert.deepEqual([...bad], []);
});

test('у каждой страницы для посетителей есть title и meta description', () => {
  const bad = [];
  for (const p of pages()) {
    const h = html(p);
    if (!/<title>[^<]{10,}<\/title>/.test(h)) bad.push(`${p}: title`);
    if (!/<meta name="description" content="[^"]{50,}"/.test(h)) bad.push(`${p}: description`);
  }
  assert.deepEqual(bad, []);
});

test('черновики закрыты от поисковиков', () => {
  const bad = DRAFTS.filter((p) => all.includes(p) && !/<meta name="robots" content="noindex/.test(html(p)));
  assert.deepEqual(bad, []);
});

test('у картинок контента есть alt', () => {
  const bad = [];
  for (const p of all) for (const [tag] of html(p).matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(tag)) bad.push(`${p}: ${tag.slice(0, 80)}`);
  assert.deepEqual(bad, []);
});
