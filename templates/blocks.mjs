// Блоки сайта, которые собираются из данных (content/*.json).
// Меняете данные — меняется сайт. Меняете разметку здесь — меняется на всех страницах сразу.

const ARROW_L = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARROW_R = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DEFAULT_GRADIENT = 'linear-gradient(rgba(0,0,0,.15),rgba(0,0,0,.82))';
const FACT_ICONS = [
  'img/t/tild3964-3336-4031-b730-353036333937.svg',
  'img/t/tild3835-6239-4539-b836-383833353638.svg',
  'img/t/tild3439-3963-4732-a537-663864316266.svg',
  'img/t/tild6339-6132-4061-b632-616336616138.svg',
];
const CONSENT = '<label class="consent"><input type="checkbox" name="consent" required><span>Даю <a href="consent.html" target="_blank">согласие на обработку персональных данных</a> для рассмотрения заявки. Подробнее — в <a href="privatepolicy.html" target="_blank">Политике обработки персональных данных</a>.</span></label>';

// Простая разметка для редакторов: перенос строки → <br/>, **жирный** → <strong>
export const t = (s) => esc(s ?? '')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, h) => `<a href="${h}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${a}</a>`)
  .replace(/\r?\n/g, '<br/>');
const attr = (s) => esc(s ?? '').replace(/"/g, '&quot;');
function esc(s) { return String(s).replace(/&(?![a-z]+;|#\d+;)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
const img = (p) => String(p || '').replace(/^\/+/, '');
const pos = (p) => (p ? `style="object-position:${p}" ` : '');

// ---------- карточка квеста в каталоге ----------
export function questCard(q) {
  const c = q.card || {};
  return `<a class="qc" href="${q.slug}.html" data-genre="${attr(c.genre || '')}" data-aud="${attr((c.audience || []).join(' '))}" data-place="${attr(c.place || '')}" data-reveal>
  <span class="qc__img"><img ${pos(c.position)}src="${img(c.image)}" alt="" loading="lazy" decoding="async"></span>
  <span class="qc__tags">${(c.tags || []).map((x) => `<span>${t(x)}</span>`).join('')}</span>
  <span class="qc__t">${t(q.name)}</span>
  <span class="qc__d">${t(c.text)}</span>
  <span class="qc__go">Узнать больше</span>
</a>`;
}

// Цена «от …» и длительность для карточки: берём из вкладок цен
function cardMeta(q) {
  const tabs = q.tabs || [];
  const nums = tabs.map((x) => String(x.price || '')).filter((p) => /^от\s/i.test(p))
    .map((p) => ({ p, n: parseInt(p.replace(/\D/g, ''), 10) })).filter((x) => x.n);
  nums.sort((a, b) => a.n - b.n);
  const people = /от\s*(\d+)\s*человек/i.exec((q.facts || {}).people || '');
  return { price: nums[0] ? nums[0].p : '', dur: (tabs[0] || {}).duration || '', people: people ? `от ${people[1]} человек` : '' };
}
const ICO = {
  time: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg>',
  ppl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.5"/><path d="M3 20.5c.6-3.6 3-5.5 6-5.5s5.4 1.9 6 5.5"/><path d="M15.5 5.2a3.5 3.5 0 0 1 0 6.6M17.5 15.2c1.9.7 3 2.5 3.5 5.3"/></svg>',
  arr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};
const tagsHtml = (c, cls) => (c.tags || []).map((x, i) => `<span class="${cls}${i ? ' ' + cls + '--b' : ''}">${t(x)}</span>`).join('');

// Вариант карточки 1 — «Чистая»: ярлыки на фото, внизу время, участники, цена и стрелка
export function questCard1(q, ctx, opt = {}) {
  const c = q.card || {}, m = cardMeta(q), showPrice = opt.price !== '0';
  const meta = `${m.dur ? `<span>${ICO.time}${t(m.dur)}</span>` : ''}${m.people ? `<span>${ICO.ppl}${m.people}</span>` : ''}`;
  if (!showPrice) return `<a class="qc1 qc1--np" href="${q.slug}.html" data-genre="${attr(c.genre || '')}" data-aud="${attr((c.audience || []).join(' '))}" data-place="${attr(c.place || '')}" data-reveal>
  <span class="qc1__img"><img ${pos(c.position)}src="${img(c.image)}" alt="" loading="lazy" decoding="async"><span class="qc1__tags">${tagsHtml(c, 'qc1__tag')}</span><span class="qc1__go" aria-hidden="true">${ICO.arr}</span></span>
  <span class="qc1__body">
    <span class="qc1__t">${t(q.name)}</span>
    <span class="qc1__d">${t(c.text)}</span>
    <span class="qc1__meta">${meta}</span>
  </span>
</a>`;
  return `<a class="qc1" href="${q.slug}.html" data-genre="${attr(c.genre || '')}" data-aud="${attr((c.audience || []).join(' '))}" data-place="${attr(c.place || '')}" data-reveal>
  <span class="qc1__img"><img ${pos(c.position)}src="${img(c.image)}" alt="" loading="lazy" decoding="async"><span class="qc1__tags">${tagsHtml(c, 'qc1__tag')}</span></span>
  <span class="qc1__body">
    <span class="qc1__t">${t(q.name)}</span>
    <span class="qc1__d">${t(c.text)}</span>
    <span class="qc1__meta">${m.dur ? `<span>${ICO.time}${t(m.dur)}</span>` : ''}${m.people ? `<span>${ICO.ppl}${m.people}</span>` : ''}</span>
    <span class="qc1__foot"><span class="qc1__price">${m.price ? t(m.price) : 'Цена по запросу'}</span><span class="qc1__go" aria-hidden="true">${ICO.arr}</span></span>
  </span>
</a>`;
}

// Вариант карточки 2 — «Афиша»: фото на всю карточку, текст поверх затемнения
export function questCard2(q) {
  const c = q.card || {}, m = cardMeta(q);
  return `<a class="qc2" href="${q.slug}.html" data-genre="${attr(c.genre || '')}" data-aud="${attr((c.audience || []).join(' '))}" data-place="${attr(c.place || '')}" data-reveal>
  <img ${pos(c.position)}src="${img(c.image)}" alt="" loading="lazy" decoding="async">
  <span class="qc2__tags">${tagsHtml(c, 'qc2__tag')}</span>
  <span class="qc2__body">
    <span class="qc2__t">${t(q.name)}</span>
    <span class="qc2__d">${t(c.text)}</span>
    <span class="qc2__foot"><span class="qc2__price">${m.price ? t(m.price) : ''}${m.dur ? `<i>${t(m.dur)}</i>` : ''}</span><span class="qc2__go">Подробнее ${ICO.arr}</span></span>
  </span>
</a>`;
}

// Афиша квеста (вариант главной «Кино»): обложка + название + ярлыки
export function questPoster(q) {
  const c = q.card || {}, cv = q.cover || {};
  return `<a class="qp" href="${q.slug}.html" data-genre="${attr(c.genre || '')}" data-aud="${attr((c.audience || []).join(' '))}" data-place="${attr(c.place || '')}">
  <img ${pos(cv.position || c.position)}src="${img(cv.image || c.image)}" alt="" loading="lazy" decoding="async">
  <span class="qp__tags">${(c.tags || []).map((x) => `<span>${t(x)}</span>`).join('')}</span>
  <span class="qp__t">${t(q.name)}</span>
  <span class="qp__d">${t(c.text)}</span>
</a>`;
}

// ---------- отзывы ----------
const reviewAlt = (r) => `Отзыв о выездном квесте «${r.quest}»`;
export function reviewsCarousel({ reviews }) {
  const figs = reviews.map((r) => {
    const im = `<img src="${img(r.image)}" alt="${attr(reviewAlt(r))}" loading="lazy" decoding="async">`;
    const media = r.video ? `<a class="rvs__vid" href="${attr(r.video)}" target="_blank" rel="noopener" aria-label="Смотреть видео-отзыв">${im}<i aria-hidden="true"></i></a>` : im;
    return `<figure class="rvs__c">${media}<figcaption><span>Отзыв о выездном квесте</span><span>«${t(r.quest)}»</span></figcaption></figure>`;
  }).join('');
  return `<section class="tb tb1148" data-carousel><div class="wrap"><div class="car">
<button class="car__prev" type="button" aria-label="Назад">${ARROW_L}</button>
<div class="car__track" tabindex="0">${figs}</div>
<button class="car__next" type="button" aria-label="Вперёд">${ARROW_R}</button>
</div></div></section>`;
}
export function reviewsHome({ reviews }, indent = '        ') {
  return reviews.map((r) => {
    const im = `<img src="${img(r.image)}" alt="${attr(reviewAlt(r))}" loading="lazy" decoding="async">`;
    const a = r.video
      ? `<a class="rvp__m rvp__vid" href="${attr(r.video)}" target="_blank" rel="noopener" aria-label="Смотреть видео-отзыв">${im}<i aria-hidden="true"></i></a>`
      : `<a class="rvp__m" href="${img(r.image)}" data-zoom aria-label="Открыть отзыв целиком">${im}</a>`;
    return `${indent}<figure class="rvp">${a}<figcaption><span>Отзыв о выездном квесте</span><b>«${t(r.quest)}»</b></figcaption></figure>`;
  }).join('\n');
}

// ---------- страница квеста ----------
export function renderQuest(q, ctx) {
  const cv = q.cover || {}, st = q.story || {}, f = q.facts || {};
  const bg = `background-image:${cv.gradient || DEFAULT_GRADIENT},url('${img(cv.image)}')${cv.position ? ';background-position:' + cv.position : ''}`;
  const tags = (cv.tags || []).map((x) => `<span class="tag tag--${x.color === 'purple' ? 1 : 0}">${t(x.text)}</span>`).join('');
  const tasks = (st.tasks || []).length
    ? `<h3>Игрокам предстоит:</h3><ol class="tasks">${st.tasks.map((x) => `<li><b>${t(x.action)}</b><span>${t(x.detail)}</span></li>`).join('')}</ol>` : '';
  const story = st.photo
    ? `<section class="tb tb489 story"><div class="wrap two"><div data-reveal=""><h2>Сюжет квеста</h2><img ${pos(st.position)}class="story__ph" src="${img(st.photo)}" alt="${attr(q.name)}" loading="lazy" decoding="async"></div><div class="tx" data-reveal=""><p>${t(st.text)}</p>${tasks}</div></div></section>`
    : `<section class="tb tb489"><div class="wrap two"><h2 data-reveal>Сюжет квеста</h2><div class="tx" data-reveal>${t(st.text)}${tasks}</div></div></section>`;
  const facts = [['Для кого квест? ', f.for_whom], ['Сколько человек может участвовать?', f.people], ['Сколько длится квест?', f.duration], ['Где провести квест?', f.place]]
    .map(([h, p], i) => `<li data-reveal><img src="${FACT_ICONS[i]}" alt="" width="60" height="60" loading="lazy"><h3>${h}</h3><p>${t(p)}</p></li>`).join('');
  const gallery = (q.gallery || []).map((g) => {
    const src = img(typeof g === 'string' ? g : g.image), p = typeof g === 'string' ? '' : g.position;
    const s = ctx.imageSize(src); const ar = s ? (s[0] / s[1]).toFixed(4) : '1.3333';
    return `<a class="gal__i" href="${src}" style="--ar:${ar}" data-zoom><img ${pos(p)}src="${src}" alt="Фото с квеста" loading="lazy" decoding="async"></a>`;
  }).join('');
  const tabs = q.tabs || [];
  const tabBtns = tabs.map((x, i) => `<button type="button" data-tab-btn="tab${i + 1}" aria-pressed="false">${t(x.label)}</button>`).join('');
  const tabBodies = tabs.map((x, i) => {
    const LBL = { dur: 'Длительность', loc: 'Где', price: 'Стоимость', age: 'Возраст' };
    const li = [['dur', x.duration], ['loc', x.place], ['price', x.price], ['age', x.age]].filter(([, v]) => v).map(([k, v]) => `<li class="i-${k}"><span class="k">${LBL[k]}</span><strong>${t(v)}</strong></li>`).join('');
    return `<div class="tz-tab tabw" data-tab="tab${i + 1}" hidden>
<section class="tb tb43"><div class="wrap tx"><ul>${li}</ul></div></section>
<section class="tb tb128"><div class="wrap"><h3>Что входит в стоимость?</h3><div class="tx"><ul>${(x.includes || []).map((y) => `<li>${t(y)}</li>`).join('')}</ul></div></div></section>
</div>`;
  }).join('\n');
  const NAME = t(q.name.toUpperCase()), name = t(q.name.toLowerCase());

  return `<main id="top">

<section class="cover" style="${bg}">
<div class="wrap cover__in" data-reveal=""><h1>${NAME}</h1><div class="cover__d">${t(cv.text)}</div><div class="tags">${tags}</div></div>
</section>
${story}
<section class="tb tb503"><div class="wrap"><ul class="feat">${facts}</ul></div></section>

<section class="tb tb1106"><div class="wrap"><h2 data-reveal>Как проходит квест?</h2><ol class="steps"><li data-reveal><b>1</b><h3>Собираемся и делимся на команды</h3><p>Всё начинается с дружного старта — формируем команды и слушаем пару слов от ведущего.</p></li><li data-reveal><b>2</b><h3>Получаем маршрут квеста</h3><p>У каждой команды — свой порядок локаций, чтобы не ждать и не мешать друг другу. А ещё так интереснее!</p></li><li data-reveal><b>3</b><h3>Идём по локациям</h3><p>В каждой локации — живой персонаж, атмосферный реквизит и задание, вплетенное в сюжет.</p></li><li data-reveal><b>4</b><h3>Возвращаемся в реальность</h3><p>Собираемся и подводим итоги: объявляем победителя или дружно отмечаем, что все — молодцы!</p></li></ol></div></section>
<section class="tb tb60"><div class="wrap"><h2 data-reveal>${t(q.gallery_title || 'фотографии с наших квестов')}</h2></div></section>
<section class="tb tb979"><div class="wrap"><div class="gal">${gallery}</div></div></section>
<section class="slant slant--why"><div class="wrap"><h2 data-reveal>Что важно знать <br>о квесте?</h2><ul class="why4" data-reveal><li><i class="dot dot--y" aria-hidden="true"></i><span>Создаём квесты под любой бюджет и на любой сюжет.</span></li><li><i class="dot dot--p" aria-hidden="true"></i><span>Знаем, чем удивить заядлых квестоманов, и как увлечь подростков.</span></li><li><i class="dot dot--p" aria-hidden="true"></i><span>В нашей команде талантливые сценаристы и креативные перфекционисты.</span></li><li><i class="dot dot--y" aria-hidden="true"></i><span>Уважаем ваши дедлайны. Работаем быстро. Приезжаем вовремя.</span></li></ul></div></section>
<section class="tb tb60"><div class="wrap"><h2 data-reveal><strong>отзывы наших клиентов</strong></h2></div></section>
${reviewsCarousel(ctx)}
<section class="tb tb60 tbprice"><div class="wrap"><h2 data-reveal><strong>СКОЛЬКО СТОИТ </strong><br/><strong>«${NAME}»?</strong></h2><p class=sub data-reveal>${t(q.price_subtitle)}</p></div></section>
<section class="tb tbtabs">${tabs.length > 1 ? '<p class="qtabs__hint">Выберите, для кого квест:</p>' : ''}<div class="qtabs" role="group" aria-label="Для кого квест">${tabBtns}</div></section>
${tabBodies}
<section class="slant slant--lead"><div class="wrap lead2"><h2 class="lead2__h" data-reveal>заказать квест <em>«${name}»:</em></h2><div class="lead2__b" data-reveal><form class="form lead2__form" data-lead novalidate><label class="vh" for="l2n">Ваше имя</label><input id="l2n" name="name" placeholder="Ваше имя" autocomplete="name" required><label class="vh" for="l2p">Телефон</label><input id="l2p" name="phone" type="tel" placeholder="+7 (000) 000-00-00" autocomplete="tel" required>${CONSENT}<button class="btn btn--call" type="submit">Жду звонка</button></form><p class="form__ok" hidden></p></div></div></section>
</main>`;
}

// ---------- кейсы (портфолио) ----------
// В тексте кейса: пустая строка — новый абзац, строки с «- » — список, **жирный**.
function richText(s) {
  const lines = String(s || '').split(/\r?\n/);
  let out = '', list = [];
  const flush = () => { if (list.length) { out += `<ul class="case__list">${list.map((x) => `<li>${t(x)}</li>`).join('')}</ul>`; list = []; } };
  lines.forEach((l, i) => {
    if (/^\s*[-–—•]\s+/.test(l)) { list.push(l.replace(/^\s*[-–—•]\s+/, '')); return; }
    if (list.length) { flush(); out += t(l); return; }
    out += (i && !out.endsWith('</ul>') ? '<br/>' : '') + t(l);
  });
  flush();
  return out;
}
const LBL = (s) => `<strong style="color: rgb(106, 72, 151);">${s}</strong>`;
export function casesBlock({ cases }) {
  const years = [...new Set(cases.map((c) => c.year))].sort((a, b) => b - a);
  let n = 0;
  return years.map((y, yi) => {
    const head = `<section class="tb tb61" data-year="${y}"><div class="wrap"><h2 data-reveal>${y}</h2></div></section>\n` + (yi ? '<div class="wrap hr" aria-hidden="true"></div>\n' : '');
    return head + cases.filter((c) => c.year === y).map((c) => {
      n++;
      const ph = (c.photos || []).map((p, i) => `<img ${pos(p.position)}src="${img(p.image)}" alt="${attr(c.title)} — фото ${i + 1}" loading="lazy" decoding="async">`).join('');
      const nav = (c.photos || []).length > 1 ? `<button class="car__prev" type="button" aria-label="Предыдущее фото">${ARROW_L}</button><button class="car__next" type="button" aria-label="Следующее фото">${ARROW_R}</button>` : '';
      const meta = [['Клиент: ', c.client, ''], ['Дата:', c.date, ' '], ['Количество игроков: ', c.players, ''], ['Место проведения:', c.place, ' ']]
        .filter(([, v]) => v).map(([l, v, sp]) => `${LBL(l)}${sp}${t(v)}<br/>`).join('');
      return `<section class="tb tb764" id="case${n}" data-case-year="${y}"><div class="wrap two two--case">
<div class="case__pics" data-carousel><div class="car"><div class="car__track case__track" tabindex="0">${ph}</div>${nav}</div></div>
<div class="case__tx" data-reveal><h3>${t(c.title)}</h3><div>${meta}<br/>${richText(c.text)}</div></div></div></section>`;
    }).join('\n');
  }).join('\n');
}

// ---------- вопросы и ответы (главная) ----------
// В ответе: пустая строка — новый абзац, строки с «- » — список, [текст](ссылка), **жирный**.
function paragraphs(s) {
  return String(s || '').split(/\r?\n\s*\r?\n/).map((b) => {
    const ls = b.split(/\r?\n/);
    if (ls.every((l) => /^\s*[-–—•]\s+/.test(l))) return `<ul>${ls.map((l) => `<li>${t(l.replace(/^\s*[-–—•]\s+/, ''))}</li>`).join('')}</ul>`;
    return `<p>${t(b)}</p>`;
  }).join('');
}
export function faqBlock({ faq }) {
  const half = Math.ceil(faq.length / 2), cols = [faq.slice(0, half), faq.slice(half)];
  const col = (items) => `        <div class="faq__col" data-reveal>\n${items.map((x) => `          <details><summary>${t(x.question)}</summary><div class="ans">${paragraphs(x.answer)}</div></details>`).join('\n')}\n        </div>`;
  const more = faq.length > 6 ? `\n      <button class="faq__more" type="button" onclick="this.closest('.faq').classList.add('is-all');this.remove()">Показать ещё ${faq.length - 6} ${plural(faq.length - 6, 'вопрос', 'вопроса', 'вопросов')}</button>` : '';
  return `<div class="faq__cols">\n${cols.map(col).join('\n')}\n      </div>${more}`;
}
function plural(n, a, b, c) { const x = n % 10, y = n % 100; return x === 1 && y !== 11 ? a : x >= 2 && x <= 4 && (y < 12 || y > 14) ? b : c; }

// ---------- команда («О нас») ----------
export function teamBlock({ team }) {
  return team.map((p) => `<div class="tc" data-reveal><img ${pos(p.position)}src="${img(p.photo)}" alt="" loading="lazy" decoding="async"><span class="tc__cap"><b>${t(p.name)}</b><span>${t(p.role)}</span></span></div>`).join('');
}
