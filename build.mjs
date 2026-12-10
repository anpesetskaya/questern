// Questern — сборка сайта.
// Берёт шаблоны из src/ и данные из content/, складывает готовый сайт в dist/.
// Запуск: node build.mjs   (зависимостей нет; если установлен sharp — новые фото ещё и сжимаются)
import { typograf } from './templates/typograf.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { renderQuest, questCard, questCard1, questCard2, questPoster, reviewsCarousel, reviewsHome, casesBlock, faqBlock, teamBlock } from './templates/blocks.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const DIST = path.join(ROOT, 'dist');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p) => JSON.parse(read(p));

// ---------- данные ----------
const site = json('content/site.json');
const digits = site.phone.replace(/\D/g, '').replace(/^8/, '7');
const tokens = {
  ...site,
  phone_tel: 'tel:+' + digits,
  company_nbsp: site.company.replace(/ (?=[А-ЯЁA-Z]\.?$)/, '&nbsp;').replace(/\. (?=[А-ЯЁA-Z]\.)/, '.&nbsp;'),
};
const quests = fs.readdirSync(path.join(ROOT, 'content/quests'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => { const q = json('content/quests/' + f); return { ...q, slug: String(q.slug || f.replace(/\.json$/, '')).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') }; })
  .filter((q) => !q.hidden)
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.title.localeCompare(b.title, 'ru'));
const reviews = json('content/reviews.json').items;
const cases = json('content/cases.json').items.filter((c) => !c.hidden);

// ---------- размеры картинок (для пропорций в галерее) ----------
function imageSize(file) {
  try {
    const b = fs.readFileSync(path.join(ROOT, file));
    if (b.toString('ascii', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
    if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const t = b.toString('ascii', 12, 16);
      if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
      if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
      if (t === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
    }
    if (b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      while (i < b.length) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1], len = b.readUInt16BE(i + 2);
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
        i += 2 + len;
      }
    }
  } catch {}
  return null;
}
const faq = json('content/faq.json').items;
const team = json('content/team.json').items.filter((p) => !p.hidden);
const ctx = { site: tokens, quests, reviews, cases, faq, team, imageSize };

// ---------- подстановки ----------
function fill(html, vars) {
  return html.replace(/\{\{(\w+)(?::(\w+))?\}\}/g, (m, k, arg) => {
    if (k === 'cur') return vars.active === arg ? ' aria-current="page"' : '';
    return k in vars ? String(vars[k]) : m;
  });
}
const partial = (name) => read('src/partials/' + name + '.html');

function expand(html, file) {
  return html.replace(/<!--#(\w[\w-]*)((?:\s+\w+="[^"]*")*)\s*-->/g, (m, name, attrs) => {
    const a = Object.fromEntries([...attrs.matchAll(/(\w+)="([^"]*)"/g)].map((x) => [x[1], x[2]]));
    const vars = { ...tokens, active: a.active || '', homehref: a.home ? '#top' : 'index.html' };
    switch (name) {
      case 'header': return fill(partial('header'), vars);
      case 'footer': return fill(partial('footer'), vars);
      case 'scripts': return partial('scripts');
      case 'quest-cards': return quests.filter((q) => {
        const c = q.card || {};
        if (a.only && !q[a.only]) return false;
        if (a.slugs) return a.slugs.split(',').includes(q.slug);
        if (a.aud && !a.aud.split(' ').some((x) => (c.audience || []).includes(x))) return false;
        if (a.genre && c.genre !== a.genre) return false;
        if (a.place && c.place !== a.place) return false;
        return true;
      }).map((q) => (a.style === 'v1' ? questCard1 : a.style === 'v2' ? questCard2 : questCard)(q, ctx, a)).join('');
      case 'cases': return casesBlock(ctx);
      case 'faq': return faqBlock(ctx);
      case 'team': return teamBlock(ctx);
      case 'clients': return partial('clients');
      case 'quest-posters': return quests.map((q) => questPoster(q, ctx)).join('');
      case 'reviews-carousel': return reviewsCarousel(ctx);
      case 'reviews-home': return reviewsHome(ctx, a.indent || '');
      default: throw new Error(`${file}: неизвестный блок <!--#${name}-->`);
    }
  });
}
// Превью для мессенджеров: og:title и og:description всегда совпадают с title и description страницы
function ogSync(html) {
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (title) html = /<meta property="og:title"/.test(html)
    ? html.replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${title}"`)
    : html.replace('</title>', `</title>\n<meta property="og:title" content="${title}">`);
  if (desc) html = /<meta property="og:description"/.test(html)
    ? html.replace(/<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${desc}"`)
    : html.replace(/(<meta property="og:title"[^>]*>)/, `$1\n<meta property="og:description" content="${desc}">`);
  return html;
}
const finish = (html, file) => ogSync(typograf(fill(expand(html, file), tokens)));

// ---------- сборка ----------
fs.rmSync(DIST, { recursive: true, force: true });
for (const a of ['img', 'fonts', 'js', 'site.css', 'home.css', 'cards.css']) fs.cpSync(path.join(ROOT, a), path.join(DIST, a), { recursive: true });
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
fs.writeFileSync(path.join(DIST, 'js/lead-config.js'), `window.QUESTERN_LEAD_URL=${JSON.stringify(site.lead_url || '')};\n`);
await optimizeUploads();

let n = 0;
for (const f of fs.readdirSync(path.join(ROOT, 'src/pages'))) {
  if (!f.endsWith('.html')) continue;
  fs.writeFileSync(path.join(DIST, f), finish(read('src/pages/' + f), f)); n++;
}
const shell = read('src/quest-page.html');
for (const q of quests) {
  const html = shell
    
    .replace(/\{\{seo_title\}\}/g, esc(q.seo_title || `${q.name} — выездной квест | Questern`))
    .replace(/\{\{seo_description\}\}/g, esc(q.seo_description || (q.card && q.card.text) || ''))
    .replace('<!--#quest-->', renderQuest(q, ctx));
  fs.writeFileSync(path.join(DIST, q.slug + '.html'), finish(html, q.slug)); n++;
}
console.log(`Готово: ${n} страниц, ${quests.length} квестов → dist/`);

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

// Фото, загруженные через админку (img/uploads): если доступен sharp — уменьшаем до 2400 px и пережимаем.
async function optimizeUploads() {
  const dir = path.join(DIST, 'img/uploads');
  if (!fs.existsSync(dir)) return;
  let sharp; try { sharp = (await import('sharp')).default; } catch { return; }
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f); if (!/\.(jpe?g|png|webp)$/i.test(f)) continue;
    try {
      const im = sharp(p, { failOn: 'none' }).rotate().resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true });
      const out = /\.png$/i.test(f) ? await im.png({ compressionLevel: 9 }).toBuffer() : /\.webp$/i.test(f) ? await im.webp({ quality: 82 }).toBuffer() : await im.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
      if (out.length < fs.statSync(p).size) fs.writeFileSync(p, out);
    } catch (e) { console.warn('Не удалось сжать', f, e.message); }
  }
}

// ---------- карта сайта и robots.txt ----------
{
  const base = (site.site_url || 'https://anpesetskaya.github.io/questern').replace(/\/$/, '');
  const DRAFT = /^(intro-lab|modal-lab|cards-lab|home-[a-z]+|home-variants)\.html$/;
  const list = fs.readdirSync(DIST).filter((f) => f.endsWith('.html') && !DRAFT.test(f)).sort();
  const urls = list.map((f) => `  <url><loc>${base}/${f === 'index.html' ? '' : f}</loc></url>`).join('\n');
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  // Пока сайт — копия на github.io, поисковикам его не показываем. На своём домене поставить index: true в content/site.json.
  fs.writeFileSync(path.join(DIST, 'robots.txt'), site.index ? `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
}
