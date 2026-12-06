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
    '.xm-lights{position:absolute;left:0;right:0;top:100%;height:30px;pointer-events:none;z-index:2;overflow:visible}',
    '.xm-lights svg{position:absolute;left:0;top:0;width:100%;height:30px;overflow:visible}',
    '.xm-lights path{fill:none;stroke:#3b4250;stroke-width:1.3;opacity:.75}',
    '.xm-b{position:absolute;width:7px;height:11px;margin-left:-3.5px;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:var(--c);box-shadow:0 0 7px 2px var(--g);animation:xmTw var(--t,2.6s) ease-in-out infinite;animation-delay:var(--dl);transform-origin:50% -3px}',
    '.xm-b::before{content:"";position:absolute;left:1.5px;top:-3px;width:4px;height:4px;border-radius:1px;background:#4a505b}',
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
    'html.xm-nosnow .xm-snow{opacity:0}',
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
  if (head) {
    var lights = d.createElement('div'); lights.className = 'xm-lights'; lights.setAttribute('aria-hidden', 'true');
    head.appendChild(lights);
    var drawLights = function () {
      var w = head.clientWidth, seg = w < 700 ? 84 : 118, n = Math.ceil(w / seg), y0 = 1, yc = 21, p = 'M0 ' + y0, h = '';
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
    var onSc = function () { html.classList.toggle('xm-scrolled', (scrollY || 0) > 120); };
    addEventListener('scroll', onSc, { passive: true }); onSc();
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
    if (RM || !Element.prototype.animate) return;
    var key = 'pd-xm-sleigh', seen = false;
    try { seen = sessionStorage.getItem(key) === '1'; } catch (e) {}
    if (!isHome && seen) return;           /* home: a ogni visita; altre pagine: una volta per sessione */
    var deer = function (x, dl) {
      return '<g transform="translate(' + x + ' 0)">' +
        '<g class="xm-leg" style="animation-delay:' + dl + 's"><path d="M18 76 L12 98" /></g>' +
        '<g class="xm-leg b" style="animation-delay:' + dl + 's"><path d="M26 77 L30 99" /></g>' +
        '<g class="xm-leg" style="animation-delay:' + (dl - .2) + 's"><path d="M46 76 L52 97" /></g>' +
        '<g class="xm-leg b" style="animation-delay:' + (dl - .2) + 's"><path d="M54 75 L48 98" /></g>' +
        '<path d="M6 66 Q2 60 8 60" stroke="#6e4524" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="34" cy="70" rx="28" ry="11.5" fill="#8a5a32"/>' +
        '<ellipse cx="34" cy="74" rx="20" ry="5.5" fill="#b07a4a" opacity=".55"/>' +
        '<path d="M54 64 Q60 52 66 44 L74 48 Q68 58 62 70 Z" fill="#8a5a32"/>' +
        '<ellipse cx="74" cy="44" rx="10" ry="6.5" transform="rotate(18 74 44)" fill="#8a5a32"/>' +
        '<circle cx="83" cy="47.5" r="2.4" fill="#3b2414"/>' +
        '<circle cx="73" cy="41" r="1.3" fill="#1b120a"/>' +
        '<path d="M66 38 L62 30" stroke="#6e4524" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M70 38 Q70 24 62 18 M68 28 L76 22 M66 22 L60 14 M70 33 Q80 22 84 14 M78 22 L86 22" stroke="#c8a56e" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M57 63 Q63 66 66 60" stroke="#c0392b" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="62" cy="67" r="2.6" fill="#e9c27a"/>' +
        '</g>';
    };
    var door = function (x, h, tilt) {
      var w = 25, y = 76 - h;
      return '<g transform="rotate(' + tilt + ' ' + (x + w / 2) + ' 76)">' +
        '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + w + '" height="' + h + '" rx="1.5" fill="rgba(13,21,36,.18)"/>' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.5" fill="#ffffff" stroke="#a9a091" stroke-width="1.6"/>' +
        '<rect x="' + (x + w - 3) + '" y="' + (y + 1) + '" width="2" height="' + (h - 2) + '" fill="#e6e1d8"/>' +
        '<rect x="' + (x + 4) + '" y="' + (y + 5) + '" width="' + (w - 9) + '" height="' + (h * .42) + '" rx="1" fill="none" stroke="#cfc7b9" stroke-width="1.3"/>' +
        '<rect x="' + (x + 4) + '" y="' + (y + h * .5 + 3) + '" width="' + (w - 9) + '" height="' + (h * .42) + '" rx="1" fill="none" stroke="#cfc7b9" stroke-width="1.3"/>' +
        '<circle cx="' + (x + w - 6) + '" cy="' + (y + h * .5) + '" r="1.6" fill="#5d6470"/>' +
        '<rect x="' + (x + w - 12) + '" y="' + (y + h * .5 - 1.2) + '" width="7" height="2.4" rx="1.2" fill="#5d6470"/></g>';
    };
    var svg =
      '<svg viewBox="0 -36 560 166" aria-hidden="true">' +
      /* redini */
      '<path d="M178 70 Q214 84 252 68 Q296 82 344 68 Q388 82 434 68" stroke="#c8a56e" stroke-width="1.4" fill="none"/>' +
      deer(232, 0) + deer(324, -.15) + deer(416, -.3) +
      /* porte nel cassone */
      door(30, 84, -6) + door(58, 94, -2) + door(86, 90, 2) + door(114, 82, 6) +
      /* Babbo Natale */
      '<g><ellipse cx="160" cy="62" rx="16" ry="17" fill="#c0392b"/>' +
      '<path d="M146 66 h28" stroke="#fbfaf7" stroke-width="4"/>' +
      '<circle cx="164" cy="38" r="9.5" fill="#f2c9a5"/>' +
      '<path d="M154 40 Q156 56 166 58 Q176 54 174 40 Q170 46 164 46 Q158 46 154 40 Z" fill="#fbfaf7"/>' +
      '<path d="M154 33 Q158 18 170 20 Q182 22 186 34 L174 30 Q168 30 154 33 Z" fill="#c0392b"/>' +
      '<circle cx="187" cy="35" r="3.6" fill="#fbfaf7"/>' +
      '<rect x="152" y="29.5" width="22" height="5.5" rx="2.7" fill="#fbfaf7"/>' +
      '<circle cx="168" cy="38" r="1.2" fill="#3b2414"/>' +
      '<path d="M170 60 Q178 64 180 70" stroke="#c0392b" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="180" cy="70" r="3.4" fill="#1d2433"/></g>' +
      /* slitta */
      '<path d="M22 72 H170 Q186 72 190 56 Q193 44 204 46 Q196 52 198 64 Q198 98 156 100 H44 Q24 100 22 84 Z" fill="#c0392b"/>' +
      '<path d="M22 72 H170 Q186 72 190 56 Q193 44 204 46" stroke="#e9c27a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M40 86 Q60 80 78 86 T116 86 T154 86" stroke="#9f2a1e" stroke-width="2" fill="none"/>' +
      '<path d="M56 100 V114 M150 100 V114" stroke="#c8a56e" stroke-width="3.5"/>' +
      '<path d="M14 114 H176 Q200 114 204 100 Q206 92 214 94" stroke="#c8a56e" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '</svg>';
    var css2 = '.xm-sleigh{position:fixed;left:0;top:clamp(120px,22vh,230px);width:clamp(320px,38vw,580px);z-index:57;pointer-events:none;will-change:transform;filter:drop-shadow(0 14px 14px rgba(13,21,36,.22))}' +
      '.xm-sleigh svg{display:block;width:100%;height:auto;overflow:visible}' +
      '.xm-sleigh .xm-bob{animation:xmBob 1.1s ease-in-out infinite}' +
      '.xm-leg path{stroke:#6e4524;stroke-width:3.6;stroke-linecap:round;fill:none}' +
      '.xm-leg{transform-box:fill-box;transform-origin:50% 0;animation:xmGal .55s ease-in-out infinite alternate}' +
      '.xm-leg.b{animation-direction:alternate-reverse}' +
      '@keyframes xmGal{from{transform:rotate(-26deg)}to{transform:rotate(22deg)}}' +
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
      an.onfinish = function () { on = false; w.remove(); };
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
    var go = function () {
      var tries = 0, wasBusy = false;
      setTimeout(function chk() {
        if (busy()) { wasBusy = true; if (++tries < 240) setTimeout(chk, 1000); return; }
        if (wasBusy) { wasBusy = false; setTimeout(chk, 1400); return; }
        fly();
      }, isHome ? 6500 : 3000);
    };
    if (d.readyState === 'complete') go(); else addEventListener('load', go);
  })();

  /* ---------------- neve ---------------- */
  if (RM) return;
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
    if (off || d.hidden) { ctx.clearRect(0, 0, W, H); return; }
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
  loop();
})();
