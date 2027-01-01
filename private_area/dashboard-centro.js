/* PAN.DOOR.A — dashboard · scheda Centro (23/12/2026)
   Il sito si analizza da solo ogni ora: comportamento di chi visita, moduli, completezza delle pagine, concorrenti, ricerche.
   I calcoli li fa la funzione Supabase "pd" (azioni centro, centro_ora, centro_stato, centro_sito, centro_auto): qui si mostrano soltanto.
   Usa le classi cp-* definite in dashboard-competitor.js. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NF = new Intl.NumberFormat('it-IT'), n = function (x) { return NF.format(Math.round(+x || 0)); };
  var N1 = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 });
  var perc = function (a, b) { return b ? Math.round(a / b * 100) : 0; };
  var quando = function (t) { return t ? new Date(t * 1000).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'mai'; };
  var sec = $('#tab-centro'); if (!sec) return;
  var css = document.createElement('style');
  css.textContent = '#ce .kpis{grid-template-columns:repeat(auto-fit,minmax(135px,1fr))}#ce .kpi em{white-space:normal}#ce>.card,#ce>.cols2{margin-bottom:14px}#ce>.cols2{margin-top:0}#ce .table-wrap{max-height:none}#ce th.num{text-align:right}#ce h4 a,#ce td a{word-break:break-word}.ce-p{font-size:14px;line-height:1.55;color:var(--ink-2);margin:0 0 10px;max-width:95ch}.ce-b{display:grid;grid-template-columns:minmax(120px,1.1fr) 1.6fr auto;gap:10px;align-items:center;font-size:13.5px;padding:6px 0}.ce-b>span{overflow-wrap:anywhere}.ce-b i{display:block;height:10px;border-radius:5px;background:rgba(127,138,160,.22);position:relative;overflow:hidden}.ce-b i::after{content:"";position:absolute;inset:0 auto 0 0;width:var(--w);background:var(--s1);border-radius:5px}.ce-b b{text-align:right;font-variant-numeric:tabular-nums}.ce-m td,.ce-m th{text-align:center;white-space:nowrap}.ce-m td:first-child,.ce-m th:first-child{text-align:left;position:sticky;left:0;background:var(--card-s,#111a2c);z-index:1}.ce-m .si{color:var(--good);font-weight:800}.ce-m .no{color:var(--muted)}.ce-m th{text-transform:none!important;letter-spacing:0!important;font-size:12px!important}.ce-f{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center}.ce-f input,.ce-f select{background:var(--page);border:1px solid var(--line-2);border-radius:11px;padding:9px 11px;color:inherit;color-scheme:dark;min-width:0}.ce-f input{flex:1 1 200px;max-width:320px}.ce-d{list-style:none;margin:0;padding:0;font-size:13.5px}.ce-d li{display:grid;grid-template-columns:92px 1fr;gap:10px;padding:7px 0;border-top:1px solid var(--line);color:var(--ink-2)}.ce-d li:first-child{border:0}.ce-d time{color:var(--muted)}.ce-t{margin:10px 0 0;padding:0;list-style:none}.ce-t li{padding:8px 0;border-top:1px solid var(--line);font-size:14px;line-height:1.5}';
  document.head.appendChild(css);
  sec.innerHTML = '<p id="ce-msg" class="small" role="status" style="margin:0 0 12px" hidden></p><div id="ce"><div class="card empty">Apro il centro…</div></div>';
  var D = null, filtro = 'tutte', quante = 8, aperta = '', corsa = false;
  var CAT = [['contatti', 'Lasciare i dati', 'a'], ['esperienza', 'Dove si bloccano', 'd'], ['concorrenti', 'Cosa hanno gli altri', 'b'], ['ricerche', 'Cosa cercano', 'c'], ['completezza', 'Cosa manca nel sito', 'o']];
  var catDi = function (k) { return CAT.filter(function (x) { return x[0] === k; })[0] || CAT[1]; };
  var PAESI = { it: '🇮🇹 Italia', fr: '🇫🇷 Francia', es: '🇪🇸 Spagna', hr: '🇭🇷 Croazia', de: '🇩🇪 Germania, Austria e Svizzera' };
  var msg = function (t, male) { var p = $('#ce-msg'); p.hidden = !t; p.textContent = t || ''; p.style.color = male ? 'var(--bad)' : 'var(--good)'; };
  var link = function (u) { return /^\//.test(u || '') ? '<a target="_blank" rel="noopener" href="https://' + esc(D.dominio + u) + '">' + esc(u) + '</a>' : esc(u); };

  function chiama(a, corpo) {
    var o = { cache: 'no-store', headers: PDADM.headers() };
    if (corpo) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(corpo); }
    return fetch(PDADM.url('a=' + a), o).then(function (r) { if (r.status === 401) { PDADM.esci(); throw new Error('accesso'); } return r.json(); }).then(function (r) {
      if (!r.ok || !r.centro) throw new Error(!r.errore || r.errore === 'azione' || r.ok ? 'vecchia' : r.errore);
      D = r; mostra(); if (r.avviso) msg(r.avviso);
    }).catch(function (e) {
      if (e.message === 'accesso') return;
      if (D) { mostra(); msg(e.message === 'vecchia' ? 'La funzione pd va aggiornata.' : e.message, true); return; }
      $('#ce').innerHTML = '<div class="card"><h3>Centro di miglioramento</h3><p class="cp-tx">' + (e.message === 'vecchia' ? 'Per accendere il centro va aggiornata la funzione <b>pd</b> su Supabase: incollate il file <code>_supabase/2-edge-function-pd.ts</code> e premete Deploy.' : esc(e.message)) + '</p></div>';
    });
  }

  /* le idee della scheda Competitor hanno un'altra forma: qui diventano uguali alle altre */
  var daRicerca = function (x) { var w = (x.parole || [])[0] || {}; return { k: 'ric|' + x.paese + '|' + x.k, tipo: x.tipo === 'crea' ? 'Pagina da creare' : x.tipo === 'titolo' ? 'Titolo da cambiare' : 'Pagina da migliorare', cat: 'ricerche', u: x.tipo === 'crea' ? '' : x.u, nome: x.tipo === 'crea' ? x.nome : '', perche: x.perche, fare: x.fare || [], prove: [], misura: w.pos ? 'siamo ' + N1.format(w.pos) + 'º' : 'non usciamo', punti: x.punti, stato: 'aperta', visto: x.visto, giro: x.giro, paese: x.paese, prodotto: x.cat, url: x.url }; };
  var tutte = function () { return D.lista.concat((D.ricerche || []).map(daRicerca)); };
  function testoIdea(x) { return x.tipo.toUpperCase() + (x.nome ? ': ' + x.nome : '') + (x.u && x.u !== '/' ? ' — pagina ' + x.u : x.url ? ' — indirizzo ' + x.url : '') + (x.paese ? ' (' + PAESI[x.paese].replace(/^\S+ /, '') + ')' : '') + '\nPerché: ' + x.perche + (x.prove && x.prove.length ? '\nDettagli: ' + x.prove.join('; ') : '') + '\nCosa fare: ' + x.fare.join(' '); }
  function copia(l, b) {
    var t = 'Lavoro sul sito pandooragroup.it, cartella pandoora_site. Idee prese dal Centro della private_area il ' + new Date().toLocaleDateString('it-IT') + ':\n\n' + l.map(function (x, i) { return (i + 1) + '. ' + testoIdea(x); }).join('\n\n') + '\n\nUsa solo prodotti, prezzi e tempi già presenti sul sito. Non copiare testi o foto dei concorrenti.';
    var ok = function () { var v = b.textContent; b.textContent = 'Copiato'; setTimeout(function () { b.textContent = v; }, 1800); };
    var male = function () { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { msg('Non riesco a copiare: provate con un altro browser.', true); } a.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, male); else male();
  }

  /* prima una per tipo, così in cima non c'è sempre la stessa cosa */
  function mescola(L) { var q = CAT.map(function (c) { return L.filter(function (x) { return x.cat === c[0]; }); }), o = []; while (q.some(function (x) { return x.length; })) q.forEach(function (x) { if (x.length) o.push(x.shift()); }); return o; }
  function kpi(nome, val, prima, meglioSu, unita) {
    var d = prima == null ? null : val - prima, buono = d === 0 || d == null ? '' : (d > 0) === meglioSu ? 'up' : 'down';
    return '<div class="kpi"><span>' + nome + '</span><b>' + n(val) + (unita || '') + '</b>' + (d == null ? '' : '<em class="' + buono + '">' + (d > 0 ? '+' : '') + n(d) + (unita ? ' punti' : '') + ' sui 28 giorni prima</em>') + '</div>';
  }
  var righeD = function (l) { return '<ul class="ce-d">' + l.map(function (x) { return '<li><time>' + quando(x.t) + '</time><span>' + esc(x.testo) + '</span></li>'; }).join('') + '</ul>'; };
  function mostra() {
    var C = D.comportamento, K = D.completezza, S = D.concorrenti, L = tutte().sort(function (a, b) { return b.punti - a.punti; }), ap = L.filter(function (x) { return x.stato === 'aperta'; }), set7 = Date.now() / 1000 - 7 * 86400;
    var primo = !D.lista.some(function (x) { return x.visto <= set7; }), F = { tutte: mescola(ap), fatte: L.filter(function (x) { return x.stato === 'fatta'; }).sort(function (a, b) { return b.quando - a.quando; }), no: L.filter(function (x) { return x.stato === 'no'; }) };
    CAT.forEach(function (c) { F[c[0]] = ap.filter(function (x) { return x.cat === c[0]; }); });
    var V = F[filtro] || F.tutte, h = '', a = C && C.adesso, p = C && C.prima, conf = p && p.visite > 0;
    h += '<div class="card"><div class="cp-h"><h3>Centro di miglioramento</h3><span class="sp"></span><span class="small muted">' + (C ? 'ultima analisi ' + quando(C.quando) : '') + '</span><button class="ghost" id="ce-auto">' + (D.acceso ? 'Ferma il giro di ogni ora' : 'Accendi il giro di ogni ora') + '</button><button class="btn" id="ce-ora"' + (corsa ? ' disabled' : '') + '>' + (corsa ? 'Analizzo…' : 'Analizza adesso') + '</button></div>' +
      '<p class="ce-p">' + (D.acceso ? 'Ogni ora il sito guarda cosa fanno le persone, cosa manca nelle pagine, cosa hanno i concorrenti e cosa cerca la gente. Qui sotto trovate cosa conviene fare.' : 'Il giro automatico è fermo: i dati qui sotto sono quelli dell\'ultima analisi.') + '</p>' +
      (a ? '<div class="kpis" style="margin-bottom:4px">' + kpi('Visite in 28 giorni', a.visite, conf ? p.visite : null, true) + kpi('Vanno via subito', perc(a.via, a.visite), conf ? perc(p.via, p.visite) : null, false, '%') + kpi('Clic per contattarci', a.contatti, conf ? p.contatti : null, true) + kpi('Richieste arrivate', C.arrivate[0], conf || C.arrivate[1] ? C.arrivate[1] : null, true) + kpi('Accettano i cookie', perc(a.consenso, a.visite), null, true, '%') + '<div class="kpi"><span>Problemi risolti</span><b>' + n(D.risolte + F.fatte.length) + '</b></div></div><p class="small muted" style="margin:0">Dove cliccano e dove si bloccano si vede solo per chi accetta i cookie. Le visite di 0 secondi e i paesi esclusi non sono contati.</p>' : '') + '</div>';
    // idee
    var filtri = [['tutte', 'Tutte']].concat(CAT).concat([['fatte', 'Fatte'], ['no', 'Scartate']]);
    h += '<div class="card" id="ce-idee"><div class="cp-h"><h3>Cosa fare adesso</h3><span class="sp"></span>' + (F.tutte.length ? '<button class="btn" id="ce-5">Copia le prime 5 per Claude</button>' : '') + '</div><div class="seg small cp-seg" id="ce-if">' + filtri.map(function (f) { return '<button data-f="' + f[0] + '" aria-pressed="' + (filtro === f[0]) + '"' + (filtro === f[0] ? ' class="on"' : '') + '>' + f[1] + ' ' + n(F[f[0]].length) + '</button>'; }).join('') + '</div>' +
      (V.length ? V.slice(0, quante).map(function (x) {
        var c = catDi(x.cat), ap1 = aperta === x.k, pochi = (x.cat === 'esperienza' || x.cat === 'contatti') && x.n < 5 && !/^bozze/.test(x.k);
        return '<div class="cp-az cp-id" data-k="' + esc(x.k) + '"><h4><span class="cp-st ' + c[2] + '">' + esc(x.tipo) + '</span> ' + (x.nome ? esc(x.nome) + (x.u && x.u !== '/' && !/pagine/.test(x.nome) ? ' · ' : '') : '') + (x.u && x.u !== '/' && !/pagine/.test(x.nome) ? link(x.u) : !x.nome ? 'Tutto il sito' : '') + (x.paese ? ' <span class="small muted">' + PAESI[x.paese] + '</span>' : '') +
          (x.stato === 'aperta' && x.visto > set7 && !primo ? ' <span class="cp-pr Media" style="margin:0 0 0 6px">Nuova</span>' : '') + (x.giro > 1 && x.stato === 'aperta' ? ' <span class="cp-pr Alta" style="margin:0 0 0 6px">Già provata, non basta</span>' : '') + (pochi ? ' <span class="cp-st o">Pochi dati</span>' : '') + '</h4><p>' + esc(x.perche) + '</p>' +
          (x.stato === 'fatta' ? '<p><b>Fatta il ' + new Date(x.quando * 1000).toLocaleDateString('it-IT') + '.</b> ' + (x.prima ? 'Prima: ' + esc(x.prima) + '. ' : '') + (x.adesso ? 'Adesso: ' + esc(x.adesso) + '.' : 'Il risultato si vede dal prossimo giro.') + '</p>' : '') +
          '<div class="cp-ib"><button class="ghost" data-a="apri" aria-expanded="' + ap1 + '">' + (ap1 ? 'Chiudi' : 'Cosa fare') + '</button>' + (x.paese ? '<button class="ghost" data-a="comp">Apri in Competitor</button>' : x.stato === 'aperta' ? '<button class="ghost" data-a="fatta">Fatto</button><button class="ghost" data-a="no">Non ci interessa</button>' : '<button class="ghost" data-a="aperta">Rimetti nella lista</button>') + (/^bozze/.test(x.k) ? '<button class="ghost" data-a="ordini">Apri Ordini</button>' : '') + '<button class="ghost" data-a="copia">Copia per Claude</button></div>' +
          (ap1 ? '<div class="cp-fare"><b>Cosa fare</b><ul>' + x.fare.map(function (z) { return '<li>' + esc(z) + '</li>'; }).join('') + '</ul>' + (x.prove && x.prove.length ? '<b style="display:block;margin-top:8px">' + (x.cat === 'concorrenti' ? 'Chi ce l\'ha' : 'Dettagli') + '</b><ul>' + x.prove.map(function (z) { return '<li>' + (/^\/\S*$/.test(z) ? link(z) : esc(z)) + '</li>'; }).join('') + '</ul>' : '') + '</div>' : '') + '</div>';
      }).join('') + (V.length > quante ? '<button class="ghost" id="ce-piu" style="margin-top:8px">Mostrane altre (' + n(V.length - quante) + ')</button>' : '') : '<p class="muted small">' + (filtro === 'fatte' ? 'Quando finite un lavoro premete «Fatto»: dopo un mese si vede se è bastato.' : filtro === 'no' ? 'Niente di scartato.' : 'Niente in questo gruppo, per ora.') + '</p>') + '</div>';
    if (C) {
      var barra = function (nome, val, tot, testo) { return '<div class="ce-b"><span>' + nome + '</span><i style="--w:' + Math.min(100, perc(val, tot)) + '%"></i><b>' + testo + '</b></div>'; }, mu = (C.uscite[0] || {}).n || 1;
      h += '<div class="cols2"><div class="card"><h3>Dove lasciano il sito</h3>' + (C.uscite.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>Ultima pagina</th><th>Ultima cosa letta</th><th class="num">Persone</th></tr></thead><tbody>' + C.uscite.slice(0, 10).map(function (x) { return '<tr><td>' + link(x.p) + '</td><td class="small">' + x.s.map(function (y) { return esc(y[0]) + ' (' + n(y[1]) + ')'; }).join('<br>') + '</td><td class="num">' + n(x.n) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted small">Si riempie con le prime visite dopo la pubblicazione.</p>') + '</div>' +
        '<div class="card"><h3>Moduli: chi inizia e chi finisce</h3>' + (C.moduli.length ? C.moduli.slice(0, 8).map(function (m) { return barra(esc(m.nome) + (m.stop && m.inv < m.ini ? '<br><small class="muted">si fermano a: ' + esc(m.stop[0]) + '</small>' : ''), m.inv, m.ini, n(m.inv) + ' su ' + n(m.ini)); }).join('') : '<p class="muted small">Nessun modulo iniziato negli ultimi 28 giorni.</p>') +
        (C.richiamo.visti ? '<p class="small muted" style="margin:10px 0 0">Riquadro per farsi richiamare: visto da ' + n(C.richiamo.visti) + ' persone, usato da ' + n(C.richiamo.usati) + '.</p>' : '') +
        '<h3 class="mt">Da dove ci contattano</h3>' + C.disp.map(function (x) { return barra({ Mobile: 'Telefono', Desktop: 'Computer', Tablet: 'Tablet' }[x.d] || esc(x.d), x.c, x.n, n(x.c) + ' su ' + n(x.n)); }).join('') + (C.velocita ? '<p class="small muted" style="margin:10px 0 0">Per una persona su quattro la pagina compare dopo ' + N1.format(C.velocita.l / 1000) + ' secondi' + (C.velocita.lente ? '. Pagine lente: ' + n(C.velocita.lente) : '') + '. Bene sotto 2,5.</p>' : '') + '</div></div>';
      var vt = C.voce.si + C.voce.no, mm = C.voce.motivi.reduce(function (x, y) { return Math.max(x, y.n); }, 1);
      h += '<div class="card"><h3>«Hai trovato quello che cercavi?»</h3>' + (vt ? '<p class="ce-p"><b>' + n(perc(C.voce.si, vt)) + '%</b> ha risposto sì, su ' + n(vt) + ' risposte in 28 giorni.</p>' + C.voce.motivi.map(function (m) { return barra('Manca: ' + esc(m.m), m.n, mm, n(m.n)); }).join('') + (C.voce.testi.length ? '<ul class="ce-t">' + C.voce.testi.slice(0, 12).map(function (x) { return '<li>«' + esc(x.t) + '» <span class="small muted">' + link(x.p) + '</span></li>'; }).join('') + '</ul>' : '') : '<p class="muted small">La domanda è in fondo alle pagine di porte e pannelli. Le risposte arrivano qui.</p>') + '</div>';
    }
    if (S) {
      var si = S.siti.filter(function (x) { return x.quando && !(x.errore && !x.cose.length); }), noi = S.noi || {};
      h += '<div class="card"><h3>Noi e i concorrenti</h3><p class="ce-p">Leggiamo un sito all\'ora, solo pagine pubbliche e solo se il sito lo permette. Ogni sito si rilegge dopo 7 giorni. Un segno vuoto vuol dire che non l\'abbiamo visto nella pagina iniziale e in una pagina di prodotto, non che manca di sicuro.</p>' +
        (si.length ? '<div class="table-wrap"><table class="tbl ce-m"><thead><tr><th>Cosa offre</th><th>Noi</th>' + si.map(function (x) { return '<th>' + esc(x.d) + '</th>'; }).join('') + '</tr></thead><tbody>' + S.cose.map(function (c) { var q = noi[c[0]] ? noi[c[0]][0] : 0; return '<tr><td>' + esc(c[1]) + '</td><td>' + (q ? '<span class="si">Sì</span> <span class="small muted">' + n(q) + (q === 1 ? ' pagina' : ' pagine') + '</span>' : '<span class="no">No</span>') + '</td>' + si.map(function (x) { return '<td>' + (x.cose.indexOf(c[0]) >= 0 ? '<span class="si">Sì</span>' : '<span class="no">–</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted small">Il primo sito si legge al prossimo giro.</p>') +
        '<details style="margin-top:12px"><summary class="small">Siti seguiti (' + n(S.siti.length) + ')</summary><div class="table-wrap"><table class="tbl"><thead><tr><th>Sito</th><th>Paese</th><th>Ultima lettura</th><th></th></tr></thead><tbody>' + S.siti.map(function (x) { return '<tr><td><a target="_blank" rel="noopener noreferrer" href="https://' + esc(x.d) + '/">' + esc(x.d) + '</a></td><td>' + (PAESI[x.l] || '') + '</td><td>' + (x.quando ? quando(x.quando) + (x.errore ? ' <span class="small" style="color:var(--bad)">' + esc(/^\d+$/.test(x.errore) ? 'non ci fa entrare' : x.errore) + '</span>' : '') : 'in attesa') + '</td><td><button class="ghost" data-togli="' + esc(x.d) + '">Togli</button></td></tr>'; }).join('') + '</tbody></table></div></details>' +
        '<form class="ce-f" id="ce-sito"><input name="d" aria-label="Sito del concorrente" placeholder="esempio.it" required><select name="p" aria-label="Paese">' + Object.keys(PAESI).map(function (k) { return '<option value="' + k + '">' + PAESI[k] + '</option>'; }).join('') + '</select><button class="btn">Aggiungi concorrente</button></form></div>';
    }
    if (K) h += '<div class="card"><h3>Quanto sono complete le nostre pagine</h3><div class="table-wrap"><table class="tbl"><thead><tr><th>Lingua</th><th class="num">Pagine</th><th class="num">Porte con prezzo</th><th class="num">Con almeno 2 foto</th><th class="num">Con domande</th><th class="num">Con «Ti chiamiamo noi»</th></tr></thead><tbody>' + Object.keys(PAESI).filter(function (l) { return K[l]; }).map(function (l) { var x = K[l]; return '<tr><td>' + PAESI[l] + '</td><td class="num">' + n(x.pagine) + '</td><td class="num">' + n(x.prezzo) + ' su ' + n(x.porte) + '</td>' + [x.foto, x.domande, x.richiamo].map(function (y) { return '<td class="num">' + perc(y, x.pagine) + '%</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div>';
    h += '<div class="card"><h3>Cosa ha fatto da solo</h3>' + (D.diario.length ? righeD(D.diario.slice(0, 6)) + (D.diario.length > 6 ? '<details><summary class="small" style="margin-top:8px">Le ultime ' + n(D.diario.length) + ' analisi</summary>' + righeD(D.diario.slice(6)) + '</details>' : '') : '<p class="muted small">Ancora niente.</p>') + '</div>';
    $('#ce').innerHTML = h;
    $('#ce-ora').onclick = function () { corsa = true; this.disabled = true; this.textContent = 'Analizzo…'; msg(''); chiama('centro_ora', {}).then(function () { corsa = false; if (D) mostra(); }); };
    $('#ce-auto').onclick = function () { this.disabled = true; chiama('centro_auto', { acceso: !D.acceso }); };
    var c5 = $('#ce-5'); if (c5) c5.onclick = function () { copia(F.tutte.slice(0, 5), c5); };
    var pi = $('#ce-piu'); if (pi) pi.onclick = function () { quante += 12; mostra(); };
    $$('#ce-if button').forEach(function (b) { b.onclick = function () { filtro = b.dataset.f; quante = 8; aperta = ''; mostra(); var z = $('#ce-if .on'); if (z) z.focus({ preventScroll: true }); }; });
    var fs = $('#ce-sito'); if (fs) fs.onsubmit = function (e) { e.preventDefault(); var b = fs.querySelector('button'); b.disabled = true; b.textContent = 'Leggo il sito…'; msg(''); chiama('centro_sito', { dominio: fs.d.value, paese: fs.p.value }); };
  }
  sec.addEventListener('click', function (e) {
    var tg = e.target.closest('[data-togli]'); if (tg) { tg.disabled = true; chiama('centro_sito', { dominio: tg.dataset.togli, togli: true }); return; }
    var b = e.target.closest('[data-a]'), r = e.target.closest('[data-k]'); if (!b || !r || !D) return; var k = r.dataset.k, a = b.dataset.a, x = tutte().filter(function (y) { return y.k === k; })[0]; if (!x) return;
    var scheda = function (t) { var z = $('.tabs [data-tab="' + t + '"]'); if (z) z.click(); };
    if (a === 'apri') { aperta = aperta === k ? '' : k; mostra(); var q = $$('#ce-idee [data-k]').filter(function (y) { return y.dataset.k === k; })[0]; if (q) q.querySelector('[data-a=apri]').focus({ preventScroll: true }); return; }
    if (a === 'copia') { copia([x], b); return; }
    if (a === 'ordini') { scheda('ordini'); return; }
    if (a === 'comp') { scheda('competitor'); var p = $('#cp-paesi [data-p="' + x.paese + '"]'), c = $('#cp-bar [data-c="' + x.prodotto + '"]'); if (p) p.click(); scrollTo(0, 0);
      // la scheda carica i dati la prima volta: il prodotto si può scegliere solo dopo
      var giri = 0, prova = function () { if (!c || c.classList.contains('on') || giri++ > 20) return; c.click(); setTimeout(prova, 400); }; prova(); return; }
    b.disabled = true; msg(''); chiama('centro_stato', { chiave: k, stato: a });
  });
  document.addEventListener('pd-tab', function (e) { if (e.detail === 'centro' && !D) chiama('centro'); });
  // aperta da un'ora: si rilegge da sola
  setInterval(function () { if (D && sec.classList.contains('on') && !document.hidden && !corsa && !aperta) chiama('centro'); }, 15 * 60000);
  if (sec.classList.contains('on')) chiama('centro');
})();
