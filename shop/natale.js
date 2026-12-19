/* Pandoora Shop — tema natalizio (dicembre → 7 gennaio).
   Caricato da /shop/shop.js solo nel periodo delle feste: dopo l'Epifania sparisce da solo.
   Anteprima fuori periodo: aggiungere ?natale=1 all'indirizzo (?natale=0 lo spegne).
   Contiene: neve leggera, luci sotto l'header, cappellino sul logo, palline appese (home),
   saluto "Buone Feste" nell'hero, fiocchi nel nastro scorrevole, stelle nel footer,
   effetto festa quando si aggiunge al carrello. Rispetta "riduci movimento". */
(function () {
  'use strict';
  if (window.__pdXmas) return; window.__pdXmas = 1;
  var d = document, html = d.documentElement, body = d.body;
  if (!body) { d.addEventListener('DOMContentLoaded', function () { window.__pdXmas = 0; var s = d.createElement('script'); s.src = d.currentScript ? d.currentScript.src : '/shop/natale.js'; d.head.appendChild(s); }); return; }
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DESK = matchMedia('(min-width: 901px)').matches;
  var lang = (html.lang || 'it').slice(0, 2).toLowerCase();

  var GREET = { it: 'Buone Feste', en: "Season's Greetings", de: 'Frohe Festtage', fr: 'Joyeuses fêtes', es: 'Felices fiestas', pt: 'Boas festas', nl: 'Fijne feestdagen', pl: 'Wesołych Świąt', cs: 'Veselé svátky', sk: 'Veselé sviatky', sl: 'Vesele praznike', hr: 'Sretni blagdani', hu: 'Kellemes ünnepeket', ro: 'Sărbători fericite', bg: 'Весели празници', el: 'Καλές γιορτές', sq: 'Gëzuar festat', sr: 'Srećni praznici', tr: 'Mutlu yıllar', zh: '节日快乐', ar: 'أعياد سعيدة', da: 'Glædelig jul', sv: 'God jul', no: 'God jul', fi: 'Hyvää joulua', et: 'Häid pühi', lt: 'Linksmų švenčių', lv: 'Priecīgus svētkus' };
  var SNOW = { it: 'Neve: attiva / disattiva', en: 'Snow: on / off', de: 'Schnee: an / aus', fr: 'Neige : oui / non', es: 'Nieve: sí / no' };
  var greet = GREET[lang] || GREET.en;

  /* ---------------- stile ---------------- */
  var css = [
    /* luci */
    '.xm-lights{position:absolute;left:0;right:0;top:100%;height:14px;transition:opacity .3s;pointer-events:none;z-index:2;overflow-x:clip;overflow-y:visible}',
    '.xm-lights svg{position:absolute;left:0;top:0;width:100%;height:14px;overflow:visible}',
    '.xm-lights path{fill:none;stroke:#3b4250;stroke-width:1.3;opacity:.75}',
    'html.xm-scrolled .xm-lights{opacity:0;visibility:hidden}','.xm-b{position:absolute;width:4px;height:6px;margin-left:-2px;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:var(--c);box-shadow:0 0 7px 2px var(--g);animation:xmTw var(--t,2.6s) ease-in-out infinite;animation-delay:var(--dl);transform-origin:50% -3px}',
    '.xm-b::before{content:"";position:absolute;left:.5px;top:-2px;width:3px;height:2px;border-radius:1px;background:#4a505b}',
    '@keyframes xmTw{0%,100%{opacity:1;box-shadow:0 0 8px 2px var(--g)}50%{opacity:.5;box-shadow:0 0 1px 0 var(--g)}}',
    /* cappellino sul logo */
    '.s-logo{position:relative}',
    '.xm-hat{position:absolute;width:28px;height:24px;pointer-events:none;transform:rotate(18deg);transform-origin:20% 90%;z-index:3;filter:drop-shadow(0 2px 2px rgba(13,21,36,.25));animation:xmHat 4.5s ease-in-out infinite}',
    '.xm-hat .pom{transform-box:fill-box;transform-origin:50% 0;animation:xmPom 4.5s ease-in-out infinite}',
    '@keyframes xmHat{0%,100%{transform:rotate(18deg)}50%{transform:rotate(23deg)}}',
    '@keyframes xmPom{0%,100%{transform:translateY(0)}50%{transform:translateY(1.5px)}}',
    /* palline appese (home, desktop) */
    '.xm-orn{position:absolute;top:100%;right:clamp(24px,5vw,90px);height:0;display:flex;gap:26px;z-index:3;transition:opacity .5s,transform .6s cubic-bezier(.16,1,.3,1)}',
    'html.xm-scrolled .xm-orn{opacity:0;transform:translateY(-30px);pointer-events:none}',
    '.xm-o{position:relative;display:block;width:var(--w);transform-origin:50% 0;animation:xmSw var(--s) ease-in-out infinite;animation-delay:var(--dl);cursor:pointer;background:none;border:0;padding:0}',
    '.xm-o::before{content:"";display:block;width:1px;height:var(--l);margin:0 auto;background:linear-gradient(#8a6a38,#c8a56e)}',
    '.xm-o svg{display:block;width:var(--w);height:auto;filter:drop-shadow(0 8px 10px rgba(13,21,36,.25))}',
    '.xm-o.hit{animation:xmHit .9s cubic-bezier(.34,1.56,.64,1)}',
    '@keyframes xmSw{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}',
    '@keyframes xmHit{0%{transform:rotate(0)}20%{transform:rotate(16deg)}45%{transform:rotate(-11deg)}70%{transform:rotate(6deg)}100%{transform:rotate(0)}}',
    /* saluto nell'hero */
    '.xm-chip{display:inline-flex;align-items:center;gap:8px;width:max-content;margin:0 0 14px;padding:6px 14px 6px 8px;border-radius:999px;background:rgba(255,255,255,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(200,165,110,.55);font:700 12.5px/1 var(--body,system-ui);letter-spacing:.4px;color:var(--ink,#0d1524);box-shadow:0 10px 24px -14px rgba(13,21,36,.4);opacity:0;transform:translateY(8px);animation:xmIn .9s cubic-bezier(.16,1,.3,1) 1.2s forwards;position:relative;overflow:hidden}',
    '.xm-chip svg{width:26px;height:26px;flex-shrink:0}',
    '.xm-chip::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 35%,rgba(200,165,110,.35) 50%,transparent 65%);transform:translateX(-120%);animation:xmShine 5.5s ease-in-out 2.4s infinite}',
    '@keyframes xmIn{to{opacity:1;transform:none}}',
    '@keyframes xmShine{0%{transform:translateX(-120%)}40%,100%{transform:translateX(120%)}}',
    /* fiocchi di neve nel nastro scorrevole */
    '.s-marq .mq-track i{border-radius:0;-webkit-mask:var(--xm-flake) center/contain no-repeat;mask:var(--xm-flake) center/contain no-repeat;animation:xmSpin 9s linear infinite}',
    '@keyframes xmSpin{to{transform:rotate(360deg)}}',
    /* stelle nel footer */
    '.xm-stars{position:absolute;inset:0;pointer-events:none;z-index:0}',
    '.xm-stars i{position:absolute;width:var(--z);height:var(--z);border-radius:50%;background:#fff;opacity:.15;animation:xmStar var(--t) ease-in-out infinite;animation-delay:var(--dl)}',
    '@keyframes xmStar{0%,100%{opacity:.12}50%{opacity:.75;box-shadow:0 0 6px 1px rgba(255,255,255,.5)}}',
    '.pf>*:not(.xm-stars){position:relative;z-index:1}',
    /* neve */
    '.xm-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:58;transition:opacity .8s}',
    'html.xm-nosnow .xm-snow,html.xm-scrolled .xm-snow{opacity:0}',
    '.xm-tog{position:fixed;left:18px;bottom:80px;z-index:80;width:42px;height:42px;border-radius:50%;border:1px solid var(--line,#e3e1dc);background:rgba(255,255,255,.92);backdrop-filter:blur(8px);color:var(--ink,#0d1524);display:grid;place-items:center;cursor:pointer;box-shadow:0 10px 24px -12px rgba(13,21,36,.35);transition:transform .3s cubic-bezier(.34,1.56,.64,1),background .3s,color .3s}',
    '.xm-tog:hover{transform:scale(1.08) rotate(30deg)}',
    '.xm-tog svg{width:20px;height:20px}',
    'html.xm-nosnow .xm-tog{color:#9aa0a8}',
    'html.xm-nosnow .xm-tog::after{content:"";position:absolute;width:24px;height:1.5px;background:currentColor;transform:rotate(-45deg)}',
    /* festa al carrello */
    '.xm-p{position:fixed;z-index:400;pointer-events:none;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;background:var(--c);-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}',
    '.xm-jingle svg{animation:xmJ .7s cubic-bezier(.34,1.56,.64,1)}',
    '@keyframes xmJ{0%{transform:rotate(0)}20%{transform:rotate(-18deg) scale(1.15)}45%{transform:rotate(14deg)}70%{transform:rotate(-7deg)}100%{transform:none}}',
    '@media (max-width:900px){.xm-tog{display:none}.xm-hat{width:22px;height:19px}}',
    '@media (prefers-reduced-motion:reduce){.xm-b,.xm-hat,.xm-hat .pom,.xm-o,.xm-chip::after,.s-marq .mq-track i,.xm-stars i{animation:none!important}.xm-chip{opacity:1;transform:none;animation:none}}',
    '@media print{.xm-lights,.xm-hat,.xm-orn,.xm-snow,.xm-tog,.xm-stars{display:none!important}}'
  ].join('');
  var FLAKE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round'%3E%3Cpath d='M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2M3.6 10.4l3.1-1.1-.6-3.2M20.4 13.6l-3.1 1.1.6 3.2M3.6 13.6l3.1 1.1-.6 3.2M20.4 10.4l-3.1-1.1.6-3.2'/%3E%3C/svg%3E\")";
  var STAR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z'/%3E%3C/svg%3E\")";
  var st = d.createElement('style'); st.id = 'pd-natale'; st.textContent = css; d.head.appendChild(st);
  html.style.setProperty('--xm-flake', FLAKE);
  html.classList.add('xm');

  var COLORS = [['#d8473a', 'rgba(232,80,60,.85)'], ['#e9c27a', 'rgba(240,200,120,.9)'], ['#3f8a5e', 'rgba(80,170,110,.8)'], ['#fff4dc', 'rgba(255,236,190,.95)']];
  var head = d.querySelector('.s-head');

  /* ---------------- luci sotto l'header ---------------- */
  if (head && DESK) {
    var lights = d.createElement('div'); lights.className = 'xm-lights'; lights.setAttribute('aria-hidden', 'true');
    head.appendChild(lights);
    var drawLights = function () {
      var w = head.clientWidth, seg = w < 700 ? 84 : 118, n = Math.ceil(w / seg), y0 = 0, yc = 9, p = 'M0 ' + y0, h = '';
      var k = 0;
      for (var i = 0; i < n; i++) {
        var x = i * seg;
        p += ' Q' + (x + seg / 2) + ' ' + yc + ' ' + (x + seg) + ' ' + y0;
        [0.22, 0.5, 0.78].forEach(function (t) {
          var bx = x + seg * t, by = y0 + 2 * t * (1 - t) * (yc - y0);
          var c = COLORS[k % COLORS.length]; k++;
          h += '<i class="xm-b" style="left:' + bx.toFixed(1) + 'px;top:' + (by + 2).toFixed(1) + 'px;--c:' + c[0] + ';--g:' + c[1] + ';--dl:' + (-Math.random() * 3).toFixed(2) + 's;--t:' + (2.2 + Math.random() * 1.6).toFixed(2) + 's"></i>';
        });
      }
      lights.innerHTML = '<svg aria-hidden="true"><path d="' + p + '"/></svg>' + h;
    };
    drawLights();
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { drawLights(); placeHat(); }, 200); });
  }

  var onSc = function () { html.classList.toggle('xm-scrolled', (scrollY || 0) > 60); };
  addEventListener('scroll', onSc, { passive: true }); onSc();

  /* ---------------- cappellino sul logo ---------------- */
  var logo = d.querySelector('.s-logo'), badge = logo && logo.querySelector('b'), hat;
  function placeHat() {
    if (!hat || !badge) return;
    hat.style.left = (badge.offsetLeft + badge.offsetWidth - (DESK ? 17 : 14)) + 'px';
    hat.style.top = (badge.offsetTop - (DESK ? 15 : 12)) + 'px';
  }
  if (badge) {
    hat = d.createElement('span'); hat.className = 'xm-hat'; hat.setAttribute('aria-hidden', 'true');
    hat.innerHTML = '<svg viewBox="0 0 28 24" width="100%" height="100%"><path d="M4 19C5 11 9 4 16 3c4-.6 7 2 8 6-2-1.5-4-1.8-5.5-.5C17 10 16.5 14 17 19z" fill="#c0392b"/><path d="M16 3c4-.6 7 2 8 6-1.2-.9-2.6-1.4-3.8-1.2C19 5.6 17.8 4 16 3z" fill="#9f2a1e"/><rect x="2" y="17.5" width="17" height="5" rx="2.5" fill="#fbfaf7"/><circle class="pom" cx="24.2" cy="10" r="2.8" fill="#fbfaf7"/></svg>';
    logo.appendChild(hat); placeHat();
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(placeHat);
    addEventListener('load', placeHat);
  }

  /* ---------------- palline appese (solo home, desktop) ---------------- */
  var isHome = body.getAttribute('data-page') === 'home';
  if (head && isHome && matchMedia('(min-width: 1100px)').matches) {
    var ball = function (id, c1, c2, band) {
      return '<svg viewBox="0 0 40 46" aria-hidden="true"><defs><radialGradient id="' + id + '" cx="35%" cy="38%" r="70%"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient></defs>' +
        '<rect x="15" y="0" width="10" height="7" rx="1.5" fill="#c8a56e"/><rect x="15" y="5" width="10" height="2" fill="#8a6a38"/>' +
        '<circle cx="20" cy="26" r="19" fill="url(#' + id + ')"/>' +
        (band ? '<path d="M1.6 24c6 4 30.8 4 36.8 0" stroke="' + band + '" stroke-width="2.4" fill="none"/><path d="M2.2 30c6 3.6 29.6 3.6 35.6 0" stroke="' + band + '" stroke-width="1" fill="none" opacity=".7"/>' : '') +
        '<ellipse cx="13" cy="18" rx="4.5" ry="7" transform="rotate(30 13 18)" fill="#fff" opacity=".35"/></svg>';
    };
    var orn = d.createElement('div'); orn.className = 'xm-orn';
    var defs = [
      { w: 34, l: 42, s: '5.2s', dl: '-1s', svg: ball('xmg1', '#e2604f', '#8e2318', '#e9c27a') },
      { w: 26, l: 86, s: '4.4s', dl: '-2.6s', svg: ball('xmg2', '#ead19e', '#a07a3c', '') },
      { w: 30, l: 58, s: '5.8s', dl: '-.4s', svg: ball('xmg3', '#2b3a5c', '#0d1524', '#c8a56e') }
    ];
    defs.forEach(function (o) {
      var b = d.createElement('button'); b.type = 'button'; b.className = 'xm-o'; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true');
      b.style.cssText = '--w:' + o.w + 'px;--l:' + o.l + 'px;--s:' + o.s + ';--dl:' + o.dl;
      b.innerHTML = o.svg;
      b.addEventListener('click', function () { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); var r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.bottom - o.w / 2, 10); });
      b.addEventListener('animationend', function (e) { if (e.animationName === 'xmHit') b.classList.remove('hit'); });
      orn.appendChild(b);
    });
    head.appendChild(orn);
  }

  /* ---------------- saluto nell'hero ---------------- */
  var kick = d.querySelector('.dj-copy .s-kick') || d.querySelector('main .s-kick');
  if (kick && isHome) {
    var chip = d.createElement('span'); chip.className = 'xm-chip';
    if (lang === 'ar') chip.dir = 'rtl';
    chip.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 13C9 9 5 9 3 10c1 1 1 3 0 4 2 0 3 1 3 3 1-1 3-1 4 0 0-2 1-3 2-4z" fill="#3f7d55"/><path d="M12 13c3-4 7-4 9-3-1 1-1 3 0 4-2 0-3 1-3 3-1-1-3-1-4 0 0-2-1-3-2-4z" fill="#2f6544"/><circle cx="10.6" cy="12.6" r="2" fill="#c0392b"/><circle cx="13.6" cy="12.2" r="2" fill="#d8473a"/><circle cx="12.2" cy="14.8" r="2" fill="#a8301f"/><circle cx="10" cy="12" r=".6" fill="#fff" opacity=".7"/></svg><span>' + greet + '</span>';
    kick.parentNode.insertBefore(chip, kick);
    /* a capo: il saluto sta su una riga sua */
    var br = d.createElement('span'); br.style.cssText = 'display:block;height:0'; kick.parentNode.insertBefore(br, kick);
  }

  /* ---------------- stelle nel footer ---------------- */
  var pf = d.querySelector('footer.pf');
  if (pf) {
    var stars = d.createElement('div'); stars.className = 'xm-stars'; stars.setAttribute('aria-hidden', 'true');
    var sh = '';
    for (var i = 0; i < 46; i++) {
      sh += '<i style="left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 100).toFixed(2) + '%;--z:' + (Math.random() < .2 ? 3 : 2) + 'px;--t:' + (2.5 + Math.random() * 4).toFixed(2) + 's;--dl:' + (-Math.random() * 6).toFixed(2) + 's"></i>';
    }
    stars.innerHTML = sh; pf.insertBefore(stars, pf.firstChild);
  }

  /* ---------------- festa quando si aggiunge al carrello ---------------- */
  function burst(x, y, n) {
    if (RM || !Element.prototype.animate) return;
    for (var i = 0; i < n; i++) {
      var p = d.createElement('i'), c = COLORS[i % COLORS.length];
      p.className = 'xm-p';
      p.style.cssText = 'left:' + x + 'px;top:' + y + 'px;--c:' + (c[0] === '#fff4dc' ? '#9fb3c8' : c[0]) + ';--m:' + (i % 2 ? FLAKE : STAR);
      body.appendChild(p);
      var a = Math.random() * Math.PI * 2, r = 36 + Math.random() * 54, s = .7 + Math.random() * .9;
      var an = p.animate([
        { transform: 'translate(0,0) scale(.3) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + Math.cos(a) * r + 'px,' + (Math.sin(a) * r - 10) + 'px) scale(' + s + ') rotate(' + (Math.random() * 300 - 150) + 'deg)', opacity: 1, offset: .55 },
        { transform: 'translate(' + Math.cos(a) * r * 1.1 + 'px,' + (Math.sin(a) * r + 40) + 'px) scale(' + s * .6 + ') rotate(' + (Math.random() * 400 - 200) + 'deg)', opacity: 0 }
      ], { duration: 1000 + Math.random() * 500, easing: 'cubic-bezier(.16,1,.3,1)' });
      an.onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }
  var cartN = d.getElementById('s-cart-n'), cartBtn = d.getElementById('s-cart-btn');
  if (cartN && cartBtn && window.MutationObserver) {
    var last = parseInt(cartN.textContent, 10) || 0, ready = false;
    setTimeout(function () { last = parseInt(cartN.textContent, 10) || 0; ready = true; }, 1500);
    new MutationObserver(function () {
      var v = parseInt(cartN.textContent, 10) || 0;
      if (ready && v > last) {
        var r = cartBtn.getBoundingClientRect();
        if (r.width) { burst(r.left + r.width / 2, r.top + r.height / 2, 16); cartBtn.classList.remove('xm-jingle'); void cartBtn.offsetWidth; cartBtn.classList.add('xm-jingle'); setTimeout(function () { cartBtn.classList.remove('xm-jingle'); }, 800); }
      }
      last = v;
    }).observe(cartN, { childList: true, characterData: true, subtree: true });
  }

  /* ---------------- slitta di Babbo Natale con le porte ---------------- */
  (function () {
    return; /* 19/12/2026: slitta spenta, copriva prodotti e testi */
    var key = 'pd-xm-sleigh', seen = false;
    try { seen = sessionStorage.getItem(key) === '1'; } catch (e) {}
    var EVERY = 10000;                     /* passa di nuovo 10 secondi dopo l'uscita dallo schermo */
    function buildSleighSVG() {
      var SPL = 'calcMode="spline" keyTimes="0;.25;.5;.75;1" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1"';
      var DUR = 0.58;
      function rot(vals, begin) {
        return '<animateTransform attributeName="transform" type="rotate" values="' + vals + '" dur="' + DUR + 's" begin="' + begin.toFixed(2) + 's" repeatCount="indefinite" ' + SPL + '/>';
      }
      /* zampa a due segmenti: perno (px,py), angoli coscia e stinco */
      function leg(px, py, up, low, ph, fill, front) {
        var u = front ? 'M-5.5 -2 C-6 8 -4.5 16 -3 24 L3.5 24 C5 15 6.5 7 6 -2 Z' : 'M-8 -4 C-9 8 -6 17 -2.5 25 L4 25 C6 15 8 6 7 -4 Z';
        var L = front ? 24 : 25;
        return '<g transform="translate(' + px + ' ' + py + ')"><g>' + rot(up, ph) +
          '<path d="' + u + '" fill="' + fill + '"/>' +
          '<g transform="translate(0.5 ' + (L - 1) + ')"><g>' + rot(low, ph) +
          '<path d="M-3 0 C-3 8 -2.2 15 -1.8 21 L2.2 21 C2.6 15 3.2 8 3.2 0 Z" fill="' + fill + '"/>' +
          '<path d="M-2.6 20 L3 20 L3.8 25 Q0.6 26.5 -3 25 Z" fill="#1c1410"/>' +
          '<path d="M-2.2 15.5 Q0.5 17.5 3 15.5" stroke="#efe6d8" stroke-width="1.6" fill="none" opacity=".75"/>' +
          '</g></g></g></g>';
      }
      /* angoli galoppo (rotazione positiva = zoccolo all'indietro) */
      var FU = '-48;-8;28;8;-48', FL = '-6;0;8;95;-6';
      var HU = '30;-12;-42;-6;30', HL = '6;-28;-55;-8;6';
      function deer(x, y, s, ph, far) {
        var dk = far ? '#3e2716' : '#4c301b', mid = far ? '#5e3d22' : '#7a5030';
        var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"' + (far ? ' filter="url(#xsFar)"' : '') + '>' +
          '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0;0 -2;0 0" dur="' + DUR + 's" begin="' + ph.toFixed(2) + 's" repeatCount="indefinite" ' + SPL + '/>' +
          /* zampe lontane */
          leg(84, 58, FU, FL, ph - DUR * .18, dk, true) + leg(28, 54, HU, HL, ph - DUR * .2, dk, false) +
          /* coda */
          '<path d="M14 42 C8 38 6 42 8 47 C11 46 13 45 14 44Z" fill="#efe6d8"/>' +
          /* corpo */
          '<path d="M15 50 C12 38 24 31 42 32 C58 33 70 31 80 28 C86 24 90 17 94 9 L106 15 C104 24 99 33 95 44 C92 54 90 61 85 66 C78 71 66 72 52 71 C40 71 30 70 23 66 C17 62 15 57 15 50Z" fill="url(#xsFur)"/>' +
          '<path d="M24 66 C34 71 52 72 68 71 C78 70 85 66 88 60 C80 64 68 66 54 66 C42 66 32 65 24 66Z" fill="#cfb08a" opacity=".55"/>' +
          '<path d="M20 34 C32 30 50 32 64 31 C72 30 80 28 84 25" stroke="#3a2414" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>' +
          '<ellipse cx="19" cy="49" rx="6.5" ry="9" fill="#efe6d8" opacity=".9"/>' +
          '<path d="M88 30 C92 36 96 42 95 50 C99 42 102 34 104 24" fill="#e8dcc6" opacity=".75"/>' +
          /* finimenti */
          '<path d="M86 22 C92 26 100 26 104 22" stroke="#7a1d14" stroke-width="5" fill="none" stroke-linecap="round"/>' +
          '<circle cx="90" cy="28" r="3" fill="url(#xsGold)"/><circle cx="96" cy="29.5" r="3" fill="url(#xsGold)"/><circle cx="102" cy="27" r="3" fill="url(#xsGold)"/>' +
          '<path d="M78 30 C80 44 82 56 84 64" stroke="#7a1d14" stroke-width="4.5" fill="none"/>' +
          '<path d="M78 30 C80 44 82 56 84 64" stroke="#e9c27a" stroke-width="1" fill="none" stroke-dasharray="2 5"/>' +
          /* testa */
          '<g transform="translate(100 12)"><g><animateTransform attributeName="transform" type="rotate" values="-4;5;-4" dur="' + DUR + 's" begin="' + ph.toFixed(2) + 's" repeatCount="indefinite"/>' +
          '<path d="M-4 -12 C-10 -22 -6 -34 2 -44 M-4 -24 C-12 -30 -16 -34 -14 -42 M0 -34 C6 -38 10 -44 10 -50 M-1 -40 C-6 -46 -6 -52 -4 -56" stroke="url(#xsAnt)" stroke-width="3" fill="none" stroke-linecap="round"/>' +
          '<path d="M4 -12 C6 -22 14 -30 22 -36 M10 -24 C16 -24 22 -28 24 -32 M14 -30 C14 -38 12 -42 10 -46" stroke="url(#xsAnt)" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".9"/>' +
          '<path d="M-8 -2 C-6 -12 4 -14 14 -10 C22 -7 28 -2 31 3 C33 7 30 10 26 10 C18 11 8 11 2 12 C-4 13 -9 7 -8 -2Z" fill="url(#xsHead)"/>' +
          '<path d="M18 5 C22 9 27 10 30 7" stroke="#2a1a10" stroke-width="1" fill="none" opacity=".6"/>' +
          '<ellipse cx="29.5" cy="3.5" rx="3" ry="2.6" fill="#1c1410"/><ellipse cx="28.6" cy="2.6" rx=".9" ry=".6" fill="#fff" opacity=".6"/>' +
          '<path d="M-6 -6 C-14 -12 -18 -10 -16 -4 C-12 -3 -8 -3 -6 -4Z" fill="#6a4428"/><path d="M-8 -6 C-12 -9 -15 -8 -14 -5Z" fill="#c9a57e"/>' +
          '<ellipse cx="9" cy="-4" rx="2.5" ry="2.1" fill="#120c08"/><circle cx="9.8" cy="-4.7" r=".8" fill="#fff"/>' +
          '<path d="M6 -7 C8 -9 11 -8 12 -6" stroke="#2a1a10" stroke-width=".8" fill="none"/>' +
          '<path d="M8 6 C14 8 22 8 28 6 L26 10 C18 11 12 11 8 10Z" fill="#e8dcc6" opacity=".6"/>' +
          '</g></g>' +
          /* zampe vicine */
          leg(80, 60, FU, FL, ph, mid, true) + leg(24, 55, HU, HL, ph - DUR * .02, mid, false) +
          '</g></g>';
        return g;
      }
      function door(x, h, tilt) {
        var w = 50, y = 88 - h;
        return '<g transform="rotate(' + tilt + ' ' + (x + w / 2) + ' 88)">' +
          '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.2" fill="url(#xsDoor)" stroke="#9e958a" stroke-width="1.3"/>' +
          '<rect x="' + (x + w - 3) + '" y="' + (y + 1) + '" width="2.2" height="' + (h - 2) + '" fill="#dcd6cc"/>' +
          '<rect x="' + (x + 4) + '" y="' + (y + 5) + '" width="' + (w - 9) + '" height="' + (h * .4) + '" rx="1" fill="none" stroke="#c9c1b3" stroke-width="1.2"/>' +
          '<rect x="' + (x + 4) + '" y="' + (y + h * .5 + 3) + '" width="' + (w - 9) + '" height="' + (h * .4) + '" rx="1" fill="none" stroke="#c9c1b3" stroke-width="1.2"/>' +
          '<path d="M' + (x + 3) + ' ' + (y + 4) + ' l3 ' + (h * .35) + '" stroke="#fff" stroke-width="2" opacity=".8"/>' +
          '<circle cx="' + (x + w - 5.5) + '" cy="' + (y + h * .5) + '" r="1.7" fill="#4a4f58"/>' +
          '<rect x="' + (x + w - 12) + '" y="' + (y + h * .5 - 1.3) + '" width="7" height="2.6" rx="1.3" fill="url(#xsSteel)"/></g>';
      }
      var defs = '<defs>' +
        '<linearGradient id="xsFur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3820"/><stop offset=".45" stop-color="#8a5a34"/><stop offset="1" stop-color="#b58a5c"/></linearGradient>' +
        '<linearGradient id="xsHead" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6e4628"/><stop offset=".6" stop-color="#93633b"/><stop offset="1" stop-color="#a87a50"/></linearGradient>' +
        '<linearGradient id="xsAnt" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8a6a48"/><stop offset="1" stop-color="#e8d6b4"/></linearGradient>' +
        '<radialGradient id="xsGold" cx="35%" cy="35%" r="65%"><stop offset="0" stop-color="#fff3c8"/><stop offset=".5" stop-color="#e2b45a"/><stop offset="1" stop-color="#8a6420"/></radialGradient>' +
        '<linearGradient id="xsGoldL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7a8"/><stop offset=".5" stop-color="#d4a548"/><stop offset="1" stop-color="#8a6420"/></linearGradient>' +
        '<linearGradient id="xsRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0574a"/><stop offset=".35" stop-color="#b8281c"/><stop offset="1" stop-color="#5e110a"/></linearGradient>' +
        '<linearGradient id="xsCoat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2493b"/><stop offset=".6" stop-color="#b3241a"/><stop offset="1" stop-color="#6e140c"/></linearGradient>' +
        '<linearGradient id="xsFurW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9d6d0"/></linearGradient>' +
        '<radialGradient id="xsSkin" cx="40%" cy="40%" r="70%"><stop offset="0" stop-color="#fbd9bd"/><stop offset="1" stop-color="#d99c78"/></radialGradient>' +
        '<linearGradient id="xsDoor" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f6f4ef"/><stop offset="1" stop-color="#e4dfd6"/></linearGradient>' +
        '<linearGradient id="xsSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ced6"/><stop offset="1" stop-color="#5d6470"/></linearGradient>' +
        '<radialGradient id="xsGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe6a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/></radialGradient>' +
        '<filter id="xsFar" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".74 0 0 0 0  0 .72 0 0 0  0 0 .70 0 0  0 0 0 1 0"/></filter>' +
        '</defs>';
      var reinsFar = '<path d="M226 66 C272 70 310 54 366 40 C404 50 440 46 492 34" stroke="#4a1a10" stroke-width="1.6" fill="none" opacity=".7"/>';
      var reinsNear = '<path d="M228 70 C268 86 300 80 334 70 C372 82 414 78 462 66" stroke="#6e1f14" stroke-width="2" fill="none"/>' +
        '<path d="M228 70 C268 86 300 80 334 70 C372 82 414 78 462 66" stroke="#e9c27a" stroke-width=".8" fill="none" stroke-dasharray="1.5 7"/>';
      var sleigh =
        /* bagliore magico sotto la slitta */
        '<ellipse cx="130" cy="150" rx="130" ry="14" fill="url(#xsGlow)" opacity=".8"/>' +
        /* pattini */
        '<path d="M60 124 C58 132 58 140 60 146 M110 124 V146 M170 124 C172 132 172 140 170 146" stroke="url(#xsGoldL)" stroke-width="4" fill="none"/>' +
        '<path d="M6 146 L206 146 C232 146 248 132 250 114 C251 102 241 98 236 106 C233 111 238 116 242 113" stroke="url(#xsGoldL)" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M6 146 L206 146 C232 146 248 132 250 114" stroke="#fff6d8" stroke-width="1.2" fill="none" opacity=".7"/>' +
        /* porte (dietro la sponda) legate col nastro */
        door(40, 116, -4) + door(96, 124, 3) +
        '<path d="M38 36 C80 32 118 32 148 38" stroke="#b8281c" stroke-width="5" fill="none"/>' +
        '<path d="M38 36 C80 32 118 32 148 38" stroke="#e0574a" stroke-width="1.5" fill="none" opacity=".8"/>' +
        '<g transform="translate(93 32) scale(1.3)"><path d="M0 0 C-10 -10 -18 -6 -14 2 C-10 6 -4 3 0 0 C4 3 10 6 14 2 C18 -6 10 -10 0 0Z" fill="#c0392b" stroke="#7a1d14" stroke-width=".8"/><path d="M0 0 L-6 12 M0 0 L6 12" stroke="#b8281c" stroke-width="3" stroke-linecap="round"/><circle r="2.6" fill="#9f2a1e"/></g>' +
        /* Babbo Natale */
        '<g>' +
        '<path d="M150 82 C146 60 156 42 176 40 C196 40 206 56 204 82Z" fill="url(#xsCoat)"/>' +
        '<path d="M174 42 C172 56 172 70 174 82" stroke="#fff" stroke-width="6" opacity=".95"/>' +
        '<path d="M154 70 H202" stroke="#1d1b1a" stroke-width="6"/><rect x="170" y="66" width="9" height="8" rx="1" fill="none" stroke="url(#xsGoldL)" stroke-width="2"/>' +
        /* braccio che tiene le redini */
        '<path d="M196 52 C210 56 218 62 224 68" stroke="url(#xsCoat)" stroke-width="11" stroke-linecap="round" fill="none"/>' +
        '<path d="M219 64 C223 66 226 69 226 71" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' +
        '<ellipse cx="229" cy="70" rx="5.5" ry="4.5" fill="#2a1d14"/>' +
        /* testa */
        '<circle cx="180" cy="24" r="13" fill="url(#xsSkin)"/>' +
        '<ellipse cx="187" cy="27" rx="3.4" ry="2.6" fill="#e78b78" opacity=".8"/>' +
        '<ellipse cx="189.5" cy="24" rx="3" ry="2.6" fill="#e59a80"/>' +
        '<path d="M182 19 Q185 17.5 188 19" stroke="#3b2414" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
        '<path d="M180 15.5 Q185 13 190 15.5" stroke="#f4f2ee" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        /* barba */
        '<path d="M166 24 C164 40 170 54 182 58 C190 60 198 52 198 40 C198 32 196 28 194 26 C190 30 184 31 178 30 C172 30 168 28 166 24Z" fill="url(#xsFurW)"/>' +
        '<path d="M172 36 C174 44 178 50 182 54 M180 34 C182 42 186 48 190 50 M188 32 C190 38 194 42 196 44" stroke="#cfcac2" stroke-width="1" fill="none" opacity=".8"/>' +
        '<path d="M180 29 C184 31 190 31 194 28 C196 30 196 32 192 33 C188 34 184 33 180 31Z" fill="#fff"/>' +
        /* cappello mosso dal vento */
        '<g><animateTransform attributeName="transform" type="rotate" values="0 178 14;-5 178 14;2 178 14;0 178 14" dur="1.6s" repeatCount="indefinite"/>' +
        '<path d="M166 16 C168 4 180 -2 194 4 C186 0 170 0 156 2 C146 4 138 10 134 18 C142 12 152 12 166 16Z" fill="url(#xsCoat)"/>' +
        '<circle cx="133" cy="19" r="5.5" fill="url(#xsFurW)"/>' +
        '</g>' +
        '<rect x="163" y="10" width="34" height="9" rx="4.5" fill="url(#xsFurW)"/>' +
        '</g>' +
        /* cassa della slitta */
        '<path d="M20 124 C10 104 8 72 22 54 C30 44 46 46 48 60 C50 72 58 82 82 82 L168 82 C190 82 200 72 206 58 C212 44 228 42 232 54 C234 62 226 68 220 63 C216 92 202 122 170 126 L42 126 C30 126 23 126 20 124Z" fill="url(#xsRed)"/>' +
        '<path d="M22 54 C30 44 46 46 48 60 C50 72 58 82 82 82 L168 82 C190 82 200 72 206 58 C212 44 228 42 232 54 C234 62 226 68 220 63" stroke="url(#xsGoldL)" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M36 96 L196 96 C190 112 182 118 168 120 L46 120 C38 116 36 106 36 96Z" fill="none" stroke="url(#xsGoldL)" stroke-width="1.6" opacity=".9"/>' +
        '<path d="M70 108 C80 98 92 98 98 106 C104 114 116 114 122 106 C128 98 140 98 150 108" stroke="url(#xsGoldL)" stroke-width="1.6" fill="none"/>' +
        '<circle cx="110" cy="108" r="3" fill="url(#xsGold)"/><circle cx="60" cy="108" r="2" fill="url(#xsGold)"/><circle cx="160" cy="108" r="2" fill="url(#xsGold)"/>' +
        '<path d="M24 70 C26 62 32 58 38 60" stroke="#ff9d8f" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>' +
        '<path d="M60 86 L180 86" stroke="#ff9d8f" stroke-width="2" opacity=".35" stroke-linecap="round"/>';
      var banner =
      /* corde dalla slitta allo striscione */
      '<path d="M24 92 C4 84 -10 70 -26 62" stroke="#8a6a38" stroke-width="1.6" fill="none"/>' +
      '<path d="M22 118 C4 124 -10 132 -26 134" stroke="#8a6a38" stroke-width="1.6" fill="none"/>' +
      /* stoffa che sventola */
      '<path fill="#fbfaf7" stroke="#c0392b" stroke-width="3" d="M-30 60 C-70 52 -110 68 -150 60 C-180 54 -205 62 -226 58 L-226 134 C-205 138 -180 130 -150 136 C-110 144 -70 128 -30 136 Z"><animate attributeName="d" values="M-30 60 C-70 52 -110 68 -150 60 C-180 54 -205 62 -226 58 L-226 134 C-205 138 -180 130 -150 136 C-110 144 -70 128 -30 136 Z;M-30 60 C-70 68 -110 52 -150 62 C-180 68 -205 56 -226 64 L-226 140 C-205 132 -180 142 -150 138 C-110 128 -70 144 -30 136 Z;M-30 60 C-70 52 -110 68 -150 60 C-180 54 -205 62 -226 58 L-226 134 C-205 138 -180 130 -150 136 C-110 144 -70 128 -30 136 Z" dur="1.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/></path>' +
      '<path fill="none" stroke="#e9c27a" stroke-width="1" opacity=".9" d="M-30 60 C-70 52 -110 68 -150 60 C-180 54 -205 62 -226 58 L-226 134 C-205 138 -180 130 -150 136 C-110 144 -70 128 -30 136 Z" transform="translate(0 0)"><animate attributeName="d" values="M-30 60 C-70 52 -110 68 -150 60 C-180 54 -205 62 -226 58 L-226 134 C-205 138 -180 130 -150 136 C-110 144 -70 128 -30 136 Z;M-30 60 C-70 68 -110 52 -150 62 C-180 68 -205 56 -226 64 L-226 140 C-205 132 -180 142 -150 138 C-110 128 -70 144 -30 136 Z;M-30 60 C-70 52 -110 68 -150 60 C-180 54 -205 62 -226 58 L-226 134 C-205 138 -180 130 -150 136 C-110 144 -70 128 -30 136 Z" dur="1.3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/></path>' +
      /* logo */
      '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 3;0 0" dur="1.3s" repeatCount="indefinite"/>' +
      '<image href="/pandoora_logo.webp" x="-178" y="64" width="102" height="68" preserveAspectRatio="xMidYMid meet"/></g>' +
      /* asta dorata */
      '<path d="M-28 54 V142" stroke="url(#xsGoldL)" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="-28" cy="53" r="3.5" fill="url(#xsGold)"/><circle cx="-28" cy="143" r="3.5" fill="url(#xsGold)"/>';
    var team =
        deer(492, -14, .86, -0.30, true) + deer(352, -10, .86, -0.12, true) +   /* coppia lontana */
        reinsFar +
        deer(458, 14, 1, -0.22, false) + deer(318, 18, 1, -0.05, false) + /* coppia vicina */
        reinsNear;
      return '<svg viewBox="-236 -62 861 224" aria-hidden="true">' + defs + banner + team + sleigh + '</svg>';
    }
    
    var svg = buildSleighSVG();
    var css2 = '.xm-sleigh{position:fixed;left:0;top:clamp(120px,22vh,230px);width:clamp(470px,58vw,880px);z-index:57;pointer-events:none;will-change:transform;filter:drop-shadow(0 14px 14px rgba(13,21,36,.22))}' +
      '.xm-sleigh svg{display:block;width:100%;height:auto;overflow:visible}' +
      '.xm-sleigh .xm-bob{animation:xmBob 1.6s ease-in-out infinite}' +
            '@keyframes xmBob{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-7px) rotate(1deg)}}' +
      '.xm-trail{position:fixed;z-index:56;pointer-events:none;width:8px;height:8px;margin:-4px 0 0 -4px;background:var(--c);-webkit-mask:' + STAR + ' center/contain no-repeat;mask:' + STAR + ' center/contain no-repeat}';
    var st2 = d.createElement('style'); st2.textContent = css2; d.head.appendChild(st2);

    function fly() {
      var w = d.createElement('div'); w.className = 'xm-sleigh'; w.setAttribute('aria-hidden', 'true');
      w.innerHTML = '<div class="xm-bob">' + svg + '</div>';
      body.appendChild(w);
      var sw = w.offsetWidth, vw = innerWidth, dur = Math.max(7000, Math.min(11000, vw * 6.5));
      var an = w.animate([
        { transform: 'translate(' + (-sw - 40) + 'px, 60px) rotate(-6deg)' },
        { transform: 'translate(' + (vw * .25 - sw / 2) + 'px, 10px) rotate(-3deg)', offset: .3 },
        { transform: 'translate(' + (vw * .6 - sw / 2) + 'px, -6px) rotate(-1deg)', offset: .62 },
        { transform: 'translate(' + (vw + 40) + 'px, -70px) rotate(-8deg)' }
      ], { duration: dur, easing: 'cubic-bezier(.45,.05,.55,.95)' });
      var on = true, lastT = 0;
      (function trail(t) {
        if (!on) return;
        if (!d.hidden && t - lastT > 55) {
          lastT = t;
          var r = w.getBoundingClientRect(), p = d.createElement('i'), c = COLORS[(Math.random() * 4) | 0];
          p.className = 'xm-trail';
          p.style.cssText = 'left:' + (r.left + r.width * .06) + 'px;top:' + (r.top + r.height * (.72 + Math.random() * .18)) + 'px;--c:' + (c[0] === '#fff4dc' ? '#e9c27a' : c[0]);
          body.appendChild(p);
          p.animate([{ transform: 'scale(1) rotate(0)', opacity: .95 }, { transform: 'translate(' + (-20 - Math.random() * 30) + 'px,' + (14 + Math.random() * 26) + 'px) scale(.2) rotate(120deg)', opacity: 0 }],
            { duration: 1100 + Math.random() * 600, easing: 'ease-out' }).onfinish = function () { p.remove(); };
        }
        requestAnimationFrame(trail);
      })(0);
      an.onfinish = function () { on = false; w.remove(); wait(EVERY); };
      try { sessionStorage.setItem(key, '1'); } catch (e) {}
    }
    /* aspetta che popup/finestre (newsletter, carrello, menu) siano chiusi e che la scheda sia visibile */
    var vis = function (el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
    var busy = function () {
      if (d.hidden) return true;
      if (vis(d.querySelector('.s-nl')) || vis(d.querySelector('.s-pm.open')) || body.classList.contains('s-cart-open')) return true;
      var m = d.querySelectorAll('[aria-modal="true"],dialog[open]');
      for (var i = 0; i < m.length; i++) if (vis(m[i])) return true;
      return false;
    };
    var wait = function (ms) {
      var wasBusy = false;
      setTimeout(function chk() {
        if (busy()) { wasBusy = true; setTimeout(chk, 1000); return; }
        if (wasBusy) { wasBusy = false; setTimeout(chk, 1400); return; }
        fly();
      }, ms);
    };
    var go = function () { wait(isHome ? 6500 : 3000); };
    if (d.readyState === 'complete') go(); else addEventListener('load', go);
  })();

  /* ---------------- neve ---------------- */
  if (RM || !isHome || !DESK) return; /* 19/12/2026: solo home da computer, e solo in cima alla pagina */
  var off = false; try { off = localStorage.getItem('pd-xm-snow') === '0'; } catch (e) {}
  if (off) html.classList.add('xm-nosnow');

  var tog = d.createElement('button'); tog.type = 'button'; tog.className = 'xm-tog';
  tog.setAttribute('aria-label', SNOW[lang] || SNOW.en); tog.title = SNOW[lang] || SNOW.en;
  tog.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2"/></svg>';
  tog.addEventListener('click', function () {
    off = !off; html.classList.toggle('xm-nosnow', off);
    try { localStorage.setItem('pd-xm-snow', off ? '0' : '1'); } catch (e) {}
    if (!off) loop();
  });
  body.appendChild(tog);

  var cv = d.createElement('canvas'); cv.className = 'xm-snow'; cv.setAttribute('aria-hidden', 'true');
  body.appendChild(cv);
  var ctx = cv.getContext('2d'); if (!ctx) return;
  var DPR = Math.min(window.devicePixelRatio || 1, 1.5), W = 0, H = 0, flakes = [], sprite;
  (function () {
    sprite = d.createElement('canvas'); sprite.width = sprite.height = 32;
    var c = sprite.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.38, 'rgba(255,255,255,.96)');
    g.addColorStop(.55, 'rgba(214,224,238,.55)'); g.addColorStop(.78, 'rgba(160,176,200,.14)'); g.addColorStop(1, 'rgba(160,176,200,0)');
    c.fillStyle = g; c.fillRect(0, 0, 32, 32);
  })();
  function mk(top) {
    var z = Math.random();
    return { x: Math.random() * W, y: top ? -10 - Math.random() * 40 : Math.random() * H, r: 1.4 + z * 3.2, z: z, vy: 18 + z * 36, ph: Math.random() * 6.28, sw: .4 + Math.random() * .8, a: .45 + z * .5 };
  }
  function size() {
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var n = Math.round(Math.max(16, Math.min(DESK ? 70 : 28, W * H / 24000)));
    while (flakes.length < n) flakes.push(mk(false));
    flakes.length = n;
  }
  size(); addEventListener('resize', size);
  var lastY = scrollY, prev = 0, raf = 0, t0 = 0;
  addEventListener('scroll', function () {
    var dy = scrollY - lastY; lastY = scrollY;
    for (var i = 0; i < flakes.length; i++) flakes[i].y -= dy * (.08 + flakes[i].z * .22);
  }, { passive: true });
  function frame(t) {
    raf = 0;
    if (off || d.hidden || html.classList.contains('xm-scrolled')) { ctx.clearRect(0, 0, W, H); return; }
    var dt = prev ? Math.min((t - prev) / 1000, .05) : .016; prev = t; t0 += dt;
    ctx.clearRect(0, 0, W, H);
    var wind = Math.sin(t0 * .15) * 8;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * dt; f.x += (Math.sin(t0 * f.sw + f.ph) * 14 * (.4 + f.z) + wind) * dt;
      if (f.y > H + 10) { flakes[i] = mk(true); continue; }
      if (f.y < -60) f.y = H + 5;
      if (f.x > W + 10) f.x = -10; else if (f.x < -10) f.x = W + 10;
      var s = f.r * 2.6;
      ctx.globalAlpha = f.a; ctx.drawImage(sprite, f.x - s / 2, f.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    loop();
  }
  function loop() { if (!raf) { prev = 0; raf = requestAnimationFrame(frame); } }
  d.addEventListener('visibilitychange', function () { if (!d.hidden) loop(); });
  addEventListener('scroll', function () { if (!html.classList.contains('xm-scrolled')) loop(); }, { passive: true });
  loop();
})();
