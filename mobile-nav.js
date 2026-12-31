/* Pan.door.a — menu mobile condiviso + fix touch
   Crea un drawer di navigazione funzionante su tutte le pagine.
   Si aggancia a un eventuale bottone .burger già presente,
   altrimenti inietta il proprio bottone in alto a destra. */
(function(){
  if(window.__pdMobileNav) return; window.__pdMobileNav = true;

  var PHONE = '+393356326505';
  var PHONE_LABEL = '+39 335 632 6505';
  var WA = 'https://wa.me/393884706887';
  var MAIL = 'ordini@pandooragroup.it';

  var LINKS = [
    {h:'/pannelli-tamburati/', t:'Pannelli', s:'Tamburati per fiere e allestimenti', sub:[['/pannelli-tamburati/','Pannelli tamburati'],['/pannelli-tamburati-pronta-consegna/','Pronta consegna'],['/pannelli-tamburati-fuori-misura/','Fuori misura'],['/pannelli-tamburati-fiere/','Pannelli per fiere'],['/listino-pannelli-tamburati/','Listino e schede tecniche']]},
    {h:'/porte/', t:'Porte', s:'56 modelli su misura', sub:[['/porte/','Tutti i modelli'],['/porte-interne-prezzi/','Prezzi'],['/porte-interne-montaggio-incluso/','Montaggio incluso'],['/i-nostri-lavori/','Lavori realizzati'],['/linea-glass-2027/','Linea Glass 2027'],['/catalogo-porte/','Cataloghi PDF'],['/rivenditori-porte/','Per rivenditori']]},
    {h:'/ceramica-gres-porcellanato/', t:'Gres', s:'Porcellanato, parquet e verniciatura', sub:[['/ceramica-gres-porcellanato/','Gres porcellanato'],['/lavabi-su-misura-gres/','Lavabi su misura'],['/pavimentazioni/','Parquet e pavimenti'],['/verniciatura/','Verniciatura']]},
    {h:'/shop/', t:'Shop', s:'Negozio online'},
    {h:'/azienda/', t:'Azienda', s:'Chi siamo, progetti e guide', sub:[['/azienda/','Chi siamo'],['/progetti/','Progetti'],['/falegnameria-veneto-friuli/','Dove lavoriamo'],['/guide/','Guide'],['/faq/','Domande frequenti']]},
    {h:'/contatti/', t:'Contatti', s:'Fontanelle (Treviso)'}
  ];
  /* menu nella lingua della pagina: /assets/menu/<lingua>.js, scritto da _seo-tools/menu_telefono.py */
  var PD_LANG=(location.pathname.match(/^\/([a-z]{2})\//)||[])[1], T=null;
  var QUOTE_URL='/preventivo/', QUOTE_TXT='Richiedi un preventivo', OPEN_TXT='Apri menu', CLOSE_TXT='Chiudi menu', MENU_TXT='Menu di navigazione';
  function lingua(){
    T=(PD_LANG&&window.PD_NAV)||null; if(!T) return;
    QUOTE_URL=T.quote; QUOTE_TXT=T.q; OPEN_TXT=T.open; CLOSE_TXT=T.close; MENU_TXT=T.menu;
    LINKS=T.links.map(function(r){return {h:r[0],t:r[1],s:r[2],sub:r[3]};});
  }

  var CSS = ''
  + '.pdm-burger{position:fixed;top:14px;right:14px;z-index:9997;width:48px;height:48px;border-radius:50%;'
  + 'display:none;align-items:center;justify-content:center;flex-direction:column;gap:5px;padding:0;'
  + 'border:1px solid rgba(255,255,255,.22);background:rgba(14,20,34,.72);'
  + '-webkit-backdrop-filter:blur(12px) saturate(140%);backdrop-filter:blur(12px) saturate(140%);'
  + 'box-shadow:0 8px 26px rgba(0,0,0,.32);cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;'
  + 'transition:transform .25s cubic-bezier(.22,.61,.36,1),background .3s}'
  + '.pdm-burger:active{transform:scale(.93)}'
  + '.pdm-burger span{display:block;width:20px;height:2px;border-radius:2px;background:#fff;transition:transform .3s,opacity .3s}'
  + '@media(max-width:1080px){.pdm-burger{display:flex}}'
  + '.pdm-deskbtn{position:fixed;top:19px;right:24px;z-index:9997;display:none;align-items:center;gap:9px;height:40px;padding:0 17px 0 14px;border-radius:999px;'
  + 'border:1px solid rgba(255,255,255,.22);background:rgba(14,20,34,.78);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);'
  + 'color:#fff;font:600 13px/1 Manrope,system-ui,-apple-system,sans-serif;letter-spacing:.4px;cursor:pointer;box-shadow:0 8px 26px rgba(0,0,0,.25);transition:background .25s,transform .25s}'
  + '.pdm-deskbtn:hover{background:rgba(14,20,34,.95);transform:translateY(-1px)}'
  + '.pdm-deskbtn:focus-visible{outline:2px solid #5b8def;outline-offset:3px}'
  + '.pdm-deskbtn.inl{position:relative;top:auto;right:auto;box-shadow:none}'
  + '.pdm-db-ic{display:flex;flex-direction:column;gap:3px}.pdm-db-ic i{display:block;width:16px;height:2px;border-radius:2px;background:#fff}'
  + 'body.pdm-open .pdm-deskbtn{opacity:0;pointer-events:none}'

  + '.pdm-scrim{position:fixed;inset:0;z-index:100000;background:rgba(6,10,18,.55);'
  + '-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;visibility:hidden;'
  + 'transition:opacity .3s,visibility .3s}'
  + 'body.pdm-open .pdm-scrim{opacity:1;visibility:visible}'

  + '.pdm-panel{position:fixed;top:0;right:0;bottom:0;z-index:100001;width:min(92vw,400px);'
  + 'display:flex;flex-direction:column;background:#0d1524;color:#fff;'
  + 'border-left:1px solid rgba(255,255,255,.08);box-shadow:none;'
  + 'transform:translateX(102%);visibility:hidden;transition:transform .38s cubic-bezier(.22,.61,.36,1),visibility 0s .38s;'
  + 'overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;'
  + 'padding:max(14px,env(safe-area-inset-top)) 0 0;'
  + 'font-family:"Manrope",system-ui,-apple-system,Segoe UI,Arial,sans-serif}'
  + 'body.pdm-open .pdm-panel{transform:translateX(0);visibility:visible;transition-delay:0s;box-shadow:-24px 0 60px rgba(0,0,0,.5)}'
  + '.pdm-panel *{box-sizing:border-box;cursor:auto}'

  + '.pdm-head{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:6px 20px 10px}'
  + '.pdm-head img{height:34px;width:auto;filter:brightness(0) invert(1)}'
  + '.pdm-close{width:44px;height:44px;flex:0 0 44px;border-radius:50%;border:1px solid rgba(255,255,255,.16);'
  + 'background:rgba(255,255,255,.05);color:#fff;display:flex;align-items:center;justify-content:center;'
  + 'cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .25s}'
  + '.pdm-close:active{background:rgba(255,255,255,.16)}'
  + '.pdm-close svg{width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round}'

  + '.pdm-lang{margin-left:auto;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:100px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#fff;font:700 14px/1 Manrope,system-ui,-apple-system,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}'
  + '.pdm-lang[hidden]{display:none}.pdm-lang svg.pdm-cv{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:2.4;opacity:.7;transition:transform .2s}.pdm-lang[aria-expanded=true] svg.pdm-cv{transform:rotate(180deg)}'
  + '.pdm-langs{display:grid;grid-template-columns:1fr 1fr;gap:0 4px;margin:0 12px 8px;padding:6px;border-radius:15px;background:rgba(255,255,255,.05)}.pdm-langs[hidden]{display:none}'
  + '.pdm-lg{display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 10px;border-radius:10px;color:rgba(255,255,255,.88);font-size:14px;font-weight:600;text-decoration:none}.pdm-lg.on,.pdm-lg:active{background:rgba(91,141,239,.18);color:#fff}'

  + '.pdm-list{list-style:none;margin:0;padding:4px 12px 6px}'
  + '.pdm-list li{margin:0}'
  + '.pdm-link{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;min-height:50px;'
  + 'padding:10px 14px;border-radius:13px;text-decoration:none;color:#fff;'
  + 'font-size:16.5px;font-weight:700;letter-spacing:-.2px;line-height:1.25;'
  + '-webkit-tap-highlight-color:transparent;transition:background .2s}'
  + '.pdm-link:active{background:rgba(255,255,255,.09)}'
  + '.pdm-link small{display:block;width:100%;font-size:12px;font-weight:500;letter-spacing:.2px;'
  + 'color:rgba(255,255,255,.45);margin-top:3px}'
  + '.pdm-link.cur{background:rgba(91,141,239,.14);color:#fff}'
  + '.pdm-link.cur small{color:rgba(139,195,74,.85)}'

  + '.pdm-grp>summary{list-style:none;position:relative;padding-right:44px;cursor:pointer!important}.pdm-grp>summary::-webkit-details-marker{display:none}'
  + '.pdm-grp>summary::after{content:"";position:absolute;right:20px;top:50%;width:9px;height:9px;margin-top:-7px;border-right:2px solid rgba(255,255,255,.6);border-bottom:2px solid rgba(255,255,255,.6);transform:rotate(45deg);transition:transform .2s}'
  + '.pdm-grp[open]>summary::after{transform:rotate(-135deg);margin-top:-2px}'
  + '.pdm-sub{display:block;padding:12px 14px 12px 28px;border-radius:11px;color:rgba(255,255,255,.86);font-size:15px;font-weight:600;text-decoration:none}'
  + '.pdm-sub.cur,.pdm-sub:active{background:rgba(91,141,239,.14);color:#fff}'
  + 'html[dir=rtl] .pdm-grp>summary{padding-right:14px;padding-left:44px}html[dir=rtl] .pdm-grp>summary::after{right:auto;left:20px}html[dir=rtl] .pdm-sub{padding:12px 28px 12px 14px}'
  + '.pdm-sep{height:1px;margin:8px 26px;background:rgba(255,255,255,.09)}'
  + '.pdm-foot{margin-top:auto;position:sticky;bottom:0;padding:14px 20px calc(10px + max(18px,env(safe-area-inset-bottom)));display:flex;'
  + 'flex-direction:column;gap:9px;'
  + 'background:linear-gradient(180deg,rgba(13,21,36,0) 0%,#0d1524 26%,#0d1524 100%)}'
  + '.pdm-cta{display:flex;align-items:center;justify-content:center;gap:9px;min-height:48px;'
  + 'border-radius:100px;text-decoration:none;font-size:15px;font-weight:700;'
  + '-webkit-tap-highlight-color:transparent;transition:transform .2s}'
  + '.pdm-cta:active{transform:scale(.98)}'
  + '.pdm-cta svg{width:18px;height:18px;flex:0 0 18px}'
  + '.pdm-cta.red{background:#c0392b;color:#fff}'
  + '.pdm-cta.green{background:#25d366;color:#08240f}'
  + '.pdm-cta.ghost{background:rgba(255,255,255,.06);color:#fff;border:1px solid rgba(255,255,255,.16)}'
  + '.pdm-tel{direction:ltr;unicode-bidi:isolate}'
  /* telefoni bassi: WhatsApp e telefono sulla stessa riga, così il menu ha più spazio */
  + '@media(max-height:740px){.pdm-foot{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-bottom:max(12px,env(safe-area-inset-bottom))}.pdm-foot .red{grid-column:1/-1}.pdm-foot .pdm-mail{display:none}.pdm-foot .ghost{font-size:14px;gap:6px;white-space:nowrap}.pdm-foot .ghost svg{width:15px;height:15px;flex:0 0 15px}}'
  + '.pdm-mail{display:block;text-align:center;padding:6px 0 2px;font-size:12.5px;'
  + 'color:rgba(255,255,255,.5);text-decoration:none;word-break:break-all}'

  /* mentre il menu è aperto: blocca lo scroll e nascondi il selettore lingua */
  + 'body.pdm-open{overflow:hidden!important}'
  + 'body.pdm-open .pdlang{opacity:0;visibility:hidden;pointer-events:none}'
  + '@media(prefers-reduced-motion:reduce){.pdm-panel,.pdm-scrim{transition:none}}';

  function el(tag, cls, html){ var n=document.createElement(tag); if(cls) n.className=cls; if(html!=null) n.innerHTML=html; return n; }

  function build(){
    var st = el('style'); st.textContent = CSS; document.head.appendChild(st);

    var here = location.pathname.toLowerCase();

    var scrim = el('div','pdm-scrim');
    var panel = el('div','pdm-panel');
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-modal','true');
    panel.setAttribute('aria-label',MENU_TXT);

    var logo = document.querySelector('.brand img, .nav-logo img, #logoTop img');
    var logoSrc = logo ? logo.getAttribute('src') : '/pandoora_logo.webp';

    var head = el('div','pdm-head');
    var lg = el('a'); lg.href=T?'/'+PD_LANG+'/':'/'; lg.innerHTML='<img src="'+logoSrc+'" alt="Pan.door.a" width="51" height="34">';
    var cl = el('button','pdm-close','<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>');
    cl.type='button'; cl.setAttribute('aria-label',CLOSE_TXT);
    /* lingua anche dentro il menu: sul telefono il bottone fisso in basso si nasconde quando a schermo c'è un modulo */
    var lb = el('button','pdm-lang'), lz = el('div','pdm-langs');
    lb.type='button'; lb.hidden = lz.hidden = true; lb.setAttribute('aria-expanded','false'); lb.setAttribute('aria-controls','pdm-langs'); lz.id='pdm-langs';
    function lingue(){
      var w = document.querySelector('.pdlang'); if(!w || lz.firstChild) return;
      lb.innerHTML = w.querySelector('.pdlang-cur').outerHTML + '<span>' + w.querySelector('.pdlang-code').textContent + '</span><svg class="pdm-cv" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
      [].forEach.call(w.querySelectorAll('.pdlang-opt'), function(o){
        var a = o.cloneNode(true), ck = a.querySelector('.pdlang-ck'); if(ck) a.removeChild(ck);
        a.className = 'pdm-lg' + (o.classList.contains('on') ? ' on' : ''); a.removeAttribute('role');
        if(o.classList.contains('on')){ a.setAttribute('aria-current','true'); lb.setAttribute('aria-label', (PD_LANG ? 'Language: ' : 'Lingua: ') + a.textContent); a.addEventListener('click', function(e){ e.preventDefault(); }); }
        lz.appendChild(a);
      });
      lb.hidden = false;
    }
    lb.addEventListener('click', function(){ lz.hidden = !lz.hidden; lb.setAttribute('aria-expanded', String(!lz.hidden)); if(!lz.hidden) panel.scrollTop = 0; });
    head.appendChild(lg); head.appendChild(lb); head.appendChild(cl); panel.appendChild(head); panel.appendChild(lz);

    var ul = el('ul','pdm-list');
    LINKS.forEach(function(l){
      var li = el('li');
      if(l.sub){
        var d = el('details','pdm-grp');
        d.appendChild(el('summary','pdm-link', l.t + '<small>' + l.s + '</small>'));
        l.sub.forEach(function(x){
          var sa = el('a','pdm-sub' + (x[0]===here ? ' cur' : ''), x[1]);
          sa.href = x[0]; if(x[0]===here) d.open = true;
          d.appendChild(sa);
        });
        li.appendChild(d); ul.appendChild(li); return;
      }
      var a = el('a','pdm-link' + (l.h.toLowerCase()===here ? ' cur' : ''));
      a.href = l.h;
      a.innerHTML = l.t + '<small>' + l.s + '</small>';
      li.appendChild(a); ul.appendChild(li);
    });
    panel.appendChild(ul);
    panel.appendChild(el('div','pdm-sep'));

    var foot = el('div','pdm-foot');
    foot.innerHTML =
      '<a class="pdm-cta red" href="'+QUOTE_URL+'">'+QUOTE_TXT+'</a>'
    + '<a class="pdm-cta green" href="'+WA+'" target="_blank" rel="noopener">'
    + '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.96L2 22l5.25-1.38a9.9 9.9 0 004.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.06c-.24.68-1.42 1.31-1.95 1.36-.5.05-.96.23-3.24-.68-2.73-1.08-4.45-3.87-4.58-4.05-.13-.18-1.09-1.45-1.09-2.76s.69-1.96.93-2.23c.24-.27.53-.34.7-.34l.5.01c.16.01.38-.06.59.45.24.57.8 1.98.87 2.12.07.14.12.31.02.49-.09.18-.14.29-.28.45l-.42.49c-.14.14-.28.29-.12.57.16.27.72 1.18 1.54 1.92 1.06.94 1.95 1.23 2.23 1.37.27.14.43.12.59-.07.16-.18.68-.79.86-1.07.18-.27.36-.22.61-.13.24.09 1.55.73 1.82.86.27.14.45.2.51.32.07.11.07.63-.17 1.31z"/></svg>'
    + 'WhatsApp</a>'
    + '<a class="pdm-cta ghost" href="tel:'+PHONE+'">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.8 19.8 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.8 19.8 0 012.12 4.2 2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0122 16.92z"/></svg>'
    + '<span class="pdm-tel">'+PHONE_LABEL+'</span></a>'
    + '<a class="pdm-mail" href="mailto:'+MAIL+'">'+MAIL+'</a>';
    panel.appendChild(foot);

    document.body.appendChild(scrim);
    document.body.appendChild(panel);

    /* bottone: usa quello esistente se c'è, altrimenti creane uno */
    var triggers = [].slice.call(document.querySelectorAll('.burger'));
    if(!triggers.length){
      var b = el('button','pdm-burger','<span></span><span></span><span></span>');
      b.type='button'; b.setAttribute('aria-label',OPEN_TXT);
      document.body.appendChild(b);
      triggers = [b];
    }

    var lastFocus = null;
    function open(){
      lastFocus = document.activeElement; lingue();
      document.body.classList.add('pdm-open');
      triggers.forEach(function(t){ t.setAttribute('aria-expanded','true'); });
      panel.setAttribute('tabindex','-1');
      setTimeout(function(){ try{ cl.focus(); }catch(e){} }, 60);
    }
    function close(){
      document.body.classList.remove('pdm-open');
      triggers.forEach(function(t){ t.setAttribute('aria-expanded','false'); });
      if(lastFocus && lastFocus.focus){ try{ lastFocus.focus(); }catch(e){} }
    }
    function toggle(e){
      if(e){ e.preventDefault(); e.stopPropagation(); }
      document.body.classList.contains('pdm-open') ? close() : open();
    }

    triggers.forEach(function(t){
      t.setAttribute('aria-expanded','false');
      t.setAttribute('aria-controls','pdm-panel');
      t.style.touchAction = 'manipulation';
      t.addEventListener('click', toggle, false);
    });
    panel.id = 'pdm-panel';

    /* desktop: se la pagina non ha un menu completo, mostra un pulsante "Menu" */
    var MENU_LBL = {de:'Menü',fr:'Menu',es:'Menú',pt:'Menu',nl:'Menu',pl:'Menu',cs:'Menu',sk:'Menu',sl:'Meni',hr:'Izbornik',sr:'Meni',sq:'Menu',el:'Μενού',tr:'Menü',ar:'القائمة',zh:'菜单',ro:'Meniu',hu:'Menü',bg:'Меню',sv:'Meny',da:'Menu',no:'Meny',fi:'Valikko',lt:'Meniu',lv:'Izvēlne',et:'Menüü',en:'Menu'}[PD_LANG] || 'Menu';
    var db = el('button','pdm-deskbtn','<span class="pdm-db-ic" aria-hidden="true"><i></i><i></i><i></i></span><span>'+MENU_LBL+'</span>');
    db.type='button'; db.setAttribute('aria-label',OPEN_TXT); db.setAttribute('aria-controls','pdm-panel'); db.setAttribute('aria-expanded','false');
    db.addEventListener('click', toggle, false);
    triggers.push(db);
    var isHome = /^\/([a-z]{2}\/)?$/.test(location.pathname);
    function fullNav(){
      var navs=[].slice.call(document.querySelectorAll('.topnav, header nav, nav#nav, .nav-links'));
      for(var i=0;i<navs.length;i++){
        var n=0; [].slice.call(navs[i].querySelectorAll('a')).forEach(function(a){ if(a.offsetWidth && !/indietro|back|retour|zur(ü|u)ck|atr(á|a)s|terug|wstecz|zpět|späť|nazaj|natrag|nazad|prapa|πίσω|geri|înapoi|vissza|назад|tillbaka|tilbage|takaisin|atgal|atpakaļ|tagasi|preventiv|quote|angebot|devis|presupuesto/i.test(a.textContent)) n++; });
        if(n>=3) return true;
      }
      return false;
    }
    var tb = document.querySelector('.topbar');
    if(tb){ var tn = tb.querySelector('.topnav'); db.classList.add('inl'); if(tn){ tn.insertBefore(db, tn.firstChild); } else { tb.appendChild(db); db.style.marginLeft='14px'; } }
    else { document.body.appendChild(db); }
    function placeDesk(){
      var need = window.innerWidth > 1080 && !isHome && !fullNav();
      db.style.display = need ? 'inline-flex' : 'none';
      if(!need || db.classList.contains('inl')) return;
      var sb = document.querySelector('.pdshop--fixed');
      var right = 24;
      if(sb){ var r = sb.getBoundingClientRect(); if(r.width && r.top < 90) right = Math.round(window.innerWidth - r.left + 14); }
      db.style.right = right + 'px';
    }
    placeDesk(); window.addEventListener('resize', placeDesk); window.addEventListener('load', function(){ placeDesk(); setTimeout(placeDesk, 1200); });

    cl.addEventListener('click', function(e){ e.preventDefault(); close(); });
    scrim.addEventListener('click', close);
    document.addEventListener('keydown', function(e){ if(e.key==='Escape') close(); });
    panel.addEventListener('click', function(e){
      var a = e.target.closest ? e.target.closest('a') : null;
      if(a) close();
    });
    window.addEventListener('pagehide', close);
  }


  /* ── rete lenta / CDN irraggiungibile: se GSAP non arriva, mostra comunque i contenuti ──
     Su mobile capita che la libreria di animazione non si carichi: senza questa rete
     di sicurezza la pagina resterebbe bianca perché i blocchi partono con opacity:0. */
  function gsapFallback(){
    var usesGsap = !!document.querySelector('script[src*="gsap"]');
    if(!usesGsap || window.gsap) return;
    var revealed = 0;
    document.querySelectorAll('section,header,footer,nav,div,h1,h2,h3,h4,p,li,span,a,img').forEach(function(n){
      if(n.closest('.pdm-panel,.pdm-scrim,.pdlang,#cur,#curRing,#intro')) return;
      var cs = getComputedStyle(n);
      if(cs.display === 'none' || cs.visibility === 'hidden') return;
      if(parseFloat(cs.opacity) === 0){
        n.style.setProperty('opacity','1','important');
        if(cs.transform && cs.transform !== 'none') n.style.setProperty('transform','none','important');
        revealed++;
      }
    });
    var intro = document.getElementById('intro');
    if(intro){ intro.style.display = 'none'; document.body.classList.remove('introing'); }
    document.documentElement.style.overflowY = 'auto';
    if(revealed) try{ console.warn('[pandoora] GSAP non caricato: contenuti mostrati senza animazioni ('+revealed+' elementi)'); }catch(e){}
  }
  window.addEventListener('load', function(){ setTimeout(gsapFallback, 2500); });

  /* pulsante Pandoora Shop in alto a destra */
  if(!document.querySelector('script[src="/shop-badge.js"]')){var ss=document.createElement('script');ss.src='/shop-badge.js';ss.defer=true;document.head.appendChild(ss);}

  function avvia(){
    lingua();
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  }
  if(PD_LANG && !window.PD_NAV){
    var ms = document.createElement('script'); ms.src = '/assets/menu/' + PD_LANG + '.js'; ms.onload = ms.onerror = avvia; document.head.appendChild(ms);
  } else avvia();
})();

/* pd-pin-save: pulsante "Salva su Pinterest" sulle foto delle gallerie (nessuno script esterno) */
(function(){
  if(window.__pdPinSave) return; window.__pdPinSave = 1;
  var L = (document.documentElement.lang || 'it').slice(0,2);
  var T = {it:'Salva', en:'Save', de:'Merken', fr:'Enregistrer', es:'Guardar', nl:'Bewaren', pt:'Guardar', pl:'Zapisz'}[L] || 'Save';
  var SVG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="#fff" d="M12 2a10 10 0 0 0-3.64 19.31c-.09-.79-.17-2 .03-2.86l1.2-5.07s-.3-.61-.3-1.5c0-1.41.82-2.46 1.83-2.46.87 0 1.29.65 1.29 1.43 0 .87-.55 2.17-.84 3.38-.24 1.01.51 1.83 1.5 1.83 1.8 0 3.19-1.9 3.19-4.64 0-2.43-1.75-4.13-4.24-4.13-2.89 0-4.58 2.17-4.58 4.4 0 .87.34 1.81.76 2.32.08.1.09.19.07.29l-.28 1.15c-.05.19-.15.23-.34.14-1.27-.59-2.06-2.44-2.06-3.93 0-3.2 2.33-6.14 6.71-6.14 3.52 0 6.26 2.51 6.26 5.86 0 3.5-2.2 6.31-5.26 6.31-1.03 0-2-.53-2.33-1.17l-.63 2.42c-.23.88-.85 1.99-1.27 2.66A10 10 0 1 0 12 2z"/></svg>';
  function css(){
    var s = document.createElement('style');
    s.textContent = '.pd-pin-wrap{position:relative}.pd-pin{position:absolute;top:10px;left:10px;z-index:3;display:inline-flex;align-items:center;gap:6px;padding:7px 12px 7px 9px;border:0;border-radius:20px;background:#e60023;color:#fff;font:600 13px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;cursor:pointer;opacity:0;transition:opacity .2s;box-shadow:0 2px 8px rgba(0,0,0,.18)}'
      + '.pd-pin-wrap:hover .pd-pin,.pd-pin:focus-visible{opacity:1}@media (hover:none){.pd-pin{opacity:.92;padding:6px 10px 6px 8px;font-size:12px}}'
      + '@media (max-width:600px){.pg-foto-grid .pd-pin{top:6px;left:6px;padding:0;width:34px;height:34px;min-height:0!important;justify-content:center;border-radius:50%}.pg-foto-grid .pd-pin span{display:none}}';   // sul telefono solo il simbolo: la foto resta libera
    document.head.appendChild(s);
  }
  function abs(u){ var a = document.createElement('a'); a.href = u; return a.href; }
  function jpg(src){
    var m = src.match(/\/assets\/ambienti\/(.+?)(?:-(?:480|800|960|1024|1254|1536))?\.webp(?:\?.*)?$/);
    return m ? abs('/assets/pinterest/' + m[1] + '.jpg') : null;
  }
  function pagina(){
    var c = document.querySelector('link[rel="canonical"]');
    var u = c ? c.href : location.href.split('#')[0];
    return u + (u.indexOf('?') < 0 ? '?' : '&') + 'utm_source=pinterest&utm_medium=social&utm_campaign=salva';
  }
  function init(){
    var imgs = document.querySelectorAll('.pg-foto-grid figure img');
    if(!imgs.length) return; css();
    imgs.forEach(function(img){
      var fig = img.closest('figure'); if(!fig || fig.querySelector('.pd-pin')) return;
      fig.classList.add('pd-pin-wrap');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pd-pin';
      b.setAttribute('aria-label', T + ' su Pinterest'.replace(' su', L === 'it' ? ' su' : ' on'));
      b.innerHTML = SVG + '<span>' + T + '</span>';
      var j = jpg(img.currentSrc || img.src), ok = null;
      function prova(){ if(ok !== null || !j) return; var t = new Image(); t.onload = function(){ ok = true; }; t.onerror = function(){ ok = false; }; t.src = j; }
      fig.addEventListener('mouseenter', prova); fig.addEventListener('touchstart', prova, {passive:true});
      b.addEventListener('click', function(e){
        e.preventDefault(); e.stopPropagation();
        var media = (j && ok !== false) ? j : abs(img.currentSrc || img.src);
        var u = 'https://www.pinterest.com/pin/create/button/?url=' + encodeURIComponent(pagina())
              + '&media=' + encodeURIComponent(media) + '&description=' + encodeURIComponent((img.alt || document.title) + ' – Pandoora');
        window.open(u, 'pin', 'width=750,height=620,noopener');
      });
      fig.appendChild(b);
    });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* foto grandi (31/12/2026): chi tocca una foto delle gallerie la vede a tutto schermo. Prima il tocco non faceva niente. */
(function(){
  if(window.__pdFoto) return; window.__pdFoto = 1;
  var L = (document.documentElement.lang || 'it').slice(0,2), G = '.pg-foto-grid,.pdfoto-grid,.ft-row,.ft-gr,.ft-d2,.ft-in,.ft-2';
  var T = ({it:['Ingrandisci','Chiudi','Foto precedente','Foto successiva'],en:['Enlarge','Close','Previous photo','Next photo'],de:['Vergrößern','Schließen','Vorheriges Foto','Nächstes Foto'],fr:['Agrandir','Fermer','Photo précédente','Photo suivante'],es:['Ampliar','Cerrar','Foto anterior','Foto siguiente'],hr:['Povećaj','Zatvori','Prethodna fotografija','Sljedeća fotografija'],sq:['Zmadho','Mbyll','Fotoja e mëparshme','Fotoja tjetër'],pt:['Ampliar','Fechar','Foto anterior','Foto seguinte'],nl:['Vergroten','Sluiten','Vorige foto','Volgende foto'],pl:['Powiększ','Zamknij','Poprzednie zdjęcie','Następne zdjęcie'],sl:['Povečaj','Zapri','Prejšnja fotografija','Naslednja fotografija'],sr:['Uvećaj','Zatvori','Prethodna fotografija','Sledeća fotografija']})[L] || ['Enlarge','Close','Previous photo','Next photo'];
  var D, I, C, lista = [], n = 0;
  function grande(img){   // la versione più larga che c'è
    var m = 0, u = img.currentSrc || img.src;
    (img.getAttribute('srcset') || '').split(',').forEach(function(x){ var p = x.trim().split(/\s+/), w = parseInt(p[1], 10) || 0; if(w > m){ m = w; u = p[0]; } });
    return u;
  }
  function mostra(k){
    n = (k + lista.length) % lista.length; var i = lista[n], f = i.closest('figure'), c = f && f.querySelector('figcaption');
    I.src = grande(i); I.alt = i.alt || ''; C.textContent = c ? c.textContent.trim() : '';
    D.classList.toggle('una', lista.length < 2);
  }
  function crea(){
    var s = document.createElement('style');
    s.textContent = '.pdz{border:0;padding:0;margin:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;background:rgba(9,14,24,.94);color:#fff;overflow:hidden}.pdz[open]{display:grid;grid-template-rows:minmax(0,1fr) auto;place-items:center}.pdz::backdrop{background:none}'
      + '.pdz img{max-width:100vw;max-height:100%;width:auto;height:auto;object-fit:contain}.pdz p{margin:0;padding:14px 74px 22px;font:600 15px/1.4 Manrope,system-ui,sans-serif;text-align:center;color:#fff;min-height:24px}'
      + '.pdz button{position:absolute;width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font:400 26px/1 system-ui,sans-serif;cursor:pointer;display:grid;place-items:center}.pdz button:focus-visible{outline:3px solid #fff}'
      + '.pdz .x{top:14px;right:14px}.pdz .p{left:12px;bottom:14px}.pdz .s{right:12px;bottom:14px}.pdz.una .p,.pdz.una .s{display:none}.pd-zo{cursor:zoom-in!important}.pd-zo:focus-visible{outline:3px solid #1f5bd0;outline-offset:3px}';
    document.head.appendChild(s);
    D = document.createElement('dialog'); D.className = 'pdz'; D.setAttribute('aria-label', T[0]);
    D.innerHTML = '<img alt=""><p></p><button type="button" class="x" aria-label="' + T[1] + '">\u00d7</button><button type="button" class="p" aria-label="' + T[2] + '">\u2039</button><button type="button" class="s" aria-label="' + T[3] + '">\u203a</button>';
    document.body.appendChild(D); I = D.querySelector('img'); C = D.querySelector('p');
    D.addEventListener('click', function(e){ var b = e.target.closest('button'); if(b && b.className === 'p') return mostra(n - 1); if(b && b.className === 's') return mostra(n + 1); if(e.target !== I) D.close(); });
    D.addEventListener('keydown', function(e){ if(e.key === 'ArrowLeft') mostra(n - 1); if(e.key === 'ArrowRight') mostra(n + 1); });
    D.addEventListener('close', function(){ document.documentElement.style.overflow = ''; I.removeAttribute('src'); });
  }
  function apri(img){
    if(!D) crea(); var g = img.closest(G);
    lista = [].filter.call(g ? g.querySelectorAll('img') : [img], function(x){ return !x.closest('a'); });
    mostra(Math.max(0, lista.indexOf(img))); document.documentElement.style.overflow = 'hidden'; D.showModal();
  }
  function init(){
    if(!window.HTMLDialogElement) return;
    [].forEach.call(document.querySelectorAll(G), function(g){ [].forEach.call(g.querySelectorAll('img'), function(i){
      if(i.closest('a') || i.classList.contains('pd-zo')) return;
      i.classList.add('pd-zo'); i.tabIndex = 0; i.setAttribute('role', 'button'); i.setAttribute('aria-label', T[0] + (i.alt ? ': ' + i.alt : ''));
    }); });
    document.addEventListener('click', function(e){ var i = e.target; if(i && i.classList && i.classList.contains('pd-zo')) apri(i); });
    document.addEventListener('keydown', function(e){ var i = e.target; if((e.key === 'Enter' || e.key === ' ') && i && i.classList && i.classList.contains('pd-zo')){ e.preventDefault(); apri(i); } });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* telefono: gli approfondimenti lunghi si aprono con un tocco (31/12/2026). Il testo resta tutto nella pagina: Google, ChatGPT e la ricerca del telefono lo leggono lo stesso. */
(function(){
  if(window.__pdSez || !window.matchMedia || !matchMedia('(max-width:760px)').matches) return; window.__pdSez = 1;
  function apri(s, si){ var b = s.__b, c = s.__c; if(!c) return; b.setAttribute('aria-expanded', si ? 'true' : 'false'); if(si) c.removeAttribute('hidden'); else c.setAttribute('hidden', 'until-found'); }
  function titolo(s){ var a = s.children[0], b = s.children[1]; return a && a.tagName === 'H2' ? a : b && b.tagName === 'H2' ? b : null; }   // a volte prima del titolo c'è un'etichetta
  function init(){
    var fatto = 0;
    [].forEach.call(document.querySelectorAll('.sb-in'), function(box){
      var S = [].filter.call(box.children, function(x){ return x.classList.contains('sb-sec') && titolo(x) && !x.querySelector('iframe,script'); });
      if(S.length < 8) return; fatto = 1;
      S.forEach(function(s, i){
        var h = titolo(s), c = document.createElement('div'), b = document.createElement('button');
        while(h.previousElementSibling) h.previousElementSibling.remove();
        while(h.nextSibling) c.appendChild(h.nextSibling);
        c.id = (s.id || 'sb-' + i) + '-testo'; s.appendChild(c); s.classList.add('sb-ric');
        b.type = 'button'; b.className = 'sb-apri'; b.setAttribute('aria-controls', c.id); while(h.firstChild) b.appendChild(h.firstChild); h.appendChild(b);
        s.__b = b; s.__c = c; apri(s, i === 0);
        b.addEventListener('click', function(){ apri(s, b.getAttribute('aria-expanded') !== 'true'); });
        c.addEventListener('beforematch', function(){ apri(s, true); });
      });
      var toc = box.querySelector(':scope>.sb-toc'); if(toc) toc.style.display = 'none';   // i titoli chiusi fanno già da indice
    });
    if(!fatto) return;
    var st = document.createElement('style');
    st.textContent = '.sb-ric{margin:0!important;padding:0!important;border-bottom:1px solid rgba(128,136,150,.32)}.sb-ric>h2{margin:0!important;padding:0!important}.sb-apri{display:flex!important;width:100%;min-height:58px;justify-content:space-between;align-items:center;gap:16px;padding:14px 2px;margin:0;border:0;border-radius:0!important;background:none;color:inherit;font:inherit;font-size:19px;line-height:1.25;letter-spacing:-.2px;text-align:start;cursor:pointer}'
      + '.sb-apri::after{content:"";flex:none;width:11px;height:11px;border-right:2px solid;border-bottom:2px solid;transform:translateY(-3px) rotate(45deg);transition:transform .25s;opacity:.7}.sb-apri[aria-expanded=true]::after{transform:translateY(3px) rotate(225deg)}.sb-apri:focus-visible{outline:3px solid #1f5bd0;outline-offset:2px}.sb-ric>div:not([hidden]){padding:2px 0 26px}.sb-ric>div>:first-child{margin-top:0}';
    document.head.appendChild(st);
    function vai(){ var id = decodeURIComponent(location.hash.slice(1)), e = id && document.getElementById(id), s = e && e.closest('.sb-ric'); if(s){ apri(s, true); setTimeout(function(){ e.scrollIntoView({block: 'start'}); }, 30); } }
    window.addEventListener('hashchange', vai); if(location.hash) vai();
    document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a[href^="#"]'); if(a && a.getAttribute('href') === location.hash) vai(); });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
