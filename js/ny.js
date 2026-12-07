/* Новогодняя тема Questern: гирлянда под шапкой + снег.
   Сама выключается после 15 января. Чтобы убрать раньше — удалить строку <script src="js/ny.js"> из страниц
   или добавить ?ny=0 к адресу для проверки. */
(function () {
  var d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  var season = (m === 12 && day >= 1) || (m === 1 && day <= 15);
  var q = location.search;
  if (/[?&]ny=0/.test(q)) return;
  if (!season && !/[?&]ny=1/.test(q)) return;

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = document.createElement('style');
  css.textContent =
    '.ny-garland{position:absolute;left:0;right:0;top:calc(100% - 3px);height:46px;pointer-events:none;overflow:visible;z-index:1;transition:opacity .3s}' +
    '.ny-garland svg{display:block;width:100%;overflow:visible}' +
    '.ny-glow{animation:nyGlow 3s ease-in-out infinite}.ny-bulb{animation:nyBulb 3s ease-in-out infinite}' +
    '@keyframes nyGlow{0%,100%{opacity:.75}50%{opacity:.1}}' +
    '@keyframes nyBulb{0%,100%{filter:brightness(1.15)}50%{filter:brightness(.6)}}' +
    '.ny-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:45;-webkit-mask-image:linear-gradient(#000 35%,transparent 85%);mask-image:linear-gradient(#000 35%,transparent 85%);transition:opacity .4s}' +
    '@media (prefers-reduced-motion:reduce){.ny-glow,.ny-bulb{animation:none}}' +
    '.hdr.hide .ny-garland{opacity:0}';
  document.head.appendChild(css);

  /* ——— гирлянда: провод провисает дугами, на нём классические лампочки-«капли» ——— */
  var hdr = document.getElementById('hdr') || document.querySelector('.hdr');
  var COLORS = ['#FF3B3B', '#FFC22E', '#2FD06B', '#3AA0FF', '#FF7AD9'];
  function garland() {
    if (!hdr) return;
    var old = hdr.querySelector('.ny-garland'); if (old) old.remove();
    var W = hdr.clientWidth, mob = W < 640, seg = mob ? 90 : 140, sag = mob ? 9 : 16, per = mob ? 3 : 4, H = 46, ns = 'http://www.w3.org/2000/svg';
    var n = Math.ceil(W / seg) + 1, off = -((n * seg - W) / 2);
    var wrap = document.createElement('div'); wrap.className = 'ny-garland'; wrap.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('height', H);
    svg.innerHTML = '<defs><filter id="nyBl" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="4"/></filter>' +
      '<radialGradient id="nyHi" cx=".35" cy=".3" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".4" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
    var d = '', bulbs = '';
    for (var i = 0; i < n; i++) {
      var x0 = off + i * seg, x1 = x0 + seg, cx = x0 + seg / 2, y0 = 2, cy = y0 + sag * 2;
      d += (i ? '' : 'M' + x0 + ' ' + y0) + ' Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y0;
      for (var k = 0; k < per; k++) {
        var t = (k + .5) / per, it = 1 - t;
        var x = it * it * x0 + 2 * it * t * cx + t * t * x1, y = it * it * y0 + 2 * it * t * cy + t * t * y0;
        var dx = 2 * it * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * it * (cy - y0) + 2 * t * (y0 - cy);
        var ang = Math.atan2(dy, dx) * 180 / Math.PI * .6, idx = i * per + k, c = COLORS[idx % COLORS.length], del = (-(idx * 0.37) % 3).toFixed(2);
        bulbs += '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')' + (mob ? ' scale(.8)' : '') + '">' +
          '<circle class="ny-glow" cx="0" cy="13" r="10" fill="' + c + '" filter="url(#nyBl)" style="animation-delay:' + del + 's"/>' +
          '<rect x="-3" y="0" width="6" height="5" rx="1.2" fill="#2E4A37"/>' +
          '<path class="ny-bulb" d="M-4.6 5 C-6.5 9.5 -6.5 15 -3.2 19.5 Q0 23 3.2 19.5 C6.5 15 6.5 9.5 4.6 5 Z" fill="' + c + '" style="animation-delay:' + del + 's"/>' +
          '<path d="M-4.6 5 C-6.5 9.5 -6.5 15 -3.2 19.5 Q0 23 3.2 19.5 C6.5 15 6.5 9.5 4.6 5 Z" fill="url(#nyHi)"/></g>';
      }
    }
    svg.innerHTML += '<path d="' + d + '" fill="none" stroke="#1F3A2A" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#3E6B4F" stroke-width="1" stroke-dasharray="3 4" stroke-linecap="round"/>' + bulbs;
    wrap.appendChild(svg); hdr.appendChild(wrap);
  }
  garland();
  /* гирлянда видна только наверху страницы: при чтении лампочки не висят поверх текста */
  function gtop(){var g=hdr&&hdr.querySelector('.ny-garland');if(g)g.style.opacity=scrollY>60?'0':'1'}
  addEventListener('scroll',gtop,{passive:true});gtop();
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function(){garland();gtop()}, 150); });

  /* ——— снег: только на первом экране и только поверх тёмных обложек.
     На светлых страницах белые точки выглядят как грязь, а при чтении мешают тексту. ——— */
  if (reduce) return;
  if (document.body.classList.contains('plain-top') || document.querySelector('.hxa-hero') || /home-variants/.test(location.pathname)) return;
  var cv = document.createElement('canvas'); cv.className = 'ny-snow'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d'), W, H, dpr, flakes = [];
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.min(90, Math.round(W * H / 16000));
    while (flakes.length < want) flakes.push(mk(true));
    flakes.length = want;
  }
  function mk(any) {
    var r = 1.2 + Math.random() * 2.6;
    return { x: Math.random() * W, y: any ? Math.random() * H : -10, r: r, vy: .25 + r * .18 + Math.random() * .25, a: Math.random() * 6.28, va: .004 + Math.random() * .01, sw: .3 + Math.random() * .8 };
  }
  size(); addEventListener('resize', size);
  function fade(){var o=Math.max(0,1-scrollY/(innerHeight*.6));cv.style.opacity=o.toFixed(2);var was=run;run=o>0&&!document.hidden;if(run&&!was){last=performance.now();requestAnimationFrame(tick)}}
  addEventListener('scroll',fade,{passive:true});
  var last = performance.now(), run = true;
  document.addEventListener('visibilitychange', function () { run = !document.hidden; if (run) { last = performance.now(); requestAnimationFrame(tick); } });
  function tick(now) {
    if (!run) return;
    if (document.documentElement.classList.contains('intro-on')) { last = now; requestAnimationFrame(tick); return; }
    var dt = Math.min(50, now - last) / 16.7; last = now;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.a += f.va * dt; f.y += f.vy * dt; f.x += Math.sin(f.a) * f.sw * dt * .6;
      if (f.y > H + 10 || f.x < -10 || f.x > W + 10) { flakes[i] = mk(false); continue; }
      /* белая снежинка с лёгкой голубоватой тенью — видна и на тёмном, и на светлом фоне */
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.shadowColor = 'rgba(90,110,150,.45)'; ctx.shadowBlur = 3; ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  fade();
  requestAnimationFrame(tick);
})();
