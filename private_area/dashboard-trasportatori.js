/* PAN.DOOR.A — dashboard · scheda Trasportatori (25/12/2026)
   Chi può portare la nostra merce: mappa, mezzi che hanno (furgoni, sponda, transpallet, muletto al seguito), express, groupage, prezzi online.
   La ricerca di ogni ora la fa la funzione Supabase "pd" (azioni tra, tra_giro, tra_uno, tra_salva, tra_auto): qui si mostra soltanto. Città e coordinate: luoghi.json (GeoNames).
   Usa le classi cp-* definite in dashboard-competitor.js. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NF = new Intl.NumberFormat('it-IT'), n = function (x) { return NF.format(Math.round(+x || 0)); };
  var piano = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim(); };
  var quando = function (t) { return t ? new Date(t * 1000).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'mai'; };
  var giorno = function (t) { return new Date(t * 1000).toLocaleDateString('it-IT'); };
  var store = { get: function (k, d) { try { var v = localStorage.getItem('pdlive_tra_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem('pdlive_tra_' + k, JSON.stringify(v)); } catch (e) {} } };
  var sec = $('#tab-trasportatori'); if (!sec) return;

  var SEDE = { nome: 'Fontanelle', cc: 'IT', a: 45.833, o: 12.466, sede: true };
  // chiave, nome nel filtro, nome breve sulla scheda, colore
  var COSE = [['furgoni', 'Furgoni', 'Furgoni', 'c'], ['camion', 'Camion', 'Camion', 'c'], ['sponda', 'Sponda idraulica', 'Sponda', 'a'], ['transpallet', 'Transpallet elettrico', 'Transpallet elettrico', 'a'], ['muletto', 'Muletto al seguito', 'Muletto al seguito', 'a'], ['gru', 'Gru', 'Gru', 'a'], ['scarico', 'Scaricano loro', 'Scaricano loro', 'a'],
    ['express', 'Express', 'Express', 'b'], ['groupage', 'Groupage', 'Groupage', 'c'], ['preventivo', 'Preventivo online', 'Preventivo online', 'b'], ['prezzi', 'Prezzi online', 'Prezzi online', 'b'], ['arredo', 'Mobili e porte', 'Mobili e porte', 'o'], ['fiere', 'Fiere e stand', 'Fiere e stand', 'o'], ['estero', 'Estero', 'Estero', 'o'], ['albo', 'Dice di essere all\'Albo', 'Albo (lo dicono loro)', 'o']];
  var SPEC = { frigo: 'Frigo', adr: 'Merci pericolose', eccezionali: 'Eccezionali', traslochi: 'Traslochi', magazzino: 'Magazzino' };
  var FONTI = { ricerca: 'ricerca a mano del 25/12/2026', osm: 'OpenStreetMap', web: 'ricerca su Google', subito: 'annuncio su Subito', facebook: 'Facebook', mano: 'aggiunto da voi' };
  var GRANDI = /^(brt|bartolini|gls|dhl|ups|fedex|tnt|sda|dpd|poste|hermes|inpost|mail ?boxes|mbe|(db )?schenker|dsv|dachser|kuehne|k[uü]hne|geodis|rhenus|fercam|gondrand|arco spediz|susa|ceva|xpo|raben|gefco|fiege|fm logistic|amazon|post nl|postnl|chronopost|colissimo|seur|mrw|nacex|correos|la poste|deutsche post|parcel)/i;
  var nomePaese = function (cc) { try { return new Intl.DisplayNames(['it'], { type: 'region' }).of(cc) || cc; } catch (e) { return cc; } };
  var bandiera = function (cc) { return /^[A-Z]{2}$/.test(cc || '') ? String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1)) : ''; };
  var km = function (a, b) { var r = Math.PI / 180, x = (b.o - a.o) * r * Math.cos((a.a + b.a) * r / 2), y = (b.a - a.a) * r; return Math.sqrt(x * x + y * y) * 6371; };

  var css = document.createElement('style');
  css.textContent =
    '#tr>.card,#tr-sotto>.card{margin-bottom:14px}.tr-n{display:flex;gap:6px 22px;flex-wrap:wrap;margin:10px 0 0;font-size:13.5px;color:var(--ink-2)}.tr-n b{color:var(--ink);font-size:17px;font-variant-numeric:tabular-nums;margin-right:0}.tr-p{font-size:14px;line-height:1.55;color:var(--ink-2);margin:0;max-width:95ch}' +
    '.tr-f{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}.tr-f label{display:grid;gap:5px;font-size:12px;color:var(--ink-2)}.tr-f input,.tr-f select,.tr-m input,.tr-m select,.tr-m textarea{background:var(--page);border:1px solid var(--line-2);border-radius:11px;padding:10px 12px;color:var(--ink);font:inherit;color-scheme:dark;width:100%}.tr-f input:focus,.tr-f select:focus,.tr-m input:focus,.tr-m select:focus,.tr-m textarea:focus{outline:2px solid var(--s1);outline-offset:0}' +
    '.tr-citta{position:relative;flex:1 1 260px;max-width:380px}.tr-sug{position:absolute;left:0;right:0;top:100%;z-index:900;background:#111a2c;border:1px solid var(--line-2);border-radius:12px;margin-top:4px;padding:4px;box-shadow:0 20px 40px -16px #000}.tr-sug button{display:flex;justify-content:space-between;gap:12px;width:100%;text-align:left;background:none;border:0;border-radius:8px;padding:9px 10px;cursor:pointer;color:var(--ink)}.tr-sug button.on,.tr-sug button:hover{background:rgba(79,140,255,.22)}.tr-sug small{color:var(--muted)}' +
    '.tr-c{display:flex;gap:7px;flex-wrap:wrap;margin-top:14px}.tr-c button{background:rgba(255,255,255,.03);border:1px solid var(--line-2);color:var(--ink-2);border-radius:20px;padding:8px 13px;cursor:pointer;font-size:13px}.tr-c button[aria-pressed=true]{background:#eef1f6;color:#0d1524;border-color:#eef1f6;font-weight:650}.tr-l{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;font-size:13px}' +
    '.tr-g{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(340px,1fr);gap:14px;margin-bottom:14px;align-items:stretch}.tr-g .map-card{display:flex;min-height:640px}.tr-g .map{flex:1;height:auto;min-height:640px}.tr-lista{display:flex;flex-direction:column;padding:16px 0 0!important}.tr-lista .cp-h{padding:0 16px;margin-bottom:8px}.tr-box{overflow:auto;max-height:660px;padding:0 16px 14px}' +
    '.tr-r{border-top:1px solid var(--line-2);padding:12px 0}.tr-r:first-child{border-top:0}.tr-r h4{margin:0;font-size:15px;line-height:1.35;display:flex;gap:8px;align-items:baseline}.tr-r h4 button{background:none;border:0;padding:0;font:inherit;font-weight:700;color:var(--ink);cursor:pointer;text-align:left}.tr-r h4 button:hover{text-decoration:underline}.tr-r h4 .d{margin-left:auto;font-size:13px;font-weight:600;color:var(--ink-2);white-space:nowrap;font-variant-numeric:tabular-nums}.tr-r .dove{font-size:13px;color:var(--ink-2);margin:2px 0 0}' +
    '.tr-b{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}.tr-b .cp-st{font-weight:600}.tr-b .cp-st.no{background:rgba(255,107,107,.14);color:#ff9b9b}.tr-b .cp-st.nuovo{background:rgba(34,196,147,.9);color:#06130e;font-weight:800}.tr-a{display:flex;gap:8px;flex-wrap:wrap;margin-top:9px}.tr-a a,.tr-a button{font-size:13px}.tr-a a.ghost{color:var(--ink)}' +
    '.tr-d{margin-top:10px;background:rgba(255,255,255,.03);border-radius:12px;padding:12px 14px;font-size:13px;line-height:1.5}.tr-d dl{display:grid;grid-template-columns:minmax(110px,auto) 1fr;gap:6px 14px;margin:0}.tr-d dt{color:var(--muted)}.tr-d dd{margin:0;overflow-wrap:anywhere}.tr-d q{color:var(--ink-2)}.tr-sel{box-shadow:inset 3px 0 0 var(--s5);padding-left:12px}' +
    '.tr-cl{display:grid;place-items:center;border-radius:50%;background:rgba(79,140,255,.88);border:2px solid rgba(255,255,255,.75);color:#fff;font-weight:750;font-size:12.5px;font-variant-numeric:tabular-nums}.tr-cl.g{background:rgba(176,124,255,.92)}.tr-qui{width:18px;height:18px;border-radius:50%;background:#ffc53d;border:3px solid #05080f;box-shadow:0 0 0 3px #ffc53d}' +
    '.tr-m{display:grid;gap:12px}.tr-m label{display:grid;gap:5px;font-size:12.5px;color:var(--ink-2)}.tr-m .due{display:grid;grid-template-columns:1fr 1fr;gap:12px}.tr-t{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:6px 18px}.tr-t div{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13.5px}.tr-t .seg button{padding:5px 10px}' +
    '.tr-o{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:4px 26px}.tr-o p{margin:3px 0 0;font-size:13.5px;line-height:1.5;color:var(--ink-2)}.tr-o div{padding:10px 0;border-top:1px solid var(--line-2)}' +
    '@media(max-width:1100px){.tr-g{grid-template-columns:minmax(0,1fr)}.tr-g .map-card,.tr-g .map{min-height:min(60vh,460px)}.tr-box{max-height:none}}@media(max-width:700px){.tr-f>label{flex:1 1 130px}.tr-f>label.tr-citta{max-width:none;flex-basis:100%}.tr-g .map-legend{bottom:30px}.tr-m .due{grid-template-columns:1fr}.tr-g .map,.tr-g .map-card{min-height:52vh}.tr-c button{padding:10px 14px}}';
  document.head.appendChild(css);

  var D = null, luogo = store.get('luogo', null) || SEDE, filtri = {}, raggio = '0', paese = '', tipo = '', anche = false, quanti = 40, aperto = 0, dett = {}, corsa = false, LU = null, mappa = null, strato = null, puntoQui = null, rend = null;
  sec.innerHTML = '<p id="tr-msg" class="small" role="status" style="margin:0 0 12px" hidden></p><div id="tr"><div class="card" id="tr-testa"><div class="empty">Apro i trasportatori…</div></div>' +
    '<div class="card" id="tr-cerca" hidden><h3>Ho un trasporto da fare</h3><div class="tr-f"><label class="tr-citta">Da dove parte (o dove arriva)<input id="tr-q" type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="tr-sug" placeholder="Per esempio Udine"><div class="tr-sug" id="tr-sug" role="listbox" hidden></div></label>' +
      '<label>Quanto lontano<select id="tr-km"><option value="0">Qualsiasi distanza</option><option value="20">Entro 20 km</option><option value="50">Entro 50 km</option><option value="100">Entro 100 km</option><option value="200">Entro 200 km</option></select></label>' +
      '<label>Paese<select id="tr-cc"></select></label><label>Chi<select id="tr-ti"><option value="">Tutti</option><option value="piccoli">Senza i grandi corrieri</option><option value="annunci">Solo annunci di privati</option><option value="pref">Solo i miei preferiti</option><option value="nuovi">Solo i nuovi di 7 giorni</option></select></label></div>' +
      '<div class="tr-c" id="tr-chip" role="group" aria-label="Cosa deve avere">' + COSE.filter(function (c) { return c[0] !== 'albo' && c[0] !== 'preventivo'; }).map(function (c) { return '<button data-c="' + c[0] + '" aria-pressed="false">' + c[1] + '</button>' + (c[0] === 'groupage' ? '<button data-c="dedicato" aria-pressed="false">Non fa groupage</button>' : ''); }).join('') + '</div><div class="tr-l" id="tr-link"></div></div>' +
    '<div class="tr-g" id="tr-griglia" hidden><div class="card map-card"><div id="map-tra" class="map"></div><div class="map-legend"><span class="sw" style="background:#4f8cff"></span>Aziende <span class="sw" style="background:#ff7a45"></span>Annunci <span class="sw" style="background:#ffd27a"></span>Preferiti <span class="sw" style="background:#22c493"></span>Nuovi</div></div>' +
      '<div class="card tr-lista"><div class="cp-h"><h3 id="tr-quanti" aria-live="polite"></h3><span class="sp"></span><button class="ghost" id="tr-nuovo">Aggiungi a mano</button></div><div class="tr-box" id="tr-box"></div></div></div><div id="tr-sotto"></div></div>';
  var msg = function (t, male) { var p = $('#tr-msg'); p.hidden = !t; p.textContent = t || ''; p.style.color = male ? 'var(--bad)' : 'var(--good)'; };

  /* ---------- server ---------- */
  function api(a, corpo, q) {
    var o = { cache: 'no-store', headers: PDADM.headers() };
    if (corpo) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(corpo); }
    return fetch(PDADM.url('a=' + a + (q || '')), o).then(function (r) { if (r.status === 401) { PDADM.esci(); throw new Error('accesso'); } return r.json(); });
  }
  var qs = function () { return (luogo.sede ? '' : '&lat=' + luogo.a + '&lon=' + luogo.o) + (paese ? '&cc=' + paese : ''); };
  function carica(a, corpo) {
    return api(a || 'tra', corpo, qs()).then(function (r) {
      if (!r.ok || !r.trasportatori) throw new Error(!r.errore || r.errore === 'azione' || r.ok ? 'vecchia' : r.errore);
      var primo = !D; D = r; dett = {}; mostra(); if (r.avviso) msg(r.avviso, true); else if (r.trovati) msg(r.trovati.nuovi ? 'Trovati ' + n(r.trovati.nuovi) + ' trasportatori nuovi.' : 'Nessuno di nuovo, per ora. ' + r.trovati.testo + '.');
      if (primo && !r.diario.length) giro({});   // prima volta: si parte subito, senza aspettare l'ora
    }).catch(function (e) {
      if (e.message === 'accesso') return;
      if (D) { mostra(); msg(e.message === 'vecchia' ? 'La funzione pd va aggiornata.' : e.message === 'Failed to fetch' ? 'Il server non ha risposto. Riprovate tra poco.' : e.message, true); return; }
      $('#tr-testa').innerHTML = '<h3>Trasportatori</h3><p class="tr-p">' + (e.message === 'vecchia' ? 'Per accendere questa scheda va aggiornata la funzione <b>pd</b> su Supabase: incollate il file <code>_supabase/2-edge-function-pd.ts</code> e premete Deploy.' : esc(e.message)) + '</p>';
    });
  }
  function giro(corpo) { if (corsa) return; corsa = true; testa(); links(); return carica('tra_giro', corpo).then(function () { corsa = false; if (D) { testa(); links(); } }); }

  /* ---------- filtri ---------- */
  var nuovo = function (x) { return x.cr > D.adesso - 7 * 86400 && x.fo !== 'ricerca'; };
  function base(x) {   // tutto tranne le caratteristiche
    if (x.t === 'online' || x.x || x.a == null) return false; if (paese && x.c !== paese) return false; if (+raggio && x.km > +raggio) return false;
    return !tipo || (tipo === 'piccoli' ? !GRANDI.test(x.n) : tipo === 'annunci' ? x.t === 'annuncio' : tipo === 'pref' ? x.pf : nuovo(x));
  }
  // 2 = ha tutto quello che serve, 1 = qualcosa non lo dice, 0 = almeno una cosa non ce l'ha
  function risponde(x) { var v = 2, K = Object.keys(filtri); for (var i = 0; i < K.length; i++) { var k = K[i], y = k === 'dedicato' ? (x.f.groupage == null ? null : x.f.groupage ? 0 : 1) : k === 'prezzi' && !x.f.prezzi ? (x.f.preventivo || x.f.prezzi) : x.f[k]; if (y === 0) return 0; if (y == null) v = 1; } return v; }
  function scelti() {
    D.lista.forEach(function (x) { x.km = x.a == null ? 1e9 : km(luogo, x); });
    var B = D.lista.filter(base), ha = Object.keys(filtri).length, S = [], F = []; B.forEach(function (x) { var r = ha ? risponde(x) : 2; if (r === 2) S.push(x); else if (r === 1) F.push(x); });
    var o = function (a, b) { return a.km - b.km; }; S.sort(o); F.sort(o); return { si: S, forse: F, tutti: anche ? S.concat(F) : S };
  }

  /* ---------- testata con il conto alla rovescia ---------- */
  function prossima() { var d = new Date(), m = (37 - d.getMinutes() + 60) % 60 || 60; return m === 60 && d.getSeconds() < 5 ? 'adesso' : 'tra ' + m + (m === 1 ? ' minuto' : ' minuti'); }
  function testa() {
    var z = D.zone, tot = D.paesi.reduce(function (a, p) { return a + p[1]; }, 0);
    $('#tr-testa').innerHTML = '<div class="cp-h"><h3>Trasportatori</h3><span class="sp"></span><span class="small muted" id="tr-timer"></span><button class="ghost" id="tr-auto">' + (D.acceso ? 'Ferma la ricerca di ogni ora' : 'Accendi la ricerca di ogni ora') + '</button><button class="btn" id="tr-ora"' + (corsa ? ' disabled' : '') + '>' + (corsa ? 'Cerco… ci vuole un minuto' : 'Cerca adesso') + '</button></div>' +
      '<p class="tr-p">' + (D.acceso ? 'Ogni ora si guarda un altro pezzo d\'Europa, partendo da qui e allargandosi, e si leggono i siti dei trasportatori per capire che mezzi hanno.' : 'La ricerca automatica è ferma: trovate quello che c\'era all\'ultimo giro.') + '</p>' +
      '<div class="tr-n"><span><b>' + n(tot) + '</b> trasportatori, ' + n((D.paesi.filter(function (p) { return p[0] === 'IT'; })[0] || [0, 0])[1]) + ' in Italia</span><span><b>' + n(D.nuovi7) + '</b> nuovi in 7 giorni</span><span><b>' + n(D.letti) + '</b> ' + (D.letti === 1 ? 'sito letto' : 'siti letti') + '</span><span><b>' + n(z[0]) + '</b> ' + (z[0] === 1 ? 'zona guardata' : 'zone guardate') + (z[1] ? ' su ' + n(z[1]) : '') + '</span></div>';
    timer(); $('#tr-ora').onclick = function () { msg(''); giro({}); }; $('#tr-auto').onclick = function () { this.disabled = true; carica('tra_auto', { acceso: !D.acceso }); };
  }
  function timer() { var t = $('#tr-timer'); if (t && D) t.textContent = D.acceso ? 'prossima ricerca ' + prossima() : ''; }

  /* ---------- ricerca: città, pulsanti, collegamenti ---------- */
  function links() {
    var c = luogo.nome, q = encodeURIComponent('trasporti furgone ' + c), reg = piano(luogo.reg || '').replace(/[^a-z]+/g, '-'), a = function (u, t) { return '<a class="ghost" target="_blank" rel="noopener noreferrer" href="' + esc(u) + '">' + t + ' ↗</a>'; };
    $('#tr-link').innerHTML = luogo.sede ? '<span class="muted">Le distanze partono dalla sede di Fontanelle. Scrivete una città per vedere chi è più vicino al ritiro.</span>' :
      '<button class="btn" id="tr-qui"' + (corsa ? ' disabled' : '') + '>' + (corsa ? 'Cerco…' : 'Cercane altri a ' + esc(c)) + '</button>' + (luogo.cc === 'IT' ? a('https://www.subito.it/annunci-' + (reg || 'italia') + '/vendita/servizi/?q=' + q, 'Annunci su Subito') + a('https://www.facebook.com/search/top?q=' + q, 'Annunci su Facebook') + a('https://www.paginegialle.it/ricerca/autotrasporti/' + encodeURIComponent(c), 'Pagine Gialle') : a('https://www.facebook.com/search/top?q=' + q, 'Facebook')) + a('https://www.google.com/search?q=' + encodeURIComponent('autotrasporti ' + c + ' furgone sponda idraulica'), 'Google') + '<button class="ghost" id="tr-sede">Torna alla sede</button>';
    var b = $('#tr-qui'); if (b) b.onclick = function () { msg(''); giro({ citta: luogo.alias || luogo.nome, cc: luogo.cc }); }; b = $('#tr-sede'); if (b) b.onclick = function () { scegli(SEDE); $('#tr-q').value = ''; };
  }
  function luoghi() {
    if (LU) return LU;
    return LU = fetch('luoghi.json?v=1').then(function (r) { if (!r.ok) throw new Error('luoghi'); return r.json(); }).then(function (j) { return j.luoghi.map(function (x) { var p = x.split(';'), al = p[0].split('/'); return { nome: al[0], k: al.map(piano), cc: p[1], reg: p[2] === '' ? '' : j.regioni[+p[2]], a: +p[3], o: +p[4], pop: +p[5] }; }); }).catch(function (e) { LU = null; throw e; });
  }
  function trovaCitta(t, L) { var q = piano(t); if (q.length < 2) return []; var P = [], V = [], i, l; for (i = 0; i < L.length; i++) { l = L[i]; if (l.k.indexOf(q) >= 0) P.push(l); else if (l.k.some(function (k) { return k.indexOf(q) === 0; })) V.push(l); } var o = function (a, b) { return (b.cc === 'IT') - (a.cc === 'IT') || b.pop - a.pop; }; return P.sort(o).concat(V.sort(o)).slice(0, 8); }
  function suggerisci(inp, box, ok) {
    var V = [], su = -1, chiudi = function () { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); su = -1; }, prendi = function (i) { var l = V[i]; if (!l) return; inp.value = l.nome; chiudi(); ok(l); };
    var disegna = function () { box.innerHTML = V.map(function (l, i) { return '<button type="button" role="option" data-i="' + i + '" aria-selected="' + (i === su) + '" class="' + (i === su ? 'on' : '') + '"><span>' + esc(l.nome) + '</span><small>' + esc(l.reg || nomePaese(l.cc)) + '</small></button>'; }).join(''); box.hidden = !V.length; inp.setAttribute('aria-expanded', String(!!V.length)); };
    inp.addEventListener('input', function () { var t = inp.value; Promise.resolve(luoghi()).then(function (L) { if (inp.value !== t) return; V = trovaCitta(t, L); su = -1; disegna(); }).catch(function () { msg('Non riesco a caricare l\'elenco delle città.', true); }); });
    inp.addEventListener('focus', function () { try { Promise.resolve(luoghi()).catch(function () {}); } catch (e) {} });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Escape') { chiudi(); return; } if (box.hidden && e.key !== 'Enter') return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); su = (su + (e.key === 'ArrowDown' ? 1 : -1) + V.length) % V.length; disegna(); } else if (e.key === 'Enter') { e.preventDefault(); if (V.length) prendi(su < 0 ? 0 : su); } });
    inp.addEventListener('blur', function () { setTimeout(chiudi, 180); });
    box.addEventListener('mousedown', function (e) { var b = e.target.closest('[data-i]'); if (b) { e.preventDefault(); prendi(+b.dataset.i); } });
  }
  function scegli(l) {
    luogo = l.sede ? SEDE : { nome: l.nome, cc: l.cc, reg: l.reg, a: l.a, o: l.o }; store.set('luogo', l.sede ? null : luogo); quanti = 40; aperto = 0; links(); lista(); vai();
    if (D.troncato || km(luogo, SEDE) > 150) carica();   // l'elenco contiene i 4.000 più vicini: lontano da qui va riletto
  }

  /* ---------- mappa: gruppi fatti da noi, per non aggiungere librerie ---------- */
  function faiMappa() {
    if (mappa) return; var el = $('#map-tra'); el.classList.add('osm');
    mappa = L.map(el, { minZoom: 4, zoomSnap: 0.5, maxBounds: [[28, -30], [72, 50]] }).setView([luogo.a, luogo.o], 8); rend = L.canvas({ padding: .4, tolerance: 6 });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, keepBuffer: 4, attribution: '© OpenStreetMap' }).addTo(mappa);
    strato = L.layerGroup().addTo(mappa); mappa.on('moveend', disegna); if (window.ResizeObserver) new ResizeObserver(function () { if (el.offsetWidth) mappa.invalidateSize({ pan: false }); }).observe(el);
  }
  var vistaV = [];
  var colore = function (x) { return x.pf ? '#ffd27a' : x.t === 'annuncio' ? '#ff7a45' : nuovo(x) ? '#22c493' : '#4f8cff'; };
  function disegna() {
    if (!mappa || !D) return; strato.clearLayers(); var z = mappa.getZoom(), b = mappa.getBounds().pad(.25), G = {}, passo = z >= 13 ? 26 : 58;
    vistaV.forEach(function (x) { if (x.a == null || !b.contains([x.a, x.o])) return; var p = mappa.project([x.a, x.o], z), k = Math.floor(p.x / passo) + ':' + Math.floor(p.y / passo), g = G[k] = G[k] || { n: 0, a: 0, o: 0, L: [] }; g.n++; g.a += x.a; g.o += x.o; g.L.push(x); });
    Object.keys(G).forEach(function (k) {
      var g = G[k];
      if (g.n === 1 || g.n < 4 && z >= 9 || z >= 17) { g.L.forEach(function (x, i) { var gira = g.L.filter(function (y) { return y.a === x.a && y.o === x.o; }).length > 1 ? i : 0, p = gira ? mappa.unproject(mappa.project([x.a, x.o], z).add([Math.cos(gira * 2.4) * 13, Math.sin(gira * 2.4) * 13]), z) : [x.a, x.o];
        L.circleMarker(p, { renderer: rend, radius: x.i === aperto ? 10 : 7, color: x.i === aperto ? '#fff' : '#05080f', weight: 2, fillColor: colore(x), fillOpacity: x.p < 0 ? .55 : .95 }).bindTooltip(esc(x.n) + '<br>' + esc(x.z), { direction: 'top' }).on('click', function () { apri(x.i, true); }).addTo(strato); }); return; }
      var r = Math.min(54, 26 + Math.log2(g.n) * 4.2), m = L.marker([g.a / g.n, g.o / g.n], { icon: L.divIcon({ className: '', iconSize: [r, r], html: '<div class="tr-cl' + (g.n >= 50 ? ' g' : '') + '" style="width:' + r + 'px;height:' + r + 'px">' + n(g.n) + '</div>' }), title: n(g.n) + ' trasportatori', alt: n(g.n) + ' trasportatori: ingrandisci' }).addTo(strato);
      m.on('click', function () { var q = L.latLngBounds(g.L.map(function (x) { return [x.a, x.o]; })); if (q.getNorthEast().distanceTo(q.getSouthWest()) < 60) mappa.setView(q.getCenter(), 17); else mappa.fitBounds(q.pad(.15), { maxZoom: 16 }); });
    });
    if (puntoQui) puntoQui.remove(); puntoQui = L.marker([luogo.a, luogo.o], { icon: L.divIcon({ className: '', iconSize: [18, 18], html: '<div class="tr-qui"></div>' }), title: luogo.nome, interactive: false, zIndexOffset: 1000 }).addTo(mappa);
  }
  function vai() { if (mappa) mappa.setView([luogo.a, luogo.o], +raggio ? { 20: 11, 50: 9.5, 100: 8.5, 200: 7.5 }[raggio] : luogo.sede ? 8 : 10); }

  // dopo un filtro: se quelli rimasti sono fuori dalla mappa, si allarga fino a vedere i più vicini
  function inquadra() { if (!mappa || !vistaV.length) return; var b = mappa.getBounds(), V = vistaV.slice(0, 12); if (V.filter(function (x) { return b.contains([x.a, x.o]); }).length >= Math.min(3, V.length)) return; mappa.fitBounds(L.latLngBounds(V.slice(0, 6).map(function (x) { return [x.a, x.o]; }).concat([[luogo.a, luogo.o]])).pad(.15), { maxZoom: 12, animate: false }); }

  /* ---------- elenco ---------- */
  var telPulito = function (t) { return String(t).replace(/[^\d+]/g, ''); };
  function wa(x) { var t = x.wa ? telPulito(x.wa).replace(/^\+/, '') : telPulito(x.tel).replace(/^(\+|00)/, ''); if (!x.wa) { if (/^3\d{8,9}$/.test(t)) t = '39' + t; else if (!/^393\d{8,9}$/.test(t)) return ''; } return 'https://wa.me/' + t; }
  function riga(x) {
    var su = aperto === x.i, w = wa(x), ha = COSE.filter(function (c) { return x.f[c[0]] === 1; }), url = x.s || x.l;
    return '<div class="tr-r' + (su ? ' tr-sel' : '') + '" data-i="' + x.i + '"><h4><button data-a="apri" aria-expanded="' + su + '">' + (x.pf ? '★ ' : '') + esc(x.n) + '</button><span class="d">' + (x.km < 1 ? 'qui' : n(x.km) + ' km') + '</span></h4><p class="dove">' + esc(x.z) + (x.c && x.c !== 'IT' ? ' ' + bandiera(x.c) + ' ' + esc(nomePaese(x.c)) : '') + (x.p < 0 ? ' <span class="muted">(zona indicativa)</span>' : '') + (x.t === 'annuncio' ? ' · annuncio di privato' : '') + '</p>' +
      '<div class="tr-b">' + (nuovo(x) ? '<span class="cp-st nuovo">Nuovo</span>' : '') + ha.map(function (c) { return '<span class="cp-st ' + c[3] + '">' + c[2] + '</span>'; }).join('') + (x.f.groupage === 0 ? '<span class="cp-st no">Niente groupage</span>' : '') + (x.sp || []).map(function (s) { return SPEC[s] ? '<span class="cp-st o">' + SPEC[s] + '</span>' : ''; }).join('') + (!ha.length && !(x.sp || []).length ? '<span class="small muted">Mezzi da chiedere</span>' : '') + '</div>' +
      '<div class="tr-a">' + (x.tel ? '<a class="ghost" href="tel:' + esc(telPulito(x.tel)) + '">' + esc(x.tel) + '</a>' : '') + (w ? '<a class="ghost" target="_blank" rel="noopener noreferrer" href="' + esc(w) + '">WhatsApp</a>' : '') + (url ? '<a class="ghost" target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">' + (x.s ? 'Sito' : x.t === 'annuncio' ? 'Vedi annuncio' : 'Pagina') + ' ↗</a>' : '') + (!x.tel && !url ? '<a class="ghost" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=' + encodeURIComponent(x.n + ' ' + x.z) + '">Cerca il numero ↗</a>' : '') + '<button class="ghost" data-a="pref" aria-pressed="' + !!x.pf + '">' + (x.pf ? '★ Preferito' : '☆ Preferito') + '</button></div>' + (su ? '<div class="tr-d">' + dettaglio(x) + '</div>' : '') + '</div>';
  }
  function dettaglio(x) {
    var u = dett[x.i]; if (!u) return 'Apro la scheda…'; if (u.errore) return esc(u.errore); var F = u.auto.f || {}, M = u.mano || {}, r = [], k = function (a, b) { r.push('<dt>' + a + '</dt><dd>' + b + '</dd>'); };
    if (u.auto.d) k('In breve', esc(u.auto.d)); if (u.indirizzo) k('Indirizzo', esc(u.indirizzo)); if (u.email) k('Email', '<a href="mailto:' + esc(u.email) + '">' + esc(u.email) + '</a>'); if (u.note) k('Le vostre note', esc(u.note).replace(/\n/g, '<br>'));
    COSE.forEach(function (c) { var m = M[c[0]], f = F[c[0]]; if (m === 0 || m === 1) k(c[1], '<b>' + (m ? 'Sì' : 'No') + '</b>, segnato da voi'); else if (f) k(c[1], (f[0] ? 'Sì' : 'No') + (f[1] && f[1] !== u.auto.d ? ': <q>' + esc(f[1]) + '</q>' : '')); });
    var man = COSE.filter(function (c) { return M[c[0]] == null && !F[c[0]] && ['sponda', 'transpallet', 'muletto', 'express', 'groupage'].indexOf(c[0]) >= 0; }).map(function (c) { return c[1].toLowerCase(); }); if (man.length) k('Da chiedere', esc(man.join(', ')));
    k('Da dove viene', esc(FONTI[u.fonte] || u.fonte) + ', ' + giorno(u.creato) + (u.link && x.s ? ' · <a target="_blank" rel="noopener noreferrer" href="' + esc(u.link) + '">pagina</a>' : '') + (x.s ? ' · sito ' + (u.letto ? (u.lettura === 'ok' ? 'letto il ' + giorno(u.letto) : esc(u.lettura)) : 'ancora da leggere') : ''));
    return '<dl>' + r.join('') + '</dl><div class="tr-a"><button class="ghost" data-a="modifica">Correggi o aggiungi note</button>' + (x.c === 'IT' ? '<a class="ghost" target="_blank" rel="noopener noreferrer" href="https://www.ilportaledellautomobilista.it/">Controlla se è in regola ↗</a>' : '') + '<button class="ghost" data-a="togli">Toglilo dalla mappa</button></div>';
  }
  function lista() {
    var S = scelti(), V = S.tutti, ha = Object.keys(filtri).length; vistaV = V;
    $('#tr-quanti').textContent = n(V.length) + (V.length === 1 ? ' trasportatore' : ' trasportatori') + (luogo.sede ? '' : ' da ' + luogo.nome);
    var nota = ha && S.forse.length ? '<p class="small" style="margin:0 0 10px;line-height:1.5;color:var(--ink-2)">' + (anche ? 'In fondo ci sono anche quelli che non lo scrivono: chiedete prima.' : (S.si.length ? 'Questi lo scrivono nel sito, o l\'avete confermato voi. ' : 'Nessuno qui lo scrive nel sito. ') + 'Altri ' + n(S.forse.length) + ' non lo dicono: magari ce l\'hanno.') + ' <button class="link" id="tr-anche">' + (anche ? 'Nascondili' : 'Mostra anche loro') + '</button></p>' : '';
    $('#tr-box').innerHTML = nota + (V.length ? V.slice(0, quanti).map(riga).join('') + (V.length > quanti ? '<button class="ghost" id="tr-piu" style="margin-top:12px">Mostrane altri (' + n(V.length - quanti) + ')</button>' : '') : '<div class="empty">' + (ha && S.forse.length ? '' : 'Nessuno con queste scelte. Allargate la distanza' + (luogo.sede ? '' : ' o premete «Cercane altri a ' + esc(luogo.nome) + '»') + '.') + '</div>') + (D.troncato && !paese ? '<p class="small muted" style="margin:12px 0 0">Qui ci sono i ' + n(D.max) + ' più vicini. Per gli altri scegliete una città o un paese.</p>' : '');
    var b = $('#tr-piu'); if (b) b.onclick = function () { quanti += 80; lista(); }; b = $('#tr-anche'); if (b) b.onclick = function () { anche = !anche; lista(); }; disegna();
  }
  function apri(i, daMappa) {
    aperto = aperto === i && !daMappa ? 0 : i; if (aperto) { var V = vistaV, p = V.findIndex(function (x) { return x.i === i; }); if (p >= quanti) quanti = p + 10; }
    var x = D.lista.filter(function (y) { return y.i === i; })[0], box = $('#tr-box'), giu = box.scrollTop; lista(); box.scrollTop = giu; var r = $('.tr-r[data-i="' + i + '"]');
    if (r && daMappa) { if (box.scrollHeight > box.clientHeight + 4) box.scrollTop = r.offsetTop - box.offsetTop - 10; else r.scrollIntoView({ block: 'nearest' }); } else if (aperto && x && x.a != null && mappa && !mappa.getBounds().pad(-.1).contains([x.a, x.o])) mappa.fitBounds(L.latLngBounds([[luogo.a, luogo.o], [x.a, x.o]]).pad(.25), { maxZoom: 13 });
    if (r && !daMappa) { var bt = r.querySelector('[data-a=apri]'); if (bt) bt.focus({ preventScroll: true }); }
    if (aperto && !dett[i]) api('tra_uno', null, '&id=' + i).then(function (u) { dett[i] = u.ok ? u.uno : { errore: u.errore }; }).catch(function () { dett[i] = { errore: 'Non riesco ad aprire la scheda. Riprovate.' }; }).then(function () { var d = $('.tr-r[data-i="' + i + '"] .tr-d'); if (d && x) d.innerHTML = dettaglio(x); if (dett[i] && dett[i].errore) delete dett[i]; });
  }

  /* ---------- aggiungi e correggi ---------- */
  function modulo(x) {
    var u = x ? dett[x.i] || { mano: {}, note: '', email: '', link: '' } : { mano: {}, note: '', email: '', link: '' }, M = {}, FA = (u.auto && u.auto.f) || {}, cit = x ? { nome: x.z, cc: x.c } : luogo.sede ? null : { nome: luogo.nome, cc: luogo.cc }; Object.keys(u.mano || {}).forEach(function (k) { M[k] = u.mano[k]; });
    var m = $('#modal'), c = function (id, et, v, tipoI, ph) { return '<label>' + et + '<input id="' + id + '" type="' + (tipoI || 'text') + '" value="' + esc(v || '') + '"' + (ph ? ' placeholder="' + ph + '"' : '') + '></label>'; };
    $('#modal-body').innerHTML = '<h2>' + (x ? esc(x.n) : 'Aggiungi un trasportatore') + '</h2><p class="small muted" style="margin:0 0 14px">' + (x ? 'Quello che segnate voi vale più di quello che dice il sito.' : 'Va bene anche il link di un annuncio di Subito o Facebook.') + '</p><form class="tr-m" id="tr-form">' + c('tf-n', 'Nome', x && x.n) +
      '<div class="due"><label style="position:relative">Città<input id="tf-z" autocomplete="off" value="' + esc(cit ? cit.nome : '') + '" placeholder="Per esempio Udine"><div class="tr-sug" id="tf-sug" role="listbox" hidden></div></label>' + c('tf-t', 'Telefono', x && x.tel, 'tel') + '</div><div class="due">' + c('tf-e', 'Email', u.email, 'email') + c('tf-s', 'Sito', x && x.s, 'text', 'esempio.it') + '</div>' + c('tf-l', 'Link dell\'annuncio o della pagina', x ? u.link : '', 'text', 'https://www.subito.it/…') + (x ? '' : '<label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="tf-p" style="width:auto"> È un privato che ha messo un annuncio</label>') +
      '<div class="tr-t" id="tf-c">' + COSE.map(function (k) { return '<div data-k="' + k[0] + '"><span>' + k[1] + '</span><span class="seg small" role="group" aria-label="' + esc(k[1]) + '">' + [['1', 'Sì'], ['0', 'No'], ['', FA[k[0]] ? (FA[k[0]][0] ? 'Dal sito: sì' : 'Dal sito: no') : 'Non so']].map(function (o) { return '<button type="button" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</span></div>'; }).join('') + '</div><label>Note: prezzi fatti, con chi avete parlato, com\'è andata<textarea id="tf-o" rows="3">' + esc(u.note) + '</textarea></label><p class="small" id="tf-err" role="alert" style="color:var(--bad);margin:0" hidden></p><div class="acts"><button class="btn" id="tf-ok">Salva</button><button type="button" class="ghost" id="tf-no">Annulla</button></div></form>';
    var colora = function () { $$('#tf-c>div').forEach(function (d) { var v = M[d.dataset.k]; $$('button', d).forEach(function (b) { var on = b.dataset.v === (v === 0 || v === 1 ? String(v) : ''); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }); }; colora();
    $('#tf-c').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var k = b.closest('[data-k]').dataset.k; if (b.dataset.v === '') delete M[k]; else M[k] = +b.dataset.v; colora(); };
    suggerisci($('#tf-z'), $('#tf-sug'), function (l) { cit = l; }); var chiudi = function () { m.hidden = true; }; $('#tf-no').onclick = chiudi; m.hidden = false; $('#tf-n').focus();
    $('#tr-form').onsubmit = function (e) {
      e.preventDefault(); var er = $('#tf-err'), bt = $('#tf-ok'), z = $('#tf-z').value.trim(); er.hidden = true; bt.disabled = true;
      api('tra_salva', { id: x ? x.i : 0, nome: $('#tf-n').value.trim(), citta: z, cc: cit && piano(cit.nome) === piano(z) ? cit.cc : 'IT', telefono: $('#tf-t').value.trim(), email: $('#tf-e').value.trim(), sito: $('#tf-s').value.trim(), link: $('#tf-l').value.trim(), tipo: $('#tf-p') && $('#tf-p').checked ? 'annuncio' : 'azienda', mano: M, note: $('#tf-o').value.trim() })
        .then(function (r) { if (!r.ok) throw new Error(r.errore || 'Non salvato.'); chiudi(); aperto = 0; return carica().then(function () { msg('Salvato.'); if (r.id && D.lista.some(function (y) { return y.i === r.id; })) apri(r.id, true); }); }).catch(function (y) { bt.disabled = false; if (y.message === 'accesso') return; er.textContent = y.message === 'Failed to fetch' ? 'Il server non ha risposto. Riprovate.' : y.message; er.hidden = false; });
    };
  }

  /* ---------- riquadri in basso ---------- */
  function sotto() {
    var O = D.lista.filter(function (x) { return x.t === 'online' && !x.x; }), T = D.lista.filter(function (x) { return x.x; }), w = D.web;
    $('#tr-sotto').innerHTML = '<div class="card"><h3>Dove vedere subito un prezzo</h3><div class="tr-o">' + O.map(function (x) { return '<div><a target="_blank" rel="noopener noreferrer" href="' + esc(x.s) + '"><b>' + esc(x.n) + '</b> ↗</a><p>' + esc(x.d) + '</p></div>'; }).join('') + '</div></div>' +
      '<div class="card"><h3>Prima di dare un carico a uno nuovo</h3><p class="tr-p">Chi trasporta merce di altri a pagamento deve essere iscritto all\'Albo degli autotrasportatori, anche se ha solo un furgone. Controllatelo sul Portale dell\'Automobilista prima di affidargli la merce: se la verifica è a posto non rispondete voi dei contributi che lui non ha pagato. Con i privati degli annunci fatelo sempre, e chiedete anche l\'assicurazione sulla merce. <a target="_blank" rel="noopener noreferrer" href="https://www.ilportaledellautomobilista.it/">Portale dell\'Automobilista ↗</a></p></div>' +
      '<div class="card"><h3>Cosa ha fatto da solo</h3>' + (D.diario.length ? '<ul class="ce-d">' + D.diario.slice(0, 6).map(vd).join('') + '</ul>' + (D.diario.length > 6 ? '<details><summary class="small" style="margin-top:8px">Le ultime ' + n(D.diario.length) + ' ricerche</summary><ul class="ce-d">' + D.diario.slice(6).map(vd).join('') + '</ul></details>' : '') : '<p class="muted small">La prima ricerca parte adesso.</p>') +
      '<p class="small muted" style="margin:12px 0 0;line-height:1.55">' + (w.chiave ? 'Annunci di Subito e Facebook: ' + n(w.oggi) + (w.oggi === 1 ? ' ricerca' : ' ricerche') + ' su Google fatte oggi, al massimo ' + n(w.giorno) + ' al giorno.' : 'Gli annunci di Subito e Facebook non si cercano ancora da soli: serve la chiave SERPAPI_KEY nei segreti di Supabase. Intanto usate i pulsanti accanto alla città.') + ' Degli annunci di privati si salvano solo titolo, zona e link. Aziende e posizioni: © OpenStreetMap. Città: GeoNames.</p>' + (T.length ? '<details style="margin-top:10px"><summary class="small">Tolti dalla mappa (' + n(T.length) + ')</summary><p class="small" style="line-height:2">' + T.slice(0, 200).map(function (x) { return esc(x.n) + ' <button class="link" data-rimetti="' + x.i + '">Rimetti</button>'; }).join(' · ') + '</p></details>' : '') + '</div>';
  }
  var vd = function (x) { return '<li><time>' + quando(x.t) + '</time><span>' + esc(x.testo.charAt(0).toUpperCase() + x.testo.slice(1)) + '</span></li>'; };

  function mostra() {
    var prima = $('#tr-griglia').hidden; $('#tr-cerca').hidden = $('#tr-griglia').hidden = false; testa(); links(); if (!$('#tr-q').value && !luogo.sede) $('#tr-q').value = luogo.nome;
    $('#tr-cc').innerHTML = '<option value="">Tutta Europa</option>' + D.paesi.filter(function (p) { return p[0]; }).map(function (p) { return '<option value="' + p[0] + '"' + (paese === p[0] ? ' selected' : '') + '>' + esc(nomePaese(p[0])) + ' (' + n(p[1]) + ')</option>'; }).join('');
    faiMappa(); if (prima) { mappa.invalidateSize(); vai(); } lista(); sotto();
  }

  /* ---------- eventi ---------- */
  suggerisci($('#tr-q'), $('#tr-sug'), function (l) { scegli(l); });
  $('#tr-q').addEventListener('search', function () { if (!this.value && !luogo.sede) scegli(SEDE); });
  $('#tr-km').onchange = function () { raggio = this.value; quanti = 40; lista(); vai(); };
  $('#tr-cc').onchange = function () { paese = this.value; quanti = 40; carica().then(function () { var P = vistaV.filter(function (x) { return x.a != null; }); if (paese && P.length) mappa.fitBounds(L.latLngBounds(P.map(function (x) { return [x.a, x.o]; })).pad(.08), { maxZoom: 10 }); else vai(); }); };
  $('#tr-ti').onchange = function () { tipo = this.value; quanti = 40; lista(); inquadra(); };
  $('#tr-chip').onclick = function (e) { var b = e.target.closest('[data-c]'); if (!b) return; var k = b.dataset.c, su = !filtri[k]; if (su) { filtri[k] = 1; var c = k === 'groupage' ? 'dedicato' : k === 'dedicato' ? 'groupage' : ''; if (c && filtri[c]) { delete filtri[c]; $('[data-c=' + c + ']', this).setAttribute('aria-pressed', 'false'); } } else delete filtri[k]; b.setAttribute('aria-pressed', String(su)); quanti = 40; lista(); inquadra(); };
  $('#tr-nuovo').onclick = function () { modulo(null); };
  sec.addEventListener('click', function (e) {
    var ri = e.target.closest('[data-rimetti]'); if (ri) { ri.disabled = true; api('tra_salva', { id: +ri.dataset.rimetti, stato: 'attivo' }).then(function () { carica(); }); return; }
    var b = e.target.closest('[data-a]'), r = e.target.closest('.tr-r'); if (!b || !r || !D) return; var i = +r.dataset.i, x = D.lista.filter(function (y) { return y.i === i; })[0]; if (!x) return;
    var salva = function (c, fatto) { c.id = i; api('tra_salva', c).then(function (j) { if (!j.ok) throw new Error(j.errore || 'Non salvato.'); fatto(); }).catch(function (y) { if (y.message !== 'accesso') msg(y.message === 'Failed to fetch' ? 'Il server non ha risposto. Riprovate.' : y.message, true); }); };
    if (b.dataset.a === 'apri') apri(i); else if (b.dataset.a === 'modifica') modulo(x);
    else if (b.dataset.a === 'pref') salva({ pref: !x.pf }, function () { x.pf = x.pf ? 0 : 1; lista(); }); else if (b.dataset.a === 'togli') salva({ stato: 'scartato' }, function () { x.x = 1; aperto = 0; lista(); sotto(); msg(x.n + ' tolto dalla mappa. Lo ritrovate in fondo, in «Tolti dalla mappa».'); });
  });
  document.addEventListener('pd-tab', function (e) { if (e.detail !== 'trasportatori') return; if (!D) carica(); else setTimeout(function () { mappa.invalidateSize(); }, 60); });
  // conto alla rovescia; tre minuti dopo la ricerca di ogni ora la scheda si rilegge da sola, se non ci state lavorando
  var letta = -1; setInterval(function () { timer(); var d = new Date(); if (D && D.acceso && d.getMinutes() === 40 && letta !== d.getHours() && sec.classList.contains('on') && !document.hidden && !corsa && !aperto && $('#modal').hidden) { letta = d.getHours(); carica(); } }, 15000);
  if (sec.classList.contains('on')) carica();
})();
