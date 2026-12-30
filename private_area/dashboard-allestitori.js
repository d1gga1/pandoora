/* PAN.DOOR.A — dashboard · scheda Allestitori (26/12/2026)
   Chi costruisce stand fieristici in tutta Italia e in tutta Europa: mappa, cosa fanno, telefono, sito, bandi vinti.
   La ricerca la fa la funzione Supabase "pd" (azioni alle, alle_giro, alle_uno, alle_salva, alle_auto, alle_coda): qui si mostra soltanto. "Da controllare" (28/12/2026): chi forse fa stand, da accettare o scartare a mano. Dal 30/12/2026 fuori le agenzie di marketing, chi fa solo audio e luci, il catering. Fatta come le schede Trasportatori e Montatori, più l'elenco di chi è stato trovato in ogni giro. Città e coordinate: luoghi.json (GeoNames).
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
  var store = { get: function (k, d) { try { var v = localStorage.getItem('pdlive_alle_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem('pdlive_alle_' + k, JSON.stringify(v)); } catch (e) {} } };
  var sec = $('#tab-allestitori'); if (!sec) return;

  var SEDE = { nome: 'Fontanelle', cc: 'IT', a: 45.833, o: 12.466, sede: true };
  // chiave, nome nel filtro, nome breve sulla scheda, colore
  var COSE = [['misura', 'Stand su misura', 'Su misura', 'a'], ['legno', 'Falegnameria interna', 'Falegnameria', 'a'], ['tamburato', 'Usa pannelli tamburati', 'Tamburati', 'a'], ['produzione', 'Produce in casa', 'Produce in casa', 'a'], ['modulari', 'Stand modulari', 'Modulari', 'b'], ['noleggio', 'Noleggio', 'Noleggio', 'b'], ['pedane', 'Pedane', 'Pedane', 'b'], ['grafica', 'Stampa e grafica', 'Grafica', 'b'],
    ['musei', 'Mostre e musei', 'Mostre e musei', 'c'], ['negozi', 'Negozi e showroom', 'Negozi', 'c'], ['eventi', 'Eventi e congressi', 'Eventi', 'c'], ['scene', 'Scenografie', 'Scenografie', 'c'], ['bandi', 'Vince bandi per stand', 'Bandi', 'o'], ['sostenibile', 'Materiali sostenibili', 'Sostenibile', 'o'], ['terzi', 'Lavora per altri', 'Lavora per altri', 'o'], ['estero', 'Lavora all\'estero', 'Estero', 'o']];
  var CHIEDI = ['legno', 'tamburato', 'misura', 'terzi'];
  // come si chiama il mestiere, per cercarli nella lingua del posto
  var CERCA = { IT: 'allestimento stand fieristici', DE: 'Messebau', AT: 'Messebau', CH: 'Messebau', LI: 'Messebau', FR: 'standiste salon', LU: 'standiste salon', MC: 'standiste salon', ES: 'montaje de stands', AD: 'montaje de stands', PT: 'montagem de stands', NL: 'standbouw', BE: 'standbouw', PL: 'zabudowa stoisk targowych', CZ: 'výstavní expozice výroba', SK: 'výstavné expozície', HU: 'kiállítási stand építés', RO: 'standuri expozitionale', BG: 'изграждане на щандове', HR: 'izrada sajamskih štandova', RS: 'izrada sajamskih štandova', BA: 'izrada sajamskih štandova', ME: 'izrada sajamskih štandova', SI: 'sejemski razstavni prostori izdelava', GR: 'κατασκευή εκθεσιακών περιπτέρων', SE: 'mässmontrar', DK: 'messestande', NO: 'messestand', FI: 'messuosastot', LT: 'parodų stendai', LV: 'izstāžu stendi', EE: 'messiboksid', SM: 'allestimento stand fieristici' }, INGLESE = 'exhibition stand builder';
  var FONTI = { ricerca: 'cercato e controllato a mano', osm: 'OpenStreetMap', web: 'ricerca su Google', bandi: 'bandi pubblici europei', lei: 'registro europeo delle imprese (LEI)', francia: 'registro francese delle imprese', mano: 'aggiunto da voi', overture: 'Overture Maps, banca dati aperta delle attività' };
  var SITI = { 'facebook.com': 'Facebook', 'ted.europa.eu': 'Bando', 'search.gleif.org': 'Registro', 'annuaire-entreprises.data.gouv.fr': 'Registro' };
  var pagina = function (u) { var m = /^https?:\/\/(?:www\.|it-it\.)?([^\/]+)/.exec(u || ''); return (m && SITI[m[1]]) || 'Pagina'; };
  var nomePaese = function (cc) { try { return new Intl.DisplayNames(['it'], { type: 'region' }).of(cc) || cc; } catch (e) { return cc; } };
  var bandiera = function (cc) { return /^[A-Z]{2}$/.test(cc || '') ? String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1)) : ''; };
  var km = function (a, b) { var r = Math.PI / 180, x = (b.o - a.o) * r * Math.cos((a.a + b.a) * r / 2), y = (b.a - a.a) * r; return Math.sqrt(x * x + y * y) * 6371; };

  var css = document.createElement('style');
  css.textContent =
    '#al>.card,#al-sotto>.card{margin-bottom:14px}.al-n{display:flex;align-items:baseline;gap:6px 22px;flex-wrap:wrap;margin:10px 0 0;font-size:13.5px;color:var(--ink-2)}.al-n b{color:var(--ink);font-size:17px;font-variant-numeric:tabular-nums;margin-right:0}.al-p{font-size:14px;line-height:1.55;color:var(--ink-2);margin:0;max-width:95ch}' +
    '.al-f{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}.al-f label{display:grid;gap:5px;font-size:12px;color:var(--ink-2)}.al-f input,.al-f select,.al-m input,.al-m select,.al-m textarea{background:var(--page);border:1px solid var(--line-2);border-radius:11px;padding:10px 12px;color:var(--ink);font:inherit;color-scheme:dark;width:100%}.al-f input:focus,.al-f select:focus,.al-m input:focus,.al-m select:focus,.al-m textarea:focus{outline:2px solid var(--s1);outline-offset:0}' +
    '.al-citta{position:relative;flex:1 1 260px;max-width:380px}.al-sug{position:absolute;left:0;right:0;top:100%;z-index:900;background:#111a2c;border:1px solid var(--line-2);border-radius:12px;margin-top:4px;padding:4px;box-shadow:0 20px 40px -16px #000}.al-sug button{display:flex;justify-content:space-between;gap:12px;width:100%;text-align:left;background:none;border:0;border-radius:8px;padding:9px 10px;cursor:pointer;color:var(--ink)}.al-sug button.on,.al-sug button:hover{background:rgba(79,140,255,.22)}.al-sug small{color:var(--muted)}' +
    '.al-c{display:flex;gap:7px;flex-wrap:wrap;margin-top:14px}.al-c button{background:rgba(255,255,255,.03);border:1px solid var(--line-2);color:var(--ink-2);border-radius:20px;padding:8px 13px;cursor:pointer;font-size:13px}.al-c button[aria-pressed=true]{background:#eef1f6;color:#0d1524;border-color:#eef1f6;font-weight:650}.al-l{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;font-size:13px}' +
    '.al-g{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(340px,1fr);gap:14px;margin-bottom:14px;align-items:stretch}.al-g .map-card{display:flex;min-height:640px}.al-g .map{flex:1;height:auto;min-height:640px}.al-lista{display:flex;flex-direction:column;padding:16px 0 0!important}.al-lista .cp-h{padding:0 16px;margin-bottom:8px}.al-box{overflow:auto;max-height:660px;padding:0 16px 14px}' +
    '.al-r{border-top:1px solid var(--line-2);padding:12px 0}.al-r:first-child{border-top:0}.al-r h4{margin:0;font-size:15px;line-height:1.35;display:flex;gap:8px;align-items:baseline}.al-r h4 button{background:none;border:0;padding:0;font:inherit;font-weight:700;color:var(--ink);cursor:pointer;text-align:left}.al-r h4 button:hover{text-decoration:underline}.al-r h4 .d{margin-left:auto;font-size:13px;font-weight:600;color:var(--ink-2);white-space:nowrap;font-variant-numeric:tabular-nums}.al-r .dove{font-size:13px;color:var(--ink-2);margin:2px 0 0}' +
    '.al-b{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}.al-b .cp-st{font-weight:600}.al-b .cp-st.no{background:rgba(255,107,107,.14);color:#ff9b9b}.al-b .cp-st.nuovo{background:rgba(34,196,147,.9);color:#06130e;font-weight:800}.al-a{display:flex;gap:8px;flex-wrap:wrap;margin-top:9px}.al-a a,.al-a button{font-size:13px}.al-a a.ghost{color:var(--ink)}' +
    '.al-d{margin-top:10px;background:rgba(255,255,255,.03);border-radius:12px;padding:12px 14px;font-size:13px;line-height:1.5}.al-d dl{display:grid;grid-template-columns:minmax(110px,auto) 1fr;gap:6px 14px;margin:0}.al-d dt{color:var(--muted)}.al-d dd{margin:0;overflow-wrap:anywhere}.al-d q{color:var(--ink-2)}.al-sel{box-shadow:inset 3px 0 0 var(--s5);padding-left:12px}' +
    '.al-cl{display:grid;place-items:center;border-radius:50%;background:rgba(79,140,255,.88);border:2px solid rgba(255,255,255,.75);color:#fff;font-weight:750;font-size:12.5px;font-variant-numeric:tabular-nums}.al-cl.g{background:rgba(176,124,255,.92)}.al-qui{width:18px;height:18px;border-radius:50%;background:#ffc53d;border:3px solid #05080f;box-shadow:0 0 0 3px #ffc53d}' +
    '.al-m{display:grid;gap:12px}.al-m label{display:grid;gap:5px;font-size:12.5px;color:var(--ink-2)}.al-m .due{display:grid;grid-template-columns:1fr 1fr;gap:12px}.al-t{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:6px 18px}.al-t div{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13.5px}.al-t .seg button{padding:5px 10px}' +
    '.al-o{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:4px 26px}.al-o p{margin:3px 0 0;font-size:13.5px;line-height:1.5;color:var(--ink-2)}.al-o div{padding:10px 0;border-top:1px solid var(--line-2)}' +
    '.al-gi{border-top:1px solid var(--line-2);padding:12px 0}.al-gi:first-of-type{border-top:0;padding-top:4px}.al-gi h4{margin:0 0 8px;font-size:14px;font-weight:650;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.al-gi h4 time{color:var(--ink-2);font-weight:500;font-variant-numeric:tabular-nums}.al-gi.vuoto h4{margin:0;color:var(--ink-2);font-weight:500}.al-chi{display:flex;gap:7px;flex-wrap:wrap}.al-chi button{background:rgba(34,196,147,.1);border:1px solid rgba(34,196,147,.32);color:var(--ink);border-radius:11px;padding:8px 12px;cursor:pointer;font-size:13.5px;text-align:left;line-height:1.3}.al-chi button:hover{background:rgba(34,196,147,.2)}.al-chi button small{color:var(--ink-2);margin-left:6px;font-size:12.5px}.al-chi button.altri{background:none;border-color:var(--line-2);color:var(--ink-2)}#al-griglia{scroll-margin-top:130px}' +
    '#al-coda .al-f{margin:14px 0 4px}#al-coda .al-f label{flex:0 1 220px}#al-coda .al-f label:first-child{flex:1 1 240px;max-width:380px}.al-q{border-top:1px solid var(--line-2);padding:14px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 22px;align-items:center}.al-q h4{margin:0;font-size:15.5px;line-height:1.35}.al-q p{margin:3px 0 0;font-size:13.5px;line-height:1.5;color:var(--ink-2)}.al-q q{color:var(--ink)}.al-q mark{background:rgba(255,197,61,.25);color:var(--ink);border-radius:4px;padding:0 2px}.al-de{display:flex;gap:8px}.al-de button{min-height:42px;padding:10px 16px;font-size:14px}.al-si{background:#1a7f60;border:0;border-radius:11px;color:#fff;font-weight:650;cursor:pointer;white-space:nowrap}.al-si:hover{background:#1f9470}.al-de button[disabled]{opacity:.5;cursor:wait}.al-fatto{margin:10px 0 0;font-size:13.5px;color:var(--ink-2);min-height:20px}.al-fatto .link{font-size:13.5px}.al-n button.link{font-size:13.5px;padding:0;color:#8fb4ff}.al-n button.link b{color:#fff;margin-right:6px}#al-coda{scroll-margin-top:130px}' +
    '@media(max-width:700px){.al-q{grid-template-columns:minmax(0,1fr)}.al-de button{flex:1}#al-coda{scroll-margin-top:205px}}@media(max-width:1100px){.al-g{grid-template-columns:minmax(0,1fr)}.al-g .map-card,.al-g .map{min-height:min(60vh,460px)}.al-box{max-height:none}}@media(max-width:700px){.al-f>label{flex:1 1 130px}.al-f>label.al-citta{max-width:none;flex-basis:100%}.al-g .map-legend{bottom:30px}.al-m .due{grid-template-columns:1fr}.al-g .map,.al-g .map-card{min-height:52vh}.al-c button{padding:10px 14px}}';
  document.head.appendChild(css);

  var D = null, luogo = store.get('luogo', null) || SEDE, filtri = {}, raggio = '0', paese = '', tipo = '', anche = false, quanti = 40, aperto = 0, dett = {}, corsa = false, LU = null, mappa = null, strato = null, puntoQui = null, rend = null;
  sec.innerHTML = '<p id="al-msg" class="small" role="status" style="margin:0 0 12px" hidden></p><div id="al"><div class="card" id="al-testa"><div class="empty">Apro gli allestitori…</div></div>' +
    '<div class="card" id="al-coda" hidden></div><div class="card" id="al-giri" hidden></div><div class="card" id="al-cerca" hidden><h3>Dove li cercate</h3><div class="al-f"><label class="al-citta">Città<input id="al-q" type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="al-sug" placeholder="Per esempio Bologna o Lipsia"><div class="al-sug" id="al-sug" role="listbox" hidden></div></label>' +
      '<label>Quanto lontano<select id="al-km"><option value="0">Qualsiasi distanza</option><option value="50">Entro 50 km</option><option value="100">Entro 100 km</option><option value="200">Entro 200 km</option><option value="500">Entro 500 km</option></select></label>' +
      '<label>Paese<select id="al-cc"></select></label><label>Chi<select id="al-ti"><option value="">Tutti</option><option value="tel">Solo con il telefono</option><option value="mail">Solo con l\'email</option><option value="sito">Solo con il sito</option><option value="bandi">Solo chi ha vinto bandi</option><option value="pref">Solo i miei preferiti</option><option value="giro">Solo quelli dell\'ultimo giro</option><option value="nuovi">Solo i nuovi di 7 giorni</option></select></label></div>' +
      '<div class="al-c" id="al-chip" role="group" aria-label="Cosa fa">' + COSE.filter(function (c) { return ['eventi', 'grafica'].indexOf(c[0]) < 0; }).map(function (c) { return '<button data-c="' + c[0] + '" aria-pressed="false">' + c[1] + '</button>'; }).join('') + '</div><div class="al-l" id="al-link"></div></div>' +
    '<div class="al-g" id="al-griglia" hidden><div class="card map-card"><div id="map-alle" class="map"></div><div class="map-legend"><span class="sw" style="background:#4f8cff"></span>Allestitori <span class="sw" style="background:#ffd27a"></span>Preferiti <span class="sw" style="background:#22c493"></span>Nuovi</div></div>' +
      '<div class="card al-lista"><div class="cp-h"><h3 id="al-quanti" aria-live="polite"></h3><span class="sp"></span><button class="ghost" id="al-nuovo">Aggiungi a mano</button></div><div class="al-box" id="al-box"></div></div></div><div id="al-sotto"></div></div>';
  var msg = function (t, male) { var p = $('#al-msg'); p.hidden = !t; p.textContent = t || ''; p.style.color = male ? 'var(--bad)' : 'var(--good)'; };

  /* ---------- server ---------- */
  function api(a, corpo, q) {
    var o = { cache: 'no-store', headers: PDADM.headers() };
    if (corpo) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(corpo); }
    return fetch(PDADM.url('a=' + a + (q || '')), o).then(function (r) { if (r.status === 401) { PDADM.esci(); throw new Error('accesso'); } return r.json(); });
  }
  var qs = function () { return (luogo.sede ? '' : '&lat=' + luogo.a + '&lon=' + luogo.o) + (paese ? '&cc=' + paese : ''); };
  function carica(a, corpo) {
    return api(a || 'alle', corpo, qs()).then(function (r) {
      if (!r.ok || !r.allestitori) throw new Error(!r.errore || r.errore === 'azione' || r.ok ? 'vecchia' : r.errore);
      var primo = !D; D = r; dett = {}; mostra(); if (r.avviso) msg(r.avviso, true); else if (r.trovati) msg(r.trovati.nuovi ? (r.trovati.nuovi === 1 ? 'Trovato un allestitore nuovo: è qui sotto.' : 'Trovati ' + n(r.trovati.nuovi) + ' allestitori nuovi: sono qui sotto.') : 'Nessuno di nuovo, per ora. ' + r.trovati.testo + '.');
      if (primo && !r.diario.length) giro({});   // prima volta: si parte subito, senza aspettare l'ora
    }).catch(function (e) {
      if (e.message === 'accesso') return;
      if (D) { mostra(); msg(e.message === 'vecchia' ? 'La funzione pd va aggiornata.' : e.message === 'Failed to fetch' ? 'Il server non ha risposto. Riprovate tra poco.' : e.message, true); return; }
      $('#al-testa').innerHTML = '<h3>Allestitori</h3><p class="al-p">' + (e.message === 'vecchia' ? 'Per accendere questa scheda va aggiornata la funzione <b>pd</b> su Supabase: incollate il file <code>_supabase/2-edge-function-pd.ts</code> e premete Deploy.' : esc(e.message)) + '</p>';
    });
  }
  function giro(corpo) { if (corsa) return; corsa = true; testa(); links(); return carica('alle_giro', corpo).then(function () { corsa = false; if (D) { testa(); links(); } }); }

  /* ---------- filtri ---------- */
  var trovato = function (x) { return x.fo !== 'ricerca' && x.fo !== 'mano'; };
  var nelGiro = function (x) { var g = D.giri[0]; return !!g && trovato(x) && x.cr >= g.da && x.cr <= g.t; };
  var nuovo = function (x) { return trovato(x) && x.cr > D.dal || nelGiro(x); };   // nei primi due giorni è tutto nuovo: si segna solo l'ultimo giro
  function base(x) {   // tutto tranne le caratteristiche
    if (x.t === 'online' || x.x || x.a == null) return false; if (paese && x.c !== paese) return false; if (+raggio && x.km > +raggio) return false;
    return !tipo || (tipo === 'tel' ? !!(x.tel || x.wa) : tipo === 'mail' ? !!(x.em || []).length : tipo === 'sito' ? !!x.s : tipo === 'bandi' ? !!x.f.bandi : tipo === 'pref' ? x.pf : tipo === 'giro' ? nelGiro(x) : nuovo(x));
  }
  // 2 = ha tutto quello che serve, 1 = qualcosa non lo dice, 0 = almeno una cosa non ce l'ha
  function risponde(x) { var v = 2, K = Object.keys(filtri); for (var i = 0; i < K.length; i++) { var y = x.f[K[i]]; if (y === 0) return 0; if (y == null) v = 1; } return v; }
  function scelti() {
    D.lista.forEach(function (x) { x.km = x.a == null ? 1e9 : km(luogo, x); });
    var B = D.lista.filter(base), ha = Object.keys(filtri).length, S = [], F = []; B.forEach(function (x) { var r = ha ? risponde(x) : 2; if (r === 2) S.push(x); else if (r === 1) F.push(x); });
    var o = function (a, b) { return a.km - b.km; }; S.sort(o); F.sort(o); return { si: S, forse: F, tutti: anche ? S.concat(F) : S };
  }

  /* ---------- testata con il conto alla rovescia ---------- */
  function prossima() { var d = new Date(), m = (57 - d.getMinutes() + 60) % 60 || 60; return m === 60 && d.getSeconds() < 5 ? 'adesso' : 'tra ' + m + (m === 1 ? ' minuto' : ' minuti'); }
  function testa() {
    var z = D.zone, tot = D.paesi.reduce(function (a, p) { return a + p[1]; }, 0);
    $('#al-testa').innerHTML = '<div class="cp-h"><h3>Allestitori</h3><span class="sp"></span><span class="small muted" id="al-timer"></span><button class="ghost" id="al-auto">' + (D.acceso ? 'Ferma la ricerca' : 'Accendi la ricerca') + '</button><button class="btn" id="al-ora"' + (corsa ? ' disabled' : '') + '>' + (corsa ? 'Cerco… ci vuole un minuto' : 'Cerca adesso') + '</button></div>' +
      '<p class="al-p">' + (D.acceso ? 'Chi costruisce stand per le fiere, in tutta Italia e in tutta Europa. Ogni 5 minuti si aprono decine di siti di organizzatori di fiere ed eventi, falegnami, insegne e studi di design: chi scrive che fa stand entra in elenco, chi ne parla appena va in «Da controllare». Ogni ora si leggono anche i bandi europei, i registri delle imprese e un altro pezzo di mappa.' : 'La ricerca automatica è ferma: trovate quello che c\'era all\'ultimo giro.') + '</p>' +
      '<div class="al-n"><span><b>' + n(tot) + '</b> allestitori, ' + n((D.paesi.filter(function (p) { return p[0] === 'IT'; })[0] || [0, 0])[1]) + ' in Italia</span>' + '<span><b>' + n(D.trovatiDa) + '</b> trovati dalla ricerca</span>' + (D.dal > D.adesso ? '' : '<span><b>' + n(D.nuovi7) + '</b> nuovi in 7 giorni</span>') + '<span><b>' + n(D.letti) + '</b> ' + (D.letti === 1 ? 'scheda letta dal sito' : 'schede lette dal sito') + '</span>' + (D.siti ? '<span><b>' + n(D.bacino.visti) + '</b> siti aperti su ' + n(D.siti) + ' da guardare</span>' : '') + '<span><b>' + n(z[0]) + '</b> ' + (z[0] === 1 ? 'zona di mappa' : 'zone di mappa') + (z[1] ? ' su ' + n(z[1]) : '') + '</span>' + (D.conTel ? '<span><b>' + n(D.conTel) + '</b> con il telefono</span><span><b>' + n(D.conMail) + '</b> con l\'email' + (D.contatti ? ' <span class="muted">(' + n(D.contatti) + (D.contatti === 1 ? ' sito' : ' siti') + ' da leggere)</span>' : '') + '</span>' : '') + (D.senza ? '<span><b>' + n(D.senza) + '</b> non ancora sulla mappa</span>' : '') + (D.attesa ? '<button class="link" id="al-vaicoda"><b>' + n(D.attesa) + '</b>da controllare</button>' : '') + '</div>';
    timer(); $('#al-ora').onclick = function () { msg(''); giro({}); }; var vc = $('#al-vaicoda'); if (vc) vc.onclick = function () { $('#al-coda').scrollIntoView({ block: 'start', behavior: 'smooth' }); }; $('#al-auto').onclick = function () { this.disabled = true; carica('alle_auto', { acceso: !D.acceso }); };
  }
  function timer() { var t = $('#al-timer'); if (t && D) t.textContent = D.acceso ? 'prossima ricerca ' + prossima() : ''; }

  /* ---------- da controllare: chi forse fa stand, da accettare o scartare a mano ---------- */
  var CO = null, cq = { q: '', cc: '', perche: '', quanti: 30 }, coT = 0, coN = 0, agT = 0;
  var PERCHE = [['frase', 'Il sito parla di stand'], ['fiere', 'Il sito parla di fiere'], ['leggere', 'Sito ancora da leggere'], ['nome', 'Solo il nome, senza sito'], ['muto', 'Il sito non si apre'], ['zitto', 'Il sito non parla di stand'], ['misto', 'Fa stand, ma anche altro']];
  function coda() {
    var k = ++coN; return api('alle_coda', null, '&quanti=' + cq.quanti + (cq.cc ? '&cc=' + cq.cc : '') + (cq.perche ? '&perche=' + cq.perche : '') + (cq.q ? '&q=' + encodeURIComponent(cq.q) : '')).then(function (r) { if (k !== coN) return; if (!r.coda) throw new Error(r.errore || 'vecchia'); CO = r; disegnaCoda(); })
      .catch(function (e) { if (e.message !== 'accesso' && k === coN && !CO) $('#al-coda').hidden = true; });
  }
  var evid = function (t) { return esc(t).replace(/((?:exhibition |trade show |expo )?(?:messe|beurs)?-?stands?(?:bau\w*|bouw\w*)?|messe-?bau\w*|messest(?:a|ä)nd\w*|allestiment\w*|allestitor\w*|fierist\w*|standist\w*|booths?|stoisk\w*|targow\w*|sajamsk\w*|sejemsk\w*|štand\w*|ausstellungsbau\w*)/gi, '<mark>$1</mark>'); };
  function motivo(x) {
    if (x.pe === 'misto') return 'Di stand ne parla, ma sul sito ' + ({ 'fa audio e luci': 'si occupa soprattutto di audio e luci', 'fa catering': 'parla soprattutto di catering' }[x.mx] || 'fa soprattutto marketing e comunicazione') + '.' + (x.fr ? ' C\'è scritto: <q>' + evid(x.fr) + '</q>' : '');
    if (x.pe === 'frase') return 'Sul suo sito c\'è scritto: <q>' + evid(x.fr) + '</q>';
    if (x.pe === 'fiere') return 'Non scrive proprio «stand», ma sul sito c\'è scritto: <q>' + esc(x.fr) + '</q>';
    if (x.b) return 'Ha vinto un bando per stand: <a target="_blank" rel="noopener noreferrer" href="' + esc(x.b.u) + '">' + esc(x.b.t) + '</a>';
    return { leggere: 'Il sito lo leggiamo noi nei prossimi minuti, poi vi diciamo cosa c\'è scritto.', nome: 'Il nome fa pensare a uno stand, ma non abbiamo trovato un suo sito.', muto: 'Il nome fa pensare a uno stand, ma il sito non si lascia leggere. Provate voi.', zitto: 'Il nome fa pensare a uno stand, ma il sito non ne parla.' }[x.pe] || '';
  }
  function rigaCoda(x) {
    var g = encodeURIComponent(x.n + ' ' + x.z), a = function (u, t) { return '<a class="ghost" target="_blank" rel="noopener noreferrer" href="' + esc(u) + '">' + t + ' ↗</a>'; };
    return '<div class="al-q" data-q="' + x.i + '"><div><h4>' + esc(x.n) + '</h4><p>' + [esc(x.z) + (x.c && x.c !== 'IT' ? ' ' + bandiera(x.c) + ' ' + esc(nomePaese(x.c)) : ''), x.a == null ? '' : n(km(SEDE, x)) + ' km', x.m ? 'segnato come ' + esc(x.m) : ''].filter(Boolean).join(' · ') + '</p><p>' + motivo(x) + '</p>' +
      '<div class="al-a">' + (x.s ? a(x.s, 'Apri il sito') : '') + a('https://www.google.com/search?q=' + g, 'Google') + a('https://www.google.com/maps/search/' + g, 'Google Maps') + (x.l ? a(x.l, pagina(x.l)) : '') + (x.tel ? '<a class="ghost" href="tel:' + esc(telPulito(x.tel)) + '">' + esc(x.tel) + '</a>' : '') + posta(x, 3) + '</div></div>' +
      '<div class="al-de"><button class="al-si" data-si="' + x.i + '" aria-label="Sì, ' + esc(x.n) + ' fa stand">Sì, fa stand</button><button class="ghost" data-no="' + x.i + '" aria-label="No, scarta ' + esc(x.n) + '">No, scarta</button></div></div>';
  }
  function disegnaCoda() {
    var el = $('#al-coda'), filtrata = cq.q || cq.cc || cq.perche; el.hidden = !CO.tot && !filtrata; if (el.hidden) return;
    if (!$('#co-lista')) {
      el.innerHTML = '<div class="cp-h"><h3 id="co-tit"></h3></div><p class="al-p">Qui ci sono le ditte di cui non siamo sicuri. Guardate il sito e decidete: chi accettate entra in elenco e sulla mappa, chi scartate non torna più.</p>' +
        '<div class="al-f"><label>Cerca un nome o una città<input id="co-q" type="search" autocomplete="off"></label><label>Paese<select id="co-cc"></select></label><label>Perché è qui<select id="co-pe"></select></label></div><p class="al-fatto" id="co-fatto" role="status"></p><div id="co-lista"></div>';
      $('#co-q').addEventListener('input', function () { var v = this.value.trim(); clearTimeout(coT); coT = setTimeout(function () { cq.q = v; cq.quanti = 30; coda(); }, 350); });
      $('#co-cc').onchange = function () { cq.cc = this.value; cq.quanti = 30; coda(); }; $('#co-pe').onchange = function () { cq.perche = this.value; cq.quanti = 30; coda(); };
    }
    $('#co-tit').textContent = 'Da controllare: ' + n(CO.tot); var somma = function (o) { return Object.keys(o).reduce(function (a, k) { return a + o[k]; }, 0); };
    $('#co-cc').innerHTML = '<option value="">Tutti i paesi</option>' + CO.paesi.filter(function (p) { return p[0]; }).map(function (p) { return '<option value="' + p[0] + '"' + (cq.cc === p[0] ? ' selected' : '') + '>' + esc(nomePaese(p[0])) + ' (' + n(p[1]) + ')</option>'; }).join('') + (cq.cc && !CO.paesi.some(function (p) { return p[0] === cq.cc; }) ? '<option value="' + cq.cc + '" selected>' + esc(nomePaese(cq.cc)) + ' (0)</option>' : '');
    $('#co-pe').innerHTML = '<option value="">Tutti (' + n(somma(CO.perche)) + ')</option>' + PERCHE.map(function (p) { return CO.perche[p[0]] || cq.perche === p[0] ? '<option value="' + p[0] + '"' + (cq.perche === p[0] ? ' selected' : '') + '>' + p[1] + ' (' + n(CO.perche[p[0]]) + ')</option>' : ''; }).join('');
    $('#co-lista').innerHTML = CO.lista.length ? CO.lista.map(rigaCoda).join('') + (CO.qui > CO.lista.length ? '<button class="ghost" id="co-piu" style="margin-top:12px">Mostrane altri (' + n(CO.qui - CO.lista.length) + ')</button>' : '') : '<div class="empty">' + (filtrata ? 'Nessuno con queste scelte.' : 'Avete controllato tutto.') + '</div>';
    var b = $('#co-piu'); if (b) b.onclick = function () { cq.quanti = Math.min(200, cq.quanti + 50); this.disabled = true; coda(); };
  }
  // elenco e mappa si rileggono qualche secondo dopo l'ultima decisione, senza toccare la coda
  function aggiorna() { clearTimeout(agT); agT = setTimeout(function () { api('alle', null, qs()).then(function (r) { if (!r.ok || !r.allestitori) return; D = r; testa(); giri(); lista(); sotto(); }).catch(function () {}); }, 2500); }
  function decidi(i, si) {
    var x = CO.lista.filter(function (y) { return y.i === i; })[0], el = $('.al-q[data-q="' + i + '"]'), f = $('#co-fatto'); if (!x || !el) return; $$('.al-de button', el).forEach(function (b) { b.disabled = true; });
    api('alle_salva', { id: i, stato: si ? 'attivo' : 'scartato' }).then(function (r) {
      if (!r.ok) throw new Error(r.errore || 'Non salvato.'); var p = CO.lista.indexOf(x), fu = el.nextElementSibling; CO.lista.splice(p, 1); CO.tot--; CO.qui--; if (CO.perche[x.pe]) CO.perche[x.pe]--; CO.paesi.forEach(function (y) { if (y[0] === x.c) y[1]--; }); D.attesa = CO.tot;
      var vicino = CO.lista[p] || CO.lista[p - 1]; if (CO.lista.length || !CO.qui) disegnaCoda(); if (CO.lista.length < 8 && CO.qui > CO.lista.length) coda(); testa(); if (fu && vicino) { var b = $('.al-q[data-q="' + vicino.i + '"] [data-si]'); if (b) b.focus({ preventScroll: true }); }
      f = $('#co-fatto'); if (f) { f.innerHTML = '«' + esc(x.n) + '» ' + (si ? 'è negli allestitori.' : 'scartato.') + ' <button class="link" id="co-annulla">Annulla</button>'; $('#co-annulla').onclick = function () { this.disabled = true; api('alle_salva', { id: i, stato: 'attesa' }).then(function (j) { if (!j.ok) throw new Error(j.errore); f.textContent = '«' + x.n + '» è di nuovo da controllare.'; coda(); aggiorna(); }).catch(function (e) { if (e.message !== 'accesso') f.textContent = 'Non riesco ad annullare. Riprovate.'; }); }; }
      aggiorna();
    }).catch(function (y) { $$('.al-de button', el).forEach(function (b) { b.disabled = false; }); if (y.message !== 'accesso' && f) f.textContent = y.message === 'Failed to fetch' ? 'Il server non ha risposto. Riprovate.' : y.message; });
  }

  /* ---------- chi è stato trovato, giro per giro ---------- */
  var interi = {};   // giri aperti con «altri»
  function quandoGiro(t) { var d = new Date(t * 1000), g = function (x) { return x.toDateString(); }, o = d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }), ieri = new Date(); ieri.setDate(ieri.getDate() - 1); return (g(d) === g(new Date()) ? 'Oggi' : g(d) === g(ieri) ? 'Ieri' : d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' })) + ' alle ' + o; }
  function dalle(a, b) { if (!a || a === b) return quandoGiro(b); var x = quandoGiro(a).split(' alle '), y = quandoGiro(b).split(' alle '); return x[0] === y[0] ? x[0] + ' dalle ' + x[1] + ' alle ' + y[1] : 'Da ' + quandoGiro(a).toLowerCase() + ' a ' + quandoGiro(b).toLowerCase(); }
  function unGiro(g, primo) {
    if (!g.n) return '<div class="al-gi vuoto"><h4><time>' + dalle(g.fino, g.t) + '</time>Nessuno di nuovo' + (g.quanti > 1 ? ' in ' + g.quanti + ' giri' : '') + '</h4></div>';
    var max = interi[g.t] ? 80 : primo ? 24 : 10, V = g.chi.slice(0, max);
    return '<div class="al-gi"><h4><time>' + quandoGiro(g.t) + '</time>' + n(g.n) + (g.n === 1 ? ' nuovo' : ' nuovi') + '</h4><div class="al-chi">' + V.map(function (c) { return '<button data-vai="' + c[0] + '" data-m="' + c[4] + '">' + esc(c[1]) + '<small>' + esc(c[2]) + (c[3] && c[3] !== 'IT' ? ' ' + bandiera(c[3]) : '') + '</small></button>'; }).join('') + (g.n > V.length ? (V.length < g.chi.length ? '<button class="altri" data-altri="' + g.t + '">Altri ' + n(g.n - V.length) + '</button>' : '<span class="small muted" style="align-self:center">e altri ' + n(g.n - V.length) + ' in elenco</span>') : '') + '</div></div>';
  }
  function giri() {
    var G = [], el = $('#al-giri'), aperti = $('#al-giri details'), ap = aperti && aperti.open; el.hidden = !D.giri.length; if (!D.giri.length) return;
    D.giri.forEach(function (g) { var u = G[G.length - 1]; if (!g.n && u && !u.n) { u.fino = g.t; u.quanti++; } else G.push({ t: g.t, n: g.n, chi: g.chi, fino: g.t, quanti: 1 }); });   // i giri vuoti di fila stanno su una riga
    el.innerHTML = '<h3>Trovati di nuovo, giro per giro</h3>' + G.slice(0, 3).map(function (g, i) { return unGiro(g, !i); }).join('') + (G.length > 3 ? '<details' + (ap ? ' open' : '') + '><summary class="small" style="margin-top:6px">Giri di prima</summary>' + G.slice(3).map(function (g) { return unGiro(g); }).join('') + '</details>' : '');
  }
  // dal nome alla sua scheda: via i filtri, mappa su di lui
  function mostraUno(i, riprova) {
    var x = D.lista.filter(function (y) { return y.i === i; })[0];
    if (!x && !riprova && (paese || !luogo.sede)) { paese = ''; luogo = SEDE; store.set('luogo', null); $('#al-q').value = ''; carica().then(function () { mostraUno(i, true); }); return; }
    if (!x || x.x) { msg('Non lo trovo più nell\'elenco: forse è stato tolto. Ricaricate la pagina.', true); return; }
    filtri = {}; tipo = ''; raggio = '0'; $('#al-ti').value = ''; $('#al-km').value = '0'; $$('#al-chip button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); if (paese && x.c !== paese) paese = '';
    msg(''); aperto = 0; lista(); mappa.setView([x.a, x.o], 11, { animate: false }); $('#al-griglia').scrollIntoView({ block: 'start' }); apri(i, true);
  }

  /* ---------- ricerca: città, pulsanti, collegamenti ---------- */
  function links() {
    var c = luogo.nome, q = encodeURIComponent((CERCA[luogo.cc] || INGLESE) + ' ' + (luogo.sede ? 'Veneto' : luogo.loc || c)), a = function (u, t) { return '<a class="ghost" target="_blank" rel="noopener noreferrer" href="' + esc(u) + '">' + t + ' ↗</a>'; };
    $('#al-link').innerHTML = (luogo.sede ? '<span class="muted">Le distanze partono dalla sede di Fontanelle. Scrivete una città per vedere chi è più vicino.</span>' : '<button class="btn" id="al-qui"' + (corsa ? ' disabled' : '') + '>' + (corsa ? 'Cerco…' : 'Cercane altri a ' + esc(c)) + '</button>') +
      a('https://www.google.com/search?q=' + q, 'Google') + a('https://www.google.com/maps/search/' + q, 'Google Maps') + a('https://www.facebook.com/search/top?q=' + q, 'Facebook') + (luogo.sede ? '' : '<button class="ghost" id="al-sede">Torna alla sede</button>');
    var b = $('#al-qui'); if (b) b.onclick = function () { msg(''); giro({ citta: luogo.alias || luogo.nome, cc: luogo.cc }); }; b = $('#al-sede'); if (b) b.onclick = function () { scegli(SEDE); $('#al-q').value = ''; };
  }
  function luoghi() {
    if (LU) return LU;
    return LU = fetch('luoghi.json?v=1').then(function (r) { if (!r.ok) throw new Error('luoghi'); return r.json(); }).then(function (j) { return j.luoghi.map(function (x) { var p = x.split(';'), al = p[0].split('/'); return { nome: al[0], loc: al[al.length - 1], k: al.map(piano), cc: p[1], reg: p[2] === '' ? '' : j.regioni[+p[2]], a: +p[3], o: +p[4], pop: +p[5] }; }); }).catch(function (e) { LU = null; throw e; });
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
    luogo = l.sede ? SEDE : { nome: l.nome, loc: l.loc, cc: l.cc, reg: l.reg, a: l.a, o: l.o }; store.set('luogo', l.sede ? null : luogo); quanti = 40; aperto = 0; links(); lista(); vai();
    if (D.troncato || km(luogo, SEDE) > 150) carica();   // l'elenco contiene i 4.000 più vicini: lontano da qui va riletto
  }

  /* ---------- mappa: gruppi fatti da noi, per non aggiungere librerie ---------- */
  function faiMappa() {
    if (mappa) return; var el = $('#map-alle'); el.classList.add('osm');
    mappa = L.map(el, { minZoom: 4, zoomSnap: 0.5, maxBounds: [[25, -30], [72, 50]] }).setView([luogo.a, luogo.o], 8); rend = L.canvas({ padding: .4, tolerance: 6 });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, keepBuffer: 4, attribution: '© OpenStreetMap' }).addTo(mappa);
    strato = L.layerGroup().addTo(mappa); mappa.on('moveend', disegna); if (window.ResizeObserver) new ResizeObserver(function () { if (el.offsetWidth) mappa.invalidateSize({ pan: false }); }).observe(el);
  }
  var vistaV = [];
  var colore = function (x) { return x.pf ? '#ffd27a' : nuovo(x) ? '#22c493' : x.du ? '#ff7a45' : '#4f8cff'; };
  function disegna() {
    if (!mappa || !D) return; strato.clearLayers(); var z = mappa.getZoom(), b = mappa.getBounds().pad(.25), G = {}, passo = z >= 13 ? 26 : 58;
    vistaV.forEach(function (x) { if (x.a == null || !b.contains([x.a, x.o])) return; var p = mappa.project([x.a, x.o], z), k = Math.floor(p.x / passo) + ':' + Math.floor(p.y / passo), g = G[k] = G[k] || { n: 0, a: 0, o: 0, L: [] }; g.n++; g.a += x.a; g.o += x.o; g.L.push(x); });
    Object.keys(G).forEach(function (k) {
      var g = G[k];
      if (g.n === 1 || g.n < 4 && z >= 9 || z >= 17) { g.L.forEach(function (x, i) { var gira = g.L.filter(function (y) { return y.a === x.a && y.o === x.o; }).length > 1 ? i : 0, p = gira ? mappa.unproject(mappa.project([x.a, x.o], z).add([Math.cos(gira * 2.4) * 13, Math.sin(gira * 2.4) * 13]), z) : [x.a, x.o];
        L.circleMarker(p, { renderer: rend, radius: x.i === aperto ? 10 : 7, color: x.i === aperto ? '#fff' : '#05080f', weight: 2, fillColor: colore(x), fillOpacity: x.p < 0 ? .55 : .95 }).bindTooltip(esc(x.n) + '<br>' + esc(x.z), { direction: 'top' }).on('click', function () { apri(x.i, true); }).addTo(strato); }); return; }
      var r = Math.min(54, 26 + Math.log2(g.n) * 4.2), m = L.marker([g.a / g.n, g.o / g.n], { icon: L.divIcon({ className: '', iconSize: [r, r], html: '<div class="al-cl' + (g.n >= 50 ? ' g' : '') + '" style="width:' + r + 'px;height:' + r + 'px">' + n(g.n) + '</div>' }), title: n(g.n) + ' allestitori', alt: n(g.n) + ' allestitori: ingrandisci' }).addTo(strato);
      m.on('click', function () { var q = L.latLngBounds(g.L.map(function (x) { return [x.a, x.o]; })); if (q.getNorthEast().distanceTo(q.getSouthWest()) < 60) mappa.setView(q.getCenter(), 17); else mappa.fitBounds(q.pad(.15), { maxZoom: 16 }); });
    });
    if (puntoQui) puntoQui.remove(); puntoQui = L.marker([luogo.a, luogo.o], { icon: L.divIcon({ className: '', iconSize: [18, 18], html: '<div class="al-qui"></div>' }), title: luogo.nome, interactive: false, zIndexOffset: 1000 }).addTo(mappa);
  }
  function vai() { if (mappa) mappa.setView([luogo.a, luogo.o], +raggio ? { 50: 9.5, 100: 8.5, 200: 7.5, 500: 6 }[raggio] : luogo.sede ? 8 : 10); }

  // dopo un filtro: se quelli rimasti sono fuori dalla mappa, si allarga fino a vedere i più vicini
  function inquadra() { if (!mappa || !vistaV.length) return; var b = mappa.getBounds(), V = vistaV.slice(0, 12); if (V.filter(function (x) { return b.contains([x.a, x.o]); }).length >= Math.min(3, V.length)) return; mappa.fitBounds(L.latLngBounds(V.slice(0, 6).map(function (x) { return [x.a, x.o]; }).concat([[luogo.a, luogo.o]])).pad(.15), { maxZoom: 12, animate: false }); }

  /* ---------- elenco ---------- */
  // le email come pulsanti; se il sito non ne scrive nessuna, la pagina dei contatti
  var posta = function (x, max) { var E = x.em || []; return E.slice(0, max).map(function (e) { return '<a class="ghost" href="mailto:' + esc(e) + '">' + esc(e) + '</a>'; }).join('') + (!E.length && x.ct ? '<a class="ghost" target="_blank" rel="noopener noreferrer" href="' + esc(x.ct) + '">Pagina contatti ↗</a>' : ''); };
  var telPulito = function (t) { return String(t).replace(/[^\d+]/g, ''); };
  function wa(x) { var t = x.wa ? telPulito(x.wa).replace(/^\+/, '') : telPulito(x.tel).replace(/^(\+|00)/, ''); if (!x.wa) { if (/^3\d{8,9}$/.test(t)) t = '39' + t; else if (/^356[79]\d{7}$/.test(t)) return 'https://wa.me/' + t; else if (!/^393\d{8,9}$/.test(t)) return ''; } return 'https://wa.me/' + t; }
  function riga(x) {
    var su = aperto === x.i, w = wa(x), ha = COSE.filter(function (c) { return x.f[c[0]] === 1; }), url = x.s || x.l;
    return '<div class="al-r' + (su ? ' al-sel' : '') + '" data-i="' + x.i + '"><h4><button data-a="apri" aria-expanded="' + su + '">' + (x.pf ? '★ ' : '') + esc(x.n) + '</button><span class="d">' + (x.km < 1 ? 'qui' : n(x.km) + ' km') + '</span></h4><p class="dove">' + esc(x.z) + (x.c && x.c !== 'IT' ? ' ' + bandiera(x.c) + ' ' + esc(nomePaese(x.c)) : '') + (x.p < 0 ? ' <span class="muted">(zona indicativa)</span>' : '') + '</p>' + (x.d && !su ? '<p class="dove">' + esc(x.d) + '</p>' : '') +
      '<div class="al-b">' + (nuovo(x) ? '<span class="cp-st nuovo">Nuovo</span>' : '') + (x.du ? '<span class="cp-st no">Da verificare</span>' : '') + ha.map(function (c) { return '<span class="cp-st ' + c[3] + '">' + c[2] + '</span>'; }).join('') + (!ha.length && !x.du ? '<span class="small muted">' + (x.s ? 'Sito ancora da leggere' : 'Da chiedere cosa fa') + '</span>' : '') + '</div>' +
      '<div class="al-a">' + (x.tel ? '<a class="ghost" href="tel:' + esc(telPulito(x.tel)) + '">' + esc(x.tel) + '</a>' : '') + (w ? '<a class="ghost" target="_blank" rel="noopener noreferrer" href="' + esc(w) + '">WhatsApp</a>' : '') + posta(x, 2) + ((x.em || []).length > 2 && !su ? '<button class="ghost" data-a="apri">Altre ' + (x.em.length - 2) + ' email</button>' : '') + (url ? '<a class="ghost" target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">' + (x.s ? 'Sito' : pagina(x.l)) + ' ↗</a>' : '') + (!x.tel && !x.s ? '<a class="ghost" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=' + encodeURIComponent(x.n + ' ' + x.z + ' ' + (CERCA[x.c] || INGLESE)) + '">Cerca il numero ↗</a>' : '') + '<button class="ghost" data-a="pref" aria-pressed="' + !!x.pf + '">' + (x.pf ? '★ Preferito' : '☆ Preferito') + '</button></div>' + (su ? '<div class="al-d">' + dettaglio(x) + '</div>' : '') + '</div>';
  }
  function dettaglio(x) {
    var u = dett[x.i]; if (!u) return 'Apro la scheda…'; if (u.errore) return esc(u.errore); var F = u.auto.f || {}, M = u.mano || {}, r = [], k = function (a, b) { r.push('<dt>' + a + '</dt><dd>' + b + '</dd>'); };
    if (x.du) k('Da verificare', 'Dal nome sembra un allestitore, ma non l\'abbiamo ancora letto nel suo sito. Aprite il sito o telefonate prima di contarci.'); if (u.auto.m) k('Segnato come', esc(u.auto.m)); if (u.auto.fr) k('Sul suo sito', '<q>' + esc(u.auto.fr) + '</q>'); if (u.auto.d && !(u.auto.b && u.fonte === 'bandi')) k('In breve', esc(u.auto.d)); if (u.auto.b) k('Ultimo bando vinto', '<a target="_blank" rel="noopener noreferrer" href="' + esc(u.auto.b.u) + '">' + esc(u.auto.b.t) + '</a>, ' + esc(u.auto.b.d.split('-').reverse().join('/'))); if (u.indirizzo) k('Indirizzo', esc(u.indirizzo)); var E = String(u.email || '').split(/[,;\s]+/).filter(Boolean); if (E.length) k('Email', E.map(function (e) { return '<a href="mailto:' + esc(e) + '">' + esc(e) + '</a> <button class="link" data-copia="' + esc(e) + '">Copia</button>'; }).join('<br>')); else if (u.auto.cm) k('Email', (u.auto.pm ? 'Sul sito ci sono solo email di singole persone' : 'Sul sito non ne abbiamo trovate') + (u.auto.ct ? ': <a target="_blank" rel="noopener noreferrer" href="' + esc(u.auto.ct) + '">aprite i contatti</a>' : '') + '.'); if (u.note) k('Le vostre note', esc(u.note).replace(/\n/g, '<br>'));
    COSE.forEach(function (c) { if (c[0] === 'bandi' && u.auto.b && M.bandi == null) return; var m = M[c[0]], f = F[c[0]]; if (m === 0 || m === 1) k(c[1], '<b>' + (m ? 'Sì' : 'No') + '</b>, segnato da voi'); else if (f) k(c[1], (f[0] ? 'Sì' : 'No') + (f[1] && f[1] !== u.auto.d ? ': <q>' + esc(f[1]) + '</q>' : '')); });
    var man = COSE.filter(function (c) { return M[c[0]] == null && !F[c[0]] && CHIEDI.indexOf(c[0]) >= 0; }).map(function (c) { return c[1].toLowerCase(); }); if (man.length) k('Da chiedere', esc(man.join(', ')));
    k('Da dove viene', esc(FONTI[u.fonte] || u.fonte) + ', ' + giorno(u.creato) + (u.link ? ' · <a target="_blank" rel="noopener noreferrer" href="' + esc(u.link) + '">' + pagina(u.link).toLowerCase() + '</a>' : '') + (x.s ? ' · sito ' + (u.letto ? (u.lettura === 'ok' ? 'letto il ' + giorno(u.letto) : esc(u.lettura)) : 'ancora da leggere') : ''));
    return '<dl>' + r.join('') + '</dl><div class="al-a"><button class="ghost" data-a="modifica">Correggi o aggiungi note</button>' + (x.c === 'IT' ? '<a class="ghost" target="_blank" rel="noopener noreferrer" href="https://www.registroimprese.it/">Controlla la ditta ↗</a>' : '') + '<button class="ghost" data-a="togli">Toglilo dalla mappa</button></div>';
  }
  function lista() {
    var S = scelti(), V = S.tutti, ha = Object.keys(filtri).length; vistaV = V;
    $('#al-quanti').textContent = n(V.length) + (V.length === 1 ? ' allestitore' : ' allestitori') + (luogo.sede ? '' : ' da ' + luogo.nome);
    var nota = ha && S.forse.length ? '<p class="small" style="margin:0 0 10px;line-height:1.5;color:var(--ink-2)">' + (anche ? 'In fondo ci sono anche quelli che non lo scrivono: chiedete prima.' : (S.si.length ? 'Questi lo scrivono loro, o l\'avete confermato voi. ' : 'Nessuno qui lo scrive. ') + 'Altri ' + n(S.forse.length) + ' non lo dicono: magari lo fanno.') + ' <button class="link" id="al-anche">' + (anche ? 'Nascondili' : 'Mostra anche loro') + '</button></p>' : '';
    $('#al-box').innerHTML = nota + (V.length ? V.slice(0, quanti).map(riga).join('') + (V.length > quanti ? '<button class="ghost" id="al-piu" style="margin-top:12px">Mostrane altri (' + n(V.length - quanti) + ')</button>' : '') : '<div class="empty">' + (ha && S.forse.length ? '' : 'Nessuno con queste scelte. Allargate la distanza' + (luogo.sede ? '' : ' o premete «Cercane altri a ' + esc(luogo.nome) + '»') + '.') + '</div>') + (D.troncato && !paese ? '<p class="small muted" style="margin:12px 0 0">Qui ci sono i ' + n(D.max) + ' più vicini. Per gli altri scegliete una città o un paese.</p>' : '');
    var b = $('#al-piu'); if (b) b.onclick = function () { quanti += 80; lista(); }; b = $('#al-anche'); if (b) b.onclick = function () { anche = !anche; lista(); }; disegna();
  }
  function apri(i, daMappa) {
    aperto = aperto === i && !daMappa ? 0 : i; if (aperto) { var V = vistaV, p = V.findIndex(function (x) { return x.i === i; }); if (p >= quanti) quanti = p + 10; }
    var x = D.lista.filter(function (y) { return y.i === i; })[0], box = $('#al-box'), giu = box.scrollTop; lista(); box.scrollTop = giu; var r = $('.al-r[data-i="' + i + '"]');
    if (r && daMappa) { if (box.scrollHeight > box.clientHeight + 4) box.scrollTop = r.offsetTop - box.offsetTop - 10; else r.scrollIntoView({ block: 'nearest' }); } else if (aperto && x && x.a != null && mappa && !mappa.getBounds().pad(-.1).contains([x.a, x.o])) mappa.fitBounds(L.latLngBounds([[luogo.a, luogo.o], [x.a, x.o]]).pad(.25), { maxZoom: 13 });
    if (r && !daMappa) { var bt = r.querySelector('[data-a=apri]'); if (bt) bt.focus({ preventScroll: true }); }
    if (aperto && !dett[i]) api('alle_uno', null, '&id=' + i).then(function (u) { dett[i] = u.ok ? u.uno : { errore: u.errore }; }).catch(function () { dett[i] = { errore: 'Non riesco ad aprire la scheda. Riprovate.' }; }).then(function () { var d = $('.al-r[data-i="' + i + '"] .al-d'); if (d && x) d.innerHTML = dettaglio(x); if (dett[i] && dett[i].errore) delete dett[i]; });
  }

  /* ---------- aggiungi e correggi ---------- */
  function modulo(x) {
    var u = x ? dett[x.i] || { mano: {}, note: '', email: '', link: '' } : { mano: {}, note: '', email: '', link: '' }, M = {}, FA = (u.auto && u.auto.f) || {}, cit = x ? { nome: x.z, cc: x.c } : luogo.sede ? null : { nome: luogo.nome, cc: luogo.cc }; Object.keys(u.mano || {}).forEach(function (k) { M[k] = u.mano[k]; });
    var m = $('#modal'), c = function (id, et, v, tipoI, ph) { return '<label>' + et + '<input id="' + id + '" type="' + (tipoI || 'text') + '" value="' + esc(v || '') + '"' + (ph ? ' placeholder="' + ph + '"' : '') + '></label>'; };
    $('#modal-body').innerHTML = '<h2>' + (x ? esc(x.n) : 'Aggiungi un allestitore') + '</h2><p class="small muted" style="margin:0 0 14px">' + (x ? 'Quello che segnate voi vale più di quello che dice il sito.' : 'Bastano il nome e la città. Se mettete il sito, lo leggiamo noi alla prossima ricerca.') + '</p><form class="al-m" id="al-form">' + c('tf-n', 'Nome', x && x.n) +
      '<div class="due"><label style="position:relative">Città<input id="tf-z" autocomplete="off" value="' + esc(cit ? cit.nome : '') + '" placeholder="Per esempio Bologna"><div class="al-sug" id="tf-sug" role="listbox" hidden></div></label>' + c('tf-t', 'Telefono', x && x.tel, 'tel') + '</div><div class="due">' + c('tf-e', 'Email, anche più di una separate da virgola', u.email, 'text') + c('tf-s', 'Sito', x && x.s, 'text', 'esempio.it') + '</div>' + c('tf-l', 'Altra pagina, per esempio Facebook', x ? u.link : '', 'text', 'https://www.facebook.com/…') +
      '<div class="al-t" id="tf-c">' + COSE.map(function (k) { return '<div data-k="' + k[0] + '"><span>' + k[1] + '</span><span class="seg small" role="group" aria-label="' + esc(k[1]) + '">' + [['1', 'Sì'], ['0', 'No'], ['', FA[k[0]] ? (FA[k[0]][0] ? 'Dal sito: sì' : 'Dal sito: no') : 'Non so']].map(function (o) { return '<button type="button" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</span></div>'; }).join('') + '</div><label>Note: con chi avete parlato, che pannelli usano, prezzi, com\'è andata<textarea id="tf-o" rows="3">' + esc(u.note) + '</textarea></label><p class="small" id="tf-err" role="alert" style="color:var(--bad);margin:0" hidden></p><div class="acts"><button class="btn" id="tf-ok">Salva</button><button type="button" class="ghost" id="tf-no">Annulla</button></div></form>';
    var colora = function () { $$('#tf-c>div').forEach(function (d) { var v = M[d.dataset.k]; $$('button', d).forEach(function (b) { var on = b.dataset.v === (v === 0 || v === 1 ? String(v) : ''); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }); }; colora();
    $('#tf-c').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var k = b.closest('[data-k]').dataset.k; if (b.dataset.v === '') delete M[k]; else M[k] = +b.dataset.v; colora(); };
    suggerisci($('#tf-z'), $('#tf-sug'), function (l) { cit = l; }); var chiudi = function () { m.hidden = true; }; $('#tf-no').onclick = chiudi; m.hidden = false; $('#tf-n').focus();
    $('#al-form').onsubmit = function (e) {
      e.preventDefault(); var er = $('#tf-err'), bt = $('#tf-ok'), z = $('#tf-z').value.trim(); er.hidden = true; bt.disabled = true;
      api('alle_salva', { id: x ? x.i : 0, nome: $('#tf-n').value.trim(), citta: z, cc: cit && piano(cit.nome) === piano(z) ? cit.cc : 'IT', telefono: $('#tf-t').value.trim(), email: $('#tf-e').value.trim(), sito: $('#tf-s').value.trim(), link: $('#tf-l').value.trim(), mano: M, note: $('#tf-o').value.trim() })
        .then(function (r) { if (!r.ok) throw new Error(r.errore || 'Non salvato.'); chiudi(); aperto = 0; return carica().then(function () { msg('Salvato.'); if (r.id && D.lista.some(function (y) { return y.i === r.id; })) apri(r.id, true); }); }).catch(function (y) { bt.disabled = false; if (y.message === 'accesso') return; er.textContent = y.message === 'Failed to fetch' ? 'Il server non ha risposto. Riprovate.' : y.message; er.hidden = false; });
    };
  }

  /* ---------- riquadri in basso ---------- */
  function sotto() {
    var O = D.lista.filter(function (x) { return x.t === 'online' && !x.x; }).sort(function (a, b) { return a.i - b.i; }), T = D.lista.filter(function (x) { return x.x; }), w = D.web;
    $('#al-sotto').innerHTML = '<div class="card"><h3>Altri posti dove cercarli</h3><div class="al-o">' + O.map(function (x) { return '<div><a target="_blank" rel="noopener noreferrer" href="' + esc(x.s) + '"><b>' + esc(x.n) + '</b> ↗</a><p>' + esc(x.d) + '</p></div>'; }).join('') + '</div></div>' +
      '<div class="card"><h3>Prima di scrivere a tutti</h3><p class="al-p">Meglio una telefonata o una mail scritta per quella ditta. La stessa pubblicità mandata per email a tanti, in Italia, richiede il consenso di chi la riceve, anche quando è un\'azienda. </p></div>' +
      '<div class="card"><h3>Come scegliamo chi mostrare</h3><p class="al-p">Entra in elenco da solo chi lo dice già nel nome, come «Rossi Messebau», chi lo scrive chiaro nel suo sito e chi ha vinto bandi per stand. Chi ne parla appena, o si chiama solo «Allestimenti» e potrebbe allestire furgoni, va in «Da controllare» e decidete voi. Chi non parla mai di stand non si salva, e non entrano nemmeno le fiere, i quartieri fieristici, chi le organizza, le hostess e i trasporti. Fuori anche le agenzie di marketing, chi fa solo audio e luci e il catering; chi ha una falegnameria sua resta sempre. Se in elenco ne trovate uno sbagliato, apritelo e premete «Toglilo dalla mappa»: non torna più.</p></div>' +
      '<div class="card"><h3>Cosa ha fatto da solo</h3>' + (D.diario.length ? '<ul class="ce-d">' + D.diario.slice(0, 6).map(vd).join('') + '</ul>' + (D.diario.length > 6 ? '<details><summary class="small" style="margin-top:8px">Le ultime ' + n(D.diario.length) + ' ricerche</summary><ul class="ce-d">' + D.diario.slice(6).map(vd).join('') + '</ul></details>' : '') : '<p class="muted small">La prima ricerca parte adesso.</p>') +
      '<p class="small muted" style="margin:12px 0 0;line-height:1.55">' + (w.chiave ? 'Google: ' + n(w.oggi) + (w.oggi === 1 ? ' ricerca fatta' : ' ricerche fatte') + ' oggi, al massimo ' + n(w.giorno) + ' al giorno, e solo se ne restano per le altre schede. ' : '') + 'Fonti: Overture Maps Foundation (dati aperti di Meta, Microsoft, Foursquare e altri), bandi europei © Unione europea (TED), registro LEI (GLEIF), registro francese delle imprese (Licence Ouverte), © OpenStreetMap, siti delle ditte. Città: GeoNames.</p>' + (T.length ? '<details style="margin-top:10px"><summary class="small">Tolti dalla mappa (' + n(T.length) + ')</summary><p class="small" style="line-height:2">' + T.slice(0, 200).map(function (x) { return esc(x.n) + ' <button class="link" data-rimetti="' + x.i + '">Rimetti</button>'; }).join(' · ') + '</p></details>' : '') + '</div>';
  }
  var vd = function (x) { return '<li><time>' + quando(x.t) + '</time><span>' + esc(x.testo.charAt(0).toUpperCase() + x.testo.slice(1)) + '</span></li>'; };

  function mostra() {
    var prima = $('#al-griglia').hidden; $('#al-cerca').hidden = $('#al-griglia').hidden = false; testa(); coda(); giri(); links(); if (!$('#al-q').value && !luogo.sede) $('#al-q').value = luogo.nome;
    $('#al-cc').innerHTML = '<option value="">Tutti i paesi</option>' + D.paesi.filter(function (p) { return p[0]; }).map(function (p) { return '<option value="' + p[0] + '"' + (paese === p[0] ? ' selected' : '') + '>' + esc(nomePaese(p[0])) + ' (' + n(p[1]) + ')</option>'; }).join('');
    faiMappa(); if (prima) { mappa.invalidateSize(); vai(); } lista(); sotto();
  }

  /* ---------- eventi ---------- */
  suggerisci($('#al-q'), $('#al-sug'), function (l) { scegli(l); });
  $('#al-q').addEventListener('search', function () { if (!this.value && !luogo.sede) scegli(SEDE); });
  $('#al-km').onchange = function () { raggio = this.value; quanti = 40; lista(); vai(); };
  $('#al-cc').onchange = function () { paese = this.value; quanti = 40; carica().then(function () { var P = vistaV.filter(function (x) { return x.a != null; }); if (paese && P.length) mappa.fitBounds(L.latLngBounds(P.map(function (x) { return [x.a, x.o]; })).pad(.08), { maxZoom: 10 }); else vai(); }); };
  $('#al-ti').onchange = function () { tipo = this.value; quanti = 40; lista(); inquadra(); };
  $('#al-chip').onclick = function (e) { var b = e.target.closest('[data-c]'); if (!b) return; var k = b.dataset.c, su = !filtri[k]; if (su) filtri[k] = 1; else delete filtri[k]; b.setAttribute('aria-pressed', String(su)); quanti = 40; lista(); inquadra(); };
  $('#al-nuovo').onclick = function () { modulo(null); };
  sec.addEventListener('click', function (e) {
    var va = e.target.closest('[data-vai]'), al = e.target.closest('[data-altri]'); if (al) { interi[al.dataset.altri] = 1; giri(); return; }
    if (va) { if (va.dataset.m === '0') msg('«' + va.firstChild.textContent + '» non è ancora sulla mappa: ci vuole qualche giro per trovare l\'indirizzo.'); else mostraUno(+va.dataset.vai); return; }
    var qs1 = e.target.closest('[data-si]'), qn = e.target.closest('[data-no]'); if (qs1) { decidi(+qs1.dataset.si, true); return; } if (qn) { decidi(+qn.dataset.no, false); return; }
    var co = e.target.closest('[data-copia]'); if (co) { navigator.clipboard.writeText(co.dataset.copia).then(function () { co.textContent = 'Copiata'; setTimeout(function () { co.textContent = 'Copia'; }, 1500); }).catch(function () { co.textContent = 'Non riesco a copiare'; }); return; }
    var ri = e.target.closest('[data-rimetti]'); if (ri) { ri.disabled = true; api('alle_salva', { id: +ri.dataset.rimetti, stato: 'attivo' }).then(function () { carica(); }); return; }
    var b = e.target.closest('[data-a]'), r = e.target.closest('.al-r'); if (!b || !r || !D) return; var i = +r.dataset.i, x = D.lista.filter(function (y) { return y.i === i; })[0]; if (!x) return;
    var salva = function (c, fatto) { c.id = i; api('alle_salva', c).then(function (j) { if (!j.ok) throw new Error(j.errore || 'Non salvato.'); fatto(); }).catch(function (y) { if (y.message !== 'accesso') msg(y.message === 'Failed to fetch' ? 'Il server non ha risposto. Riprovate.' : y.message, true); }); };
    if (b.dataset.a === 'apri') apri(i); else if (b.dataset.a === 'modifica') modulo(x);
    else if (b.dataset.a === 'pref') salva({ pref: !x.pf }, function () { x.pf = x.pf ? 0 : 1; lista(); }); else if (b.dataset.a === 'togli') salva({ stato: 'scartato' }, function () { x.x = 1; aperto = 0; lista(); sotto(); msg(x.n + ' tolto dalla mappa. Lo ritrovate in fondo, in «Tolti dalla mappa».'); });
  });
  document.addEventListener('pd-tab', function (e) { if (e.detail !== 'allestitori') return; if (!D) carica(); else setTimeout(function () { mappa.invalidateSize(); }, 60); });
  // conto alla rovescia; tre minuti dopo la ricerca di ogni ora la scheda si rilegge da sola, se non ci state lavorando
  var letta = -1; setInterval(function () { timer(); var d = new Date(); if (D && D.acceso && d.getMinutes() === 0 && letta !== d.getHours() && sec.classList.contains('on') && !document.hidden && !corsa && !aperto && $('#modal').hidden) { letta = d.getHours(); carica(); } }, 15000);
  if (sec.classList.contains('on')) carica();
})();
