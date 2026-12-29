/* PAN.DOOR.A — download dei cataloghi PDF: solo con nome e telefono, 29/12/2026.
   Il modulo (form.ct-form) va alla funzione "pd/catalogo": lei controlla i dati, salva il contatto, avvisa ordini@ e risponde con i link.
   I PDF sul sito sono cifrati (/assets/cataloghi/*.bin): senza la risposta del server non si aprono. Prefisso e cifre li controlla pd-tel.js. */
(function () {
  if (window.__pdCat) return; window.__pdCat = 1;
  var API = window.PD_CAT_API || 'https://nvfbnwioyqifmftrpnbx.supabase.co/functions/v1/pd/catalogo', D = document;
  var F = [].slice.call(D.querySelectorAll('form.ct-form')); if (!F.length) return;
  var LG = (D.documentElement.lang || 'it').slice(0, 2).toLowerCase(); if (LG === 'nb') LG = 'no';
  var UA = navigator.userAgent || '', IOS = /iP(hone|ad|od)/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  var APP = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|Line\/|LinkedInApp|Pinterest|; wv\)/i.test(UA);   // pagina aperta dentro un'app: lì i download non partono, il PDF si apre
  var KS = 'pdCatChi';
  function errore(el, msg) {
    var p = D.getElementById(el.id + '-er');
    if (!p) { if (!msg) return; p = D.createElement('p'); p.id = el.id + '-er'; p.className = 'ct-er'; p.setAttribute('role', 'alert'); el.parentNode.insertBefore(p, el.nextSibling); el.setAttribute('aria-describedby', p.id); }
    p.textContent = msg || ''; p.hidden = !msg; if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  function nomeOk(v) { try { return (v.match(new RegExp('\\p{L}', 'gu')) || []).length > 1; } catch (e) { return v.replace(/[\d\s.,;:_-]/g, '').length > 1; } }
  function scelti(f) { return [].slice.call(f.querySelectorAll('[name=Catalogo]:checked')); }
  function b64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }

  /* il file cifrato arriva dal nostro sito e si apre qui. Se qualcosa non va, il PDF lo manda il server */
  function scarica(x, b) {
    var testo = b.innerHTML, via = function () { location.href = x.url; };
    if (APP) { location.href = x.url + '&v=1'; return; }
    if (IOS || !x.k || !window.crypto || !crypto.subtle || !window.fetch) { via(); return; }
    b.setAttribute('aria-disabled', 'true');
    fetch('/assets/cataloghi/' + x.id + '.bin').then(function (r) {
      if (!r.ok) throw 0; var tot = +r.headers.get('content-length') || 0;
      if (!r.body || !tot) return r.arrayBuffer();
      var l = r.body.getReader(), pezzi = [], n = 0;
      return (function avanti() { return l.read().then(function (p) { if (p.done) return new Blob(pezzi).arrayBuffer(); pezzi.push(p.value); n += p.value.length; b.textContent = Math.min(99, Math.round(n / tot * 100)) + '%'; return avanti(); }); })();
    }).then(function (d) {
      return crypto.subtle.importKey('raw', b64(x.k), 'AES-GCM', false, ['decrypt']).then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(d, 0, 12) }, k, new Uint8Array(d, 12)); });
    }).then(function (p) {
      var u = URL.createObjectURL(new Blob([p], { type: 'application/pdf' })), a = D.createElement('a');
      a.href = u; a.download = x.file; a.style.display = 'none'; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
    }).catch(via).then(function () { b.innerHTML = testo; b.removeAttribute('aria-disabled'); });
  }
  function chiedi(dati) {
    var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 45000);
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(dati), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); }).then(function (j) { clearTimeout(tm); return j; });
  }
  function pronto(f, nome, file, dati) {
    var o = f.dataset, box = D.createElement('div'), h = D.createElement('h3'), ul = D.createElement('ul'), primo = null;
    box.className = 'ct-ok'; box.tabIndex = -1; box.setAttribute('role', 'status'); h.textContent = o.ok.replace('{n}', nome); box.appendChild(h); box.appendChild(ul);
    file.forEach(function (x) {
      var op = f.querySelector('[name=Catalogo][value="' + x.id + '"]'), im = op && op.parentNode.querySelector('img'), li = D.createElement('li'), a = D.createElement('a'), q = D.createElement('a');
      if (im) { im = im.cloneNode(); im.alt = ''; li.appendChild(im); }
      /* #/nome.pdf: così nelle "Ultime azioni" si legge "Download PDF" e non "Link esterno" */
      a.className = 'ct-b'; a.href = x.url + '#/' + x.file; a.rel = 'nofollow'; a.textContent = (op && op.parentNode.querySelector('b') || {}).textContent || x.nome;
      a.addEventListener('click', function (e) { e.preventDefault(); if (a.getAttribute('aria-disabled') !== 'true') scarica(x, a); });
      q.className = 'ct-qui'; q.href = x.url + '&v=1#/' + x.file; q.target = '_blank'; q.rel = 'nofollow noopener'; q.textContent = o.apri;
      li.appendChild(a); li.appendChild(q); ul.appendChild(li); primo = primo || function () { scarica(x, a); };
    });
    /* il catalogo che non aveva scelto: un tocco, i dati li ha già lasciati */
    [].forEach.call(f.querySelectorAll('[name=Catalogo]:not(:checked)'), function (op) {
      var li = D.createElement('li'), im = op.parentNode.querySelector('img').cloneNode(), a = D.createElement('button'), pronta = null; im.alt = ''; a.type = 'button'; a.className = 'ct-b ct-b2'; a.textContent = op.parentNode.querySelector('b').textContent;
      a.addEventListener('click', function () {
        if (a.getAttribute('aria-disabled') === 'true') return; if (pronta) { scarica(pronta, a); return; }
        var testo = a.textContent; a.setAttribute('aria-disabled', 'true'); a.textContent = o.attendi; dati.Catalogo = [op.value];
        chiedi(dati).then(function (j) { if (!j || !j.ok || !j.file || !j.file.length) throw 0; pronta = j.file[0]; a.textContent = testo; a.removeAttribute('aria-disabled'); errore(a, ''); scarica(pronta, a); })
          .catch(function () { a.textContent = testo; a.removeAttribute('aria-disabled'); a.id = a.id || 'ct-altro'; errore(a, o.errore); });
      });
      li.appendChild(im); li.appendChild(a); ul.appendChild(li);
    });
    f.parentNode.replaceChild(box, f); box.focus({ preventScroll: true }); box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    D.documentElement.classList.remove('pd-scrive');
    if (file.length === 1 && !APP) primo();   // un solo catalogo: parte da solo. Dentro le app si tocca il pulsante
  }
  function invia(f) {
    var o = f.dataset, b = f.querySelector('[type=submit]'), n = f.querySelector('[name=Nome]').value.trim(), t = f.querySelector('[name=Telefono]').value.trim();
    if (o.via) return; o.via = '1'; var testo = b.innerHTML; b.disabled = true; b.textContent = o.attendi; errore(b, '');
    var dati = { Nome: n, Telefono: t, Catalogo: scelti(f).map(function (x) { return x.value; }), _lingua: LG, _pagina: location.pathname, _honey: (f.querySelector('[name=_honey]') || {}).value || '' };
    chiedi(dati).then(function (j) {
        if (j && j.campo === 'Nome') { fine(); errore(f.querySelector('[name=Nome]'), o.nome); f.querySelector('[name=Nome]').focus(); return; }
        if (!j || !j.ok || !j.file || !j.file.length) throw 0;
        try { localStorage.setItem(KS, JSON.stringify({ n: n, t: t, d: Date.now() })); } catch (e) {}
        pronto(f, n.split(/\s+/)[0], j.file, dati);
      }).catch(function () {
        fine(); errore(b, o.errore); var p = D.getElementById(b.id + '-er'), m = o.errore.match(/WhatsApp|واتساب/), a = D.createElement('a'); if (!m) return;
        a.href = 'https://wa.me/393884706887?text=' + encodeURIComponent(scelti(f).map(function (x) { return x.parentNode.querySelector('b').textContent; }).join(', ') + ' · ' + n); a.target = '_blank'; a.rel = 'noopener'; a.textContent = m[0];
        p.textContent = o.errore.slice(0, m.index); p.appendChild(a); p.appendChild(D.createTextNode(o.errore.slice(m.index + m[0].length)));
        if (window.pdEvento) window.pdEvento('preventivo', 'INVIO NON RIUSCITO (catalogo): ' + location.pathname);
      });
    function fine() { delete o.via; b.disabled = false; b.innerHTML = testo; }
  }
  F.forEach(function (f) {
    var n = f.querySelector('[name=Nome]'), t = f.querySelector('[name=Telefono]'), sc = f.querySelector('.ct-scelta');
    try { var x = JSON.parse(localStorage.getItem(KS) || 'null'); if (x && Date.now() - x.d < 7 * 864e5) { n.value = n.value || x.n; t.value = t.value || x.t; } } catch (e) {}
    n.addEventListener('input', function () { if (nomeOk(n.value)) errore(n, ''); });
    sc.addEventListener('change', function () { if (scelti(f).length) errore(sc.lastElementChild, ''); });
    /* i pulsanti "scarica" delle altre pagine arrivano con il catalogo già scelto: #catalogo-su-misura, #catalogo-glass */
    var daLink = function () { var o = D.getElementById(location.hash.slice(1)); if (!o || !o.classList.contains('ct-op') || !f.contains(o)) return; [].forEach.call(f.querySelectorAll('[name=Catalogo]'), function (c) { c.checked = o.contains(c); }); f.scrollIntoView({ block: 'start' }); };
    daLink(); window.addEventListener('hashchange', daLink);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { D.documentElement.classList.toggle('ct-vede', e[0].isIntersecting); }, { rootMargin: '-60px 0px -70px 0px' }).observe(f.parentNode);
  });
  /* prima nome e scelta (qui), poi il telefono (pd-tel.js), poi l'invio */
  window.addEventListener('submit', function (e) {
    var f = e.target; if (F.indexOf(f) < 0) return; var n = f.querySelector('[name=Nome]'), sc = f.querySelector('.ct-scelta').lastElementChild, no = !nomeOk(n.value), ns = !scelti(f).length;
    errore(n, no ? f.dataset.nome : ''); errore(sc, ns ? f.dataset.scegli : '');
    if (no || ns) { e.preventDefault(); e.stopImmediatePropagation(); if (no) n.focus(); else f.querySelector('[name=Catalogo]').focus(); }
  }, true);
  window.addEventListener('submit', function (e) {
    var f = e.target; if (F.indexOf(f) < 0 || e.defaultPrevented) return; e.preventDefault();
    var t = f.querySelector('[name=Telefono]'); if (t.value.replace(/\D/g, '').length < 8) { t.focus(); return; }
    invia(f);
  });
})();
