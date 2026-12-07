/* Questern: движок Zero-блоков (геометрия Тильды по брейкпоинтам 1200/960/640/480/320) + общие скрипты страниц */
(function(){
  var root=document.documentElement,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BPS=[1200,960,640,480,320],FK=0.92;
  function bpIndex(w){return w>=1200?0:w>=960?1:w>=640?2:w>=480?3:4}
  function J(el,k){try{return JSON.parse(el.getAttribute(k))}catch(e){return null}}

  var blocks=[].slice.call(document.querySelectorAll('.tz')).map(function(sec){
    var cfg=J(sec,'data-tz')||{};
    return {el:sec,cfg:cfg,items:[].slice.call(sec.querySelectorAll(':scope>.te')).map(function(el){
      return {el:el,g:J(el,'data-g'),c:J(el,'data-c')||[],min:+el.getAttribute('data-min')||0,an:J(el,'data-an'),sbs:J(el,'data-sbs')}
    })};
  });
  var VW=0,VH=0,idx=0;
  /* плашка с формой, после которой сразу подвал: класс для тёмного низа без светлого клина */
  function markFooterBand(){blocks.forEach(function(b){b.el.classList.remove('tz--tofooter')});
    var vis=[].slice.call(document.querySelectorAll('main>*')).filter(function(e){return e.offsetParent!==null&&e.offsetHeight>0});
    var last=vis[vis.length-1];if(!last)return;var tz=last.classList.contains('tz')?last:[].slice.call(last.querySelectorAll('.tz')).pop();if(tz&&tz.querySelector('.te-form')&&tz.querySelector('.te-shape[data-sbs]'))tz.classList.add('tz--tofooter')}
  function layout(){
    VW=root.clientWidth;VH=window.innerHeight;idx=bpIndex(VW);
    blocks.forEach(function(b){
      if(b.el.offsetParent===null)return;
      var c=b.cfg,bp=BPS[idx],win=(c.up||[])[idx]==='window',s=win?VW/bp:1;
      var Hd=(c.h||[])[idx]||0,H=Hd*s;
      if(c.vh){H=Math.max(H,VH*c.vh/100)}
      var shift=c.va==='center'?(H-Hd*s)/2:c.va==='bottom'?(H-Hd*s):0;
      b.el.style.height=H+'px';b.s=s;
      /* до 640 px левый край текста блока ставим на поля страницы (20 px), правый — симметрично */
      b.m=null;if(VW<960||(!win&&(VW-bp)/2<20)){var m=1e9;b.items.forEach(function(it){var g=it.g[idx];if(!g)return;var cl=it.el.classList;if((cl.contains('te-text')||cl.contains('te-form')||cl.contains('te-formx'))&&g[2]>60&&g[1]>=0)m=Math.min(m,g[1])});if(m<bp/3)b.m=m}
      b.items.forEach(function(it){
        var g=it.g[idx],st=it.el.style;
        if(!g){st.display='none';return}st.display='';
        /* до 960 px вторая декоративная плашка, выезжающая справа, ложилась поверх текста — не показываем */
        if(VW<960&&it.el.classList.contains('te-shape')&&g[1]>bp*0.5&&g[2]>bp){st.display='none';return}
        var cc=it.c[idx]||['grid','left','px'],x;
        var l=g[1],w=g[2];
        /* «оконный» масштаб: по горизонтали держим поля страницы 20 px, иначе блоки съезжали на 3–8 px от остального контента */
        var isSh=it.el.classList.contains('te-shape')||it.el.classList.contains('te-image');
        /* большие фоновые плашки и маленькие значки не растягиваем по ширине: плашки — как в макете, значки остаются круглыми */
        var mp=b.m!=null&&!(isSh&&(w>bp*0.9||l<0||l+w>bp));
        var sh=mp?(VW-40)/(bp-2*b.m):1,keepW=mp&&isSh&&w<=80;
        if(mp){x=20+(l-b.m)*sh;if(Math.abs(x-20)<6)x=20;if(keepW)x+=(w*sh-w*(win?s:1))/2}else if(win){x=l*s}else if(cc[0]==='window'){x=cc[1]==='center'?l+(VW-bp)/2:cc[1]==='right'?l+(VW-bp):l;if(cc[2]==='%'){x=l*VW/bp;w=w*VW/bp}}
        else{x=l+(VW-bp)/2}
        st.left=x+'px';st.top=(g[0]*s+shift)+'px';st.width=(mp&&!keepW?w*sh:w*(win?s:1))+'px';
        if(mp&&!isSh){var cl0=it.el.classList,maxW=VW-20-x;if(parseFloat(st.width)>maxW)st.width=maxW+'px';
          if((cl0.contains('te-form')||cl0.contains('te-formx'))&&VW<960)st.width=Math.max(parseFloat(st.width),maxW)+'px'}
        /* фоновая плашка до 960 px тянется за правый край экрана, чтобы белый текст справа не оказался на светлом фоне */
        if(VW<960&&isSh&&!mp&&(w>bp*0.9||l<0)){var need=VW+200-x;if(parseFloat(st.width)<need)st.width=need+'px'}
        if(it.el.classList.contains('te-text')){st.height='auto'}else{st.height=(g[3]*s)+'px'}
        var tw=it.el.firstElementChild,isTxt=it.el.classList.contains('te-text');
        /* читаемость наборного текста: на телефоне не мельче 14 px, межстрочный не меньше 1,3 (заголовки не трогаем) */
        var body=isTxt&&tw&&!(+tw.style.fontWeight>=700)&&tw.style.textTransform!=='uppercase';
        /* текст по дизайн-системе: размер по роли (заголовок раздела / пункта / основной / мелкий), а не по размеру из макета Тильды */
        var lh=+(g[5]||1.2),fs=g[4]?Math.max(g[4]*s*FK,it.min):0,d0=it.g[0]&&it.g[0][4]||g[4]||0;
        if(isTxt&&g[4]){var cl=function(a,v,b){return Math.max(a,Math.min(b,v))};
          if(!body&&d0>=30){fs=cl(24,VW*.03,40);lh=1.1}
          else if(!body&&d0>=16){fs=cl(17,VW*.014,20);lh=1.25}
          else if(d0<=13){fs=13;lh=1.45}
          else {fs=15;lh=1.55}}
        if(fs)st.fontSize=fs+'px';
        if(tw&&isTxt)tw.style.lineHeight=lh;
        if(g[6]!=null)st.letterSpacing=(g[6]*s)+'px';
        if(g[7])it.el.firstElementChild&&(it.el.firstElementChild.style.textAlign=g[7]);
      });
      grow(b,s);
      /* наклонные тёмные ленты на всю ширину: вместо повёрнутой картинки (у которой на экране вылезали концы и срезы по краю секции)
         рисуем ровную полосу от края до края со скошенными верхом и низом */
      b.items.forEach(function(it){var g=it.g[idx];if(!g||!it.el.classList.contains('te-shape'))return;var tw=it.el.firstElementChild;if(!tw)return;
        var rot=tw.getAttribute('data-rot')||'',m=rot.match(/matrix\(([-\d.]+),\s*([-\d.]+)/);if(!m)return;
        var ww=parseFloat(it.el.style.width)||0,ll=parseFloat(it.el.style.left)||0;if(!(ww>VW*0.9&&ll<=0))return;
        var tan=(+m[2])/(+m[1]),h=parseFloat(it.el.style.height)||0,top=parseFloat(it.el.style.top)||0,H=parseFloat(b.el.style.height)||0;
        var sl=Math.min(Math.abs(tan)*VW,h*0.3,70),t0=Math.max(0,top-sl/2),hh=Math.min(H-t0,h+sl);
        it.conv=true;it.el.style.left='0px';it.el.style.width='100%';it.el.style.top=t0+'px';it.el.style.height=hh+'px';
        tw.style.transform='none';tw.style.opacity=1;tw.style.backgroundImage='none';tw.style.borderRadius='0';tw.style.backgroundColor='#313030';
        var p=tan>=0?'polygon(0 0,100% '+sl+'px,100% 100%,0 calc(100% - '+sl+'px))':'polygon(0 '+sl+'px,100% 0,100% calc(100% - '+sl+'px),0 100%)';
        tw.style.clipPath=p;tw.style.webkitClipPath=p;it.el.classList.add('an-run','te-slant');
        /* лента не выше содержимого: снизу ровно столько воздуха, сколько сверху */
        var ob=t0+hh,mb=0,other=0;b.items.forEach(function(C){if(C===it||C.el.style.display==='none'||!C.g[idx])return;var ct=parseFloat(C.el.style.top)||0,cb=ct+C.el.offsetHeight;if(ct>=t0&&ct<ob){mb=Math.max(mb,cb)}else if(cb>ob)other=1});
        if(mb>0){var nb=Math.min(ob,mb+sl+Math.max(32,sl*.8));if(nb<ob-8){it.el.style.height=(nb-t0)+'px';if(!other&&ob>=H-12)b.el.style.height=(H-(ob-nb))+'px'}}});
      if(b.el.hasAttribute('data-trim')&&VW<960){var top=b.el.getBoundingClientRect().top,mb=0;b.items.forEach(function(it){if(it.el.offsetParent===null||getComputedStyle(it.el).display==='none')return;var r=it.el.getBoundingClientRect();mb=Math.max(mb,r.bottom-top)});if(mb>0)b.el.style.height=(mb+48)+'px'}
    });
    markFooterBand();
    onScroll();
  }

  /* Если текст в нашем шрифте выше задуманного — раздвигаем блок, как Тильда с авто-высотой */
  function grow(b,s){
    var its=b.items.filter(function(it){return it.el.style.display!=='none'&&(!it.sbs||innerWidth<960)}).map(function(it){var g=it.g[idx];return {el:it.el,t:parseFloat(it.el.style.top)||0,l:parseFloat(it.el.style.left)||0,w:it.el.offsetWidth,h:g[3]*s,txt:it.el.classList.contains('te-text')||it.el.classList.contains('te-formx'),h0:g[3]*s}});
    /* маленькие значки (точки, иконки) слева/справа от текста двигаются вместе со своим текстом */
    its.forEach(function(C){C.t0=C.t});
    its.forEach(function(C){if(C.txt||C.w>70||C.h>70)return;var cy=C.t+C.h/2,best=null;
      its.forEach(function(T){if(!T.txt)return;if(cy<T.t-4||cy>T.t+T.h+4)return;var gx=Math.max(T.l-(C.l+C.w),C.l-(T.l+T.w));if(gx<-2||gx>60)return;if(!best||Math.abs(T.t-C.t)<Math.abs(best.t-C.t))best=T});
      C.att=best});
    var H=parseFloat(b.el.style.height)||0;
    function bottom(){var m=0;its.forEach(function(C){if(C.t<H+5)m=Math.max(m,C.t+C.h)});return m}
    var before=bottom(),gap=Math.max(0,H-before),added=0;
    its.sort(function(a,c){return a.t-c.t});
    its.forEach(function(T){if(!T.txt)return;var real=T.el.offsetHeight,d=real-T.h;if(d<=3)return;
      var bot=T.t+T.h;
      its.forEach(function(C){if(C===T)return;if(Math.min(C.l+C.w,T.l+T.w)-Math.max(C.l,T.l)<=4)return;
        if(C.t>=bot-2){C.t+=d;C.el.style.top=C.t+'px'}
        else if(!C.txt&&C.t<=T.t+2&&C.t+C.h>=bot-2){C.h+=d;C.el.style.height=C.h+'px'}
      });
      T.h=real;added+=d;
    });
    /* элементы, начинающиеся внутри нижней части текста, отодвигаем под текст */
    its.forEach(function(T){if(!T.txt)return;var real=T.el.offsetHeight,lim=T.t+real+4,first=null;if(real<=T.h0+2)return;
      its.forEach(function(C){if(C===T||C.t<T.t+T.h0-8||C.t>=lim)return;if(Math.min(C.l+C.w,T.l+T.w)-Math.max(C.l,T.l)<=4)return;if(!C.txt&&C.w*C.h>T.w*real*0.8)return;if(first===null||C.t<first)first=C.t});
      if(first!==null){var d=lim-first;its.forEach(function(C){if(C!==T&&C.t>=first-1&&Math.min(C.l+C.w,T.l+T.w)-Math.max(C.l,T.l)>4&&(C.txt||C.w*C.h<=T.w*real*0.8)){C.t+=d;C.el.style.top=C.t+'px'}});added+=d}
    });
    its.forEach(function(C){if(C.att){C.t=C.att.t+(C.t0-C.att.t0);C.el.style.top=C.t+'px'}});
    /* последняя страховка: два текста не должны налезать друг на друга — нижний сдвигаем под верхний */
    var txts=its.filter(function(C){return C.txt}).sort(function(a,c){return a.t-c.t});
    for(var i=0;i<txts.length;i++)for(var j=i+1;j<txts.length;j++){var A=txts[i],B=txts[j];if(Math.min(A.l+A.w,B.l+B.w)-Math.max(A.l,B.l)<=4)continue;
      var gp=(parseFloat(A.el.style.fontSize)||0)>=22?18:8,ab=A.t+A.el.offsetHeight;if(B.t<ab+gp-2&&B.t>A.t+2){var d=ab+gp-B.t,t0=B.t;its.forEach(function(C){if(C.t>=t0-1&&Math.min(C.l+C.w,B.l+B.w)-Math.max(C.l,B.l)>4){C.t+=d;C.el.style.top=C.t+'px'}});added+=d}}
    its.forEach(function(C){if(C.att){C.t=C.att.t+(C.t0-C.att.t0);C.el.style.top=C.t+'px'}});
    if(added>0){var nb=bottom();if(nb+gap>H)b.el.style.height=(nb+gap)+'px'}
    var H2=parseFloat(b.el.style.height)||0,mb=0;its.forEach(function(C){var bt=C.t+(C.txt?C.el.offsetHeight:C.h);if(bt>mb)mb=bt});
    if(mb>H2&&mb-H2<H2*0.25)b.el.style.height=(mb+16)+'px';
  }
  /* Пошаговые анимации Тильды (sbs): по скроллу — смещение/масштаб/поворот/прозрачность */
  function sbsState(st,s){return 'translate('+(st.mx*s)+'px,'+(st.my*s)+'px) scale('+st.sx+','+st.sy+') rotate('+st.ro+'deg)'}
  function lerp(a,b,t){return a+(b-a)*t}
  function scrollAnim(){
    var y=scrollY;
    blocks.forEach(function(b){
      b.items.forEach(function(it){
        if(!it.sbs||it.conv)return;var sb=it.sbs[idx]||it.sbs[0];if(!sb||sb.ev!=='scroll'||reduce)return;
        /* до 960 px тёмные плашки не выезжают по скроллу, а сразу стоят на месте: иначе белый текст на них какое-то время лежит на светлом фоне и не читается */
        if(innerWidth<960){apply(it,sb.st[sb.st.length-1],b.s);return}
        var r=b.el.getBoundingClientRect(),top=r.top+y+parseFloat(it.el.style.top||0);
        var start=top-VH*sb.trg+(sb.ofs||0);
        var d=y-start,steps=sb.st,acc=0,i=0;
        if(d<=0){apply(it,steps[0],b.s);return}
        for(i=1;i<steps.length;i++){var di=+steps[i].di||0;if(d<=acc+di){var t=di?(d-acc)/di:1;apply(it,mix(steps[i-1],steps[i],t),b.s);return}acc+=di}
        apply(it,steps[steps.length-1],b.s);
      });
    });
  }
  function mix(a,b,t){return {mx:lerp(+a.mx,+b.mx,t),my:lerp(+a.my,+b.my,t),sx:lerp(+a.sx,+b.sx,t),sy:lerp(+a.sy,+b.sy,t),ro:lerp(+a.ro,+b.ro,t),op:lerp(+a.op,+b.op,t)}}
  function apply(it,st,s){var w=it.el.querySelector('.tw')||it.el;w.style.transform=sbsState({mx:+st.mx,my:+st.my,sx:+st.sx,sy:+st.sy,ro:+st.ro},s||1)+' '+(w.getAttribute('data-rot')||'');w.style.opacity=st.op}

  /* Появление: fadein / fadeinup / down / left / right / zoomin / zoomout */
  var anims=[];blocks.forEach(function(b){b.items.forEach(function(it){if(it.an)anims.push(it)})});
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var el=e.target;el.classList.add('an-run');io.unobserve(el)}})},{rootMargin:'0px 0px -8% 0px'});
    anims.forEach(function(it){
      var a=it.an[idx]||it.an[0];if(!a)return;var w=it.el.querySelector('.tw')||it.el;
      var r=it.el.getBoundingClientRect();if(r.top<VH*0.92&&r.bottom>0)return;
      var dist=(+a.dist||100),tr='none';
      if(a.st==='fadeinup')tr='translateY('+dist+'px)';else if(a.st==='fadeindown')tr='translateY(-'+dist+'px)';
      else if(a.st==='fadeinleft')tr='translateX('+dist+'px)';else if(a.st==='fadeinright')tr='translateX(-'+dist+'px)';
      else if(a.st==='zoomin')tr='scale('+(a.sc||0.9)+')';else if(a.st==='zoomout')tr='scale('+(a.sc||1.1)+')';
      it.el.style.setProperty('--an-tr',tr);it.el.style.setProperty('--an-d',(+a.dur||1)+'s');it.el.style.setProperty('--an-dl',(+a.del||0)+'s');
      it.el.classList.add('an-pre');io.observe(it.el);
    });
  }

  /* Появление обычных блоков */
  var rv=[].slice.call(document.querySelectorAll('[data-reveal]'));
  if(!reduce&&'IntersectionObserver' in window){
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('run');e.target.classList.remove('pre');io2.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el){var r=el.getBoundingClientRect();if(r.top>innerHeight*0.94){el.classList.add('pre');io2.observe(el)}});
  }
  /* Вкладки (#tab1, #tab2…) */
  var tabs=[].slice.call(document.querySelectorAll('.tz-tab'));
  function showTab(n){tabs.forEach(function(t){t.hidden=t.getAttribute('data-tab')!==n});document.querySelectorAll('[data-tab-btn]').forEach(function(b){var on=b.getAttribute('data-tab-btn')===n;b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',on)});layout()}
  if(tabs.length){document.querySelectorAll('[data-tab-btn]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();showTab(b.getAttribute('data-tab-btn'))})});showTab(tabs[0].getAttribute('data-tab'))}

  /* Шапка, меню, окно связи, формы */
  var hdr=document.getElementById('hdr'),mnav=document.getElementById('mnav'),burger=document.getElementById('burger'),lastY=scrollY,queued=false;
  function setMenu(o){mnav.classList.toggle('open',o);document.documentElement.classList.toggle('is-locked',o||!document.getElementById('modal').hidden);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Закрыть меню':'Открыть меню');if(o)hdr.classList.remove('hide')}
  burger.addEventListener('click',function(){setMenu(!mnav.classList.contains('open'))});
  mnav.addEventListener('click',function(e){if(e.target.closest('a,button'))setMenu(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&mnav.classList.contains('open'))setMenu(false)});
  function tick(){queued=false;var y=scrollY,dy=y-lastY;if(Math.abs(dy)>4){if(mnav.classList.contains('open')||y<=100||dy<0)hdr.classList.remove('hide');else hdr.classList.add('hide');lastY=y}scrollAnim()}
  function onScroll(){if(!queued){queued=true;requestAnimationFrame(tick)}}
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',function(){clearTimeout(window.__rb);window.__rb=setTimeout(layout,80)});
  addEventListener('load',layout);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);

  var modal=document.getElementById('modal'),lastFocus=null;
  function open(e){if(e)e.preventDefault();lastFocus=document.activeElement;modal.hidden=false;setMenu(false);document.documentElement.classList.add('is-locked');document.getElementById('m-name').focus()}
  function close(){if(modal.hidden||modal.classList.contains('closing'))return;modal.classList.add('closing');setTimeout(function(){modal.classList.remove('closing');modal.hidden=true;document.documentElement.classList.remove('is-locked');if(lastFocus&&lastFocus.focus)lastFocus.focus()},reduce?0:200)}
  document.querySelectorAll('[data-open-modal]').forEach(function(b){b.addEventListener('click',open)});
  document.getElementById('modalClose').addEventListener('click',close);
  /* фокус не уходит из открытого окна на страницу под ним */
  modal.addEventListener('keydown',function(e){if(e.key!=='Tab')return;var f=[].slice.call(modal.querySelectorAll('a[href],button:not([disabled]),input,textarea,select')).filter(function(x){return x.offsetParent});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
  /* сообщения форм зачитываются скринридером */
  document.querySelectorAll('.form__ok').forEach(function(o){o.setAttribute('role','status');o.setAttribute('aria-live','polite')});
  modal.addEventListener('click',function(e){if(e.target===modal)close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal.hidden)close()});
  var LEAD_URL=window.QUESTERN_LEAD_URL||'';
function sendLead(f,ok,name,phone){if(!LEAD_URL){ok.textContent='Это превью: заявка не отправлена. Отправка в Telegram-бот включится после подключения.';return}var b=f.querySelector('[type=submit]');if(b)b.disabled=true;ok.textContent='Отправляем…';fetch(LEAD_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name,phone:f.elements.phone.value,page:location.pathname.split('/').pop()||'index.html',form:f.id||f.getAttribute('data-form')||'form',consent:true,consent_version:'2026-12-07',ts:new Date().toISOString()})}).then(function(r){if(!r.ok)throw 0;ok.textContent='Спасибо! Заявка отправлена — скоро перезвоним.';f.reset()}).catch(function(){ok.textContent='Не получилось отправить. Позвоните нам: +7 (962) 943 56 19.'}).then(function(){if(b)b.disabled=false})}
document.querySelectorAll('form[data-lead]').forEach(function(f){
    var ok=f.parentNode.querySelector('.form__ok');
    f.addEventListener('submit',function(e){
      e.preventDefault();var name=f.elements.name.value.trim(),phone=f.elements.phone.value.replace(/\D/g,'');ok.hidden=false;
      if(!name){ok.textContent='Укажите, как к вам обращаться.';f.elements.name.focus();return}
      if(phone.length<10){ok.textContent='Проверьте номер телефона: нужно 10–11 цифр.';f.elements.phone.focus();return}if(f.elements.consent&&!f.elements.consent.checked){ok.textContent='Отметьте согласие на обработку персональных данных — без него мы не можем принять заявку.';f.elements.consent.focus();return}
      sendLead(f,ok,name,phone);
    });
  });
  /* Аккордеоны и карусели из обычных блоков */
  document.querySelectorAll('[data-carousel]').forEach(function(w){
    var tr=w.querySelector('.car__track'),pv=w.querySelector('.car__prev'),nx=w.querySelector('.car__next');if(!tr)return;
    function step(){var c=tr.children[0];return c?c.getBoundingClientRect().width+16:300}
    function upd(){if(pv)pv.disabled=tr.scrollLeft<4;if(nx)nx.disabled=tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-4}
    pv&&pv.addEventListener('click',function(){tr.scrollBy({left:-step(),behavior:'smooth'})});
    nx&&nx.addEventListener('click',function(){tr.scrollBy({left:step(),behavior:'smooth'})});
    tr.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
  });
  /* Портфолио: фильтр по годам */
  var yf=document.getElementById('yfilter');
  if(yf){var cs=[].slice.call(document.querySelectorAll('[data-case-year]')),ys=[];cs.forEach(function(c){var y=c.getAttribute('data-case-year');if(y&&ys.indexOf(y)<0)ys.push(y)});ys.sort().reverse();
    ['Все'].concat(ys).forEach(function(y,i){var b=document.createElement('button');b.type='button';b.textContent=y;b.setAttribute('aria-pressed',i===0);b.addEventListener('click',function(){[].forEach.call(yf.children,function(x){x.setAttribute('aria-pressed',x===b)});var all=y==='Все';cs.forEach(function(c){c.hidden=!all&&c.getAttribute('data-case-year')!==y});document.querySelectorAll('.tb61,.hr').forEach(function(h){h.hidden=!all})});yf.appendChild(b)});}
  /* Фото-галерея: просмотр поверх страницы вместо перехода на файл картинки */
  var gl=[].slice.call(document.querySelectorAll('a[data-zoom]'));
  if(gl.length){var lb=document.createElement('div');lb.className='lb';lb.hidden=true;lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Фото');
    lb.innerHTML='<img alt=""><button class="lb__x" type="button" aria-label="Закрыть">×</button><button class="lb__p" type="button" aria-label="Предыдущее фото">‹</button><button class="lb__n" type="button" aria-label="Следующее фото">›</button>';document.body.appendChild(lb);
    var li=0,lim=lb.querySelector('img');function show(i){li=(i+gl.length)%gl.length;lim.src=gl[li].getAttribute('href');lb.hidden=false}
    function hide(){lb.hidden=true}
    gl.forEach(function(a,i){a.addEventListener('click',function(e){e.preventDefault();show(i)})});
    lb.querySelector('.lb__x').addEventListener('click',hide);lb.querySelector('.lb__p').addEventListener('click',function(){show(li-1)});lb.querySelector('.lb__n').addEventListener('click',function(){show(li+1)});
    lb.addEventListener('click',function(e){if(e.target===lb)hide()});
    addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')hide();if(e.key==='ArrowLeft')show(li-1);if(e.key==='ArrowRight')show(li+1)});}
  layout();
})();

/* галерея: выравниваем последний ряд по ширине */
(function(){
  function fix(){
    if(innerWidth<768)return;
    document.querySelectorAll('.gal').forEach(function(g){
      var it=[].slice.call(g.querySelectorAll('.gal__i'));
      it.forEach(function(e){e.classList.remove('is-last');e.style.flexBasis='';e.style.flexGrow=''});g.classList.remove('gal--fill');
      if(it.length<3)return;
      var lastTop=it[it.length-1].offsetTop,row=it.filter(function(e){return e.offsetTop===lastTop});
      var prev=it.filter(function(e){return e.offsetTop<lastTop});if(!prev.length)return;
      var used=row.reduce(function(a,e){return a+e.offsetWidth},0);
      if(used<g.clientWidth*.75){
        /* сначала пробуем подтянуть «сирот» в предыдущий ряд */
        var pTop=prev[prev.length-1].offsetTop,pr=prev.filter(function(e){return e.offsetTop===pTop}),grp=pr.concat(row);
        var cw=g.clientWidth,gap=10,need=grp.reduce(function(a,e){return a+e.offsetWidth},0);
        var k=(cw-gap*(grp.length-1))/need;
        if(k>.6){var ws=grp.map(function(e){return e.offsetWidth});grp.forEach(function(e,i){e.style.flexBasis=Math.floor(ws[i]*k-1)+'px';e.style.flexGrow='1'});
          if(it[it.length-1].offsetTop===pTop)return;grp.forEach(function(e){e.style.flexBasis='';e.style.flexGrow=''})}
        var ph=prev[prev.length-1].offsetHeight;
        g.style.setProperty('--rowh',Math.min(ph,320)+'px');g.classList.add('gal--fill');
        row.forEach(function(e){e.classList.add('is-last')});
      }
    });
  }
  function later(){setTimeout(fix,60);setTimeout(fix,600)}if(document.readyState==='complete')later();else addEventListener('load',later);if(document.fonts)document.fonts.ready.then(later);var t;addEventListener('resize',function(){clearTimeout(t);t=setTimeout(fix,150)});
})();
