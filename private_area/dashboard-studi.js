/* PAN.DOOR.A — dashboard · scheda Studi (25/12/2026)
   L'archivio delle analisi: ognuna resta con la sua data, le cose da fare, le tabelle, il rapporto e le ricerche una per una.
   Qui c'è solo il disegno: i dati stanno nel database e arrivano dalla funzione Supabase "pd" (azioni studi, studi_uno, studi_cerca, studi_csv, studi_file, studi_segna, studi_carica).
   Usa le classi cp-* definite in dashboard-competitor.js. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NF = new Intl.NumberFormat('it-IT', { useGrouping: 'always' }), n = function (x) { return NF.format(+x || 0); };
  var dg = function (g, corto) { var p = String(g || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + (corto ? '' : '/' + p[0]) : '—'; };
  var sec = $('#tab-studi'); if (!sec) return;
  var TIPI = { ricerche: ['Ricerche provate', 'c'], google: ['Google letto', 'a'], rapporto: ['Rapporto', 'o'] };
  var GIUD = { Centrata: ['a', 'abbiamo una pagina fatta apposta'], Buona: ['c', 'una pagina ne parla bene'], Debole: ['b', 'una pagina ne parla poco'], Scoperta: ['r', 'nessuna pagina ne parla davvero'] };
  var D = null, F = { q: '', lingua: '', prodotto: '', argomento: '', giudizio: '', dove: '' }, U = {}, aperto = '', trovate = null, giro = 0;

  function api(q, corpo) {
    var opt = { cache: 'no-store', headers: PDADM.headers() };
    if (corpo) { opt.method = 'POST'; opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(corpo); }
    return fetch(PDADM.url('a=' + q), opt).then(function (r) { if (r.status === 401) { PDADM.esci(); throw new Error('accesso'); } return r.json(); }).then(function (j) { if (!j.ok) throw new Error(j.errore || 'Qualcosa non ha funzionato. Riprovate.'); return j; });
  }
  var css = document.createElement('style');
  css.textContent =
    '#st>.card{margin-bottom:14px}.st-t{display:flex;gap:10px 14px;flex-wrap:wrap;align-items:center}.st-t h3{margin:0}.st-t .sp{flex:1}.st-tx{font-size:14.5px;line-height:1.6;color:var(--ink-2);margin:8px 0 0;max-width:90ch}.st-tx b{color:var(--ink)}' +
    '.st-k{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))!important;margin-top:16px}.st-k span{display:block}' +
    '.st-f{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-top:14px}.st-f label{display:grid;gap:5px;font-size:12px;color:var(--ink-2)}.st-f .q{flex:1 1 240px}.st-f input,.st-f select,.st-n textarea{background:var(--page);border:1px solid var(--line-2);border-radius:11px;padding:9px 11px;color:var(--ink);font:inherit;font-size:14px;color-scheme:dark;width:100%;max-width:100%}.st-f select{max-width:230px}.st-f input:focus,.st-f select:focus,.st-n textarea:focus{outline:2px solid var(--s1);outline-offset:0}' +
    '.st-c{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}.st-c button{background:rgba(255,255,255,.03);border:1px solid var(--line-2);color:var(--ink-2);border-radius:20px;padding:8px 13px;cursor:pointer;font-size:13px}.st-c button[aria-pressed=true]{background:#eef1f6;color:#0d1524;border-color:#eef1f6;font-weight:650}' +
    '#st .table-wrap{max-height:none;margin-top:12px}#st .st-ric{max-height:560px;overflow:auto}.st-tb{min-width:640px}.st-tb td{white-space:normal;max-width:420px;vertical-align:top;overflow:visible}.st-tb tbody tr{cursor:default}.st-tb td.no,.st-tb th.no{white-space:nowrap}.st-tb .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.st-tb td small{display:block;color:var(--muted);font-size:12px;margin-top:2px}.st-tb td a{color:var(--ink);word-break:break-word}.cp-st.r{background:rgba(255,107,107,.14);color:#ff9b9b}' +
    '.st-s{border-top:1px solid var(--line-2)}.st-s:first-of-type{border-top:0}.st-h{display:grid;grid-template-columns:92px 1fr auto;gap:4px 14px;width:100%;text-align:left;background:none;border:0;padding:15px 2px;cursor:pointer;color:var(--ink);font:inherit}.st-h:hover b{text-decoration:underline}.st-h:focus-visible{outline:2px solid var(--s1);outline-offset:2px;border-radius:8px}.st-h time{color:var(--ink-2);font-size:13.5px;font-variant-numeric:tabular-nums;padding-top:2px}.st-h b{font-size:15.5px;line-height:1.4}.st-h em{font-style:normal;display:block;color:var(--ink-2);font-size:13.5px;line-height:1.55;margin-top:4px;max-width:88ch}.st-h .cp-st{align-self:start}' +
    '.st-d{padding:2px 2px 22px 108px}.st-d h4{margin:22px 0 6px;font-size:14.5px}.st-d h4:first-child{margin-top:4px}.st-a{display:grid;grid-template-columns:22px 1fr;gap:10px;border-top:1px solid var(--line);padding:11px 0;cursor:pointer}.st-a:first-of-type{border-top:0}.st-a input{width:18px;height:18px;margin:1px 0 0;accent-color:#22c493}.st-a b{font-size:14.5px}.st-a p{margin:4px 0 0;font-size:13.5px;line-height:1.55;color:var(--ink-2);max-width:92ch}.st-a.si b{color:var(--ink-2);text-decoration:line-through}.st-a.si p{display:none}.st-a small{color:var(--good)}' +
    '.st-d details{border-top:1px solid var(--line);padding:10px 0}.st-d summary{cursor:pointer;font-size:14px;font-weight:600}.st-md{font-size:14px;line-height:1.6;color:var(--ink-2);max-width:96ch}.st-md h5{font-size:14.5px;color:var(--ink);margin:18px 0 6px}.st-md ul,.st-md ol{padding-left:20px;margin:6px 0}.st-md li{margin:4px 0}.st-md b{color:var(--ink)}.st-md code{font-size:12.5px;word-break:break-all}.st-md p{margin:8px 0}' +
    '.st-n{display:grid;gap:8px;max-width:760px}.st-n textarea{min-height:76px;resize:vertical;line-height:1.5}.st-b{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;align-items:center}.st-b a.ghost{display:inline-block}' +
    '@media(max-width:700px){.st-h{grid-template-columns:1fr auto}.st-h time{grid-column:1}.st-h>span:nth-child(2){grid-column:1/-1;grid-row:2}.st-d{padding-left:2px}.st-f select{max-width:none}.st-f label{flex:1 1 45%}}';
  document.head.appendChild(css);

  sec.innerHTML = '<p id="st-msg" class="small" role="status" style="margin:0 0 12px" hidden></p><div id="st" hidden>' +
    '<div class="card" id="st-su"></div><div class="card" id="st-ce"></div><div class="card" id="st-ar"></div><div class="card" id="st-co"></div></div><input type="file" id="st-file" accept=".json,application/json" hidden>';
  var msg = function (t, male) { var p = $('#st-msg'); p.hidden = !t; p.textContent = t || ''; p.style.color = male ? 'var(--bad)' : 'var(--good)'; };
  var guasto = function (e) { if (e.message !== 'accesso') { msg(e.message === 'Failed to fetch' ? 'Server non raggiungibile. Riprovate tra poco.' : e.message, true); scrollTo(0, 0); } };
  function copia(testo, b) {
    var fatto = function () { var v = b.textContent; b.textContent = 'Copiato'; setTimeout(function () { b.textContent = v; }, 1600); };
    var aMano = function () { var a = document.createElement('textarea'); a.value = testo; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); fatto(); } catch (e) { msg('Non riesco a copiare da questo browser.', true); } a.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(testo).then(fatto, aMano); else aMano();
  }
  var pill = function (p) { return '<span class="cp-pos ' + (p > 0 ? p <= 3 ? 'a' : p <= 10 ? 'b' : 'c' : '') + '">' + (p > 0 ? p + 'º' : 'fuori') + '</span>'; };
  var chip = function (g) { return GIUD[g] ? '<span class="cp-st ' + GIUD[g][0] + '" title="' + esc(GIUD[g][1]) + '">' + esc(g) + '</span>' : '<span class="muted">—</span>'; };

  /* ---------- in cima ---------- */
  function su() {
    var par = D.studi.reduce(function (a, x) { return a + x.n; }, 0), ap = D.studi.reduce(function (a, x) { return a + x.azioni - x.fatte; }, 0), le = D.confronto.reduce(function (a, x) { return a + x.lette; }, 0);
    $('#st-su').innerHTML = '<div class="st-t"><h3>Studi e ricerche</h3><span class="sp"></span><button class="ghost" id="st-agg">Aggiungi uno studio</button></div>' +
      '<p class="st-tx">Ogni analisi resta qui con la sua data. Cercate una parola per vedere che cosa ne sappiamo, oppure aprite uno studio per le cose da fare e il rapporto.</p>' +
      '<div class="mini-kpi st-k"><div><b>' + n(D.studi.length) + '</b><span>studi salvati</span></div><div><b>' + n(par) + '</b><span>ricerche salvate</span></div><div><b>' + n(le) + '</b><span>posizioni lette su Google</span></div><div><b>' + n(ap) + '</b><span>cose ancora da fare</span></div></div>';
    $('#st-agg').onclick = function () { $('#st-file').value = ''; $('#st-file').click(); };
  }
  $('#st-file').onchange = function () {
    var f = this.files[0]; if (!f) return; msg('Salvo lo studio…');
    f.text().then(function (x) { var s; try { s = JSON.parse(x); } catch (e) { throw new Error('Questo file non è uno studio: scegliete un file .json preparato per la scheda Studi.'); } return api('studi_carica', { studio: s }); })
      .then(function (r) { delete U[r.id]; aperto = r.id; return carica().then(function () { msg('Studio salvato' + (r.n ? ' con ' + n(r.n) + ' ricerche.' : '.')); }); }).catch(guasto);
  };

  /* ---------- cerca una parola ---------- */
  var RAPIDE = [['Pagina giusta, ma fuori dalla prima pagina', { giudizio: 'Centrata', dove: 'fuori' }], ['Nessuna pagina ne parla', { giudizio: 'Scoperta', dove: '' }], ['Siamo in prima pagina', { giudizio: '', dove: 'prima' }]];
  var query = function () { return Object.keys(F).filter(function (k) { return F[k]; }).map(function (k) { return '&' + k + '=' + encodeURIComponent(F[k]); }).join(''); };
  function campi() {
    var sel = function (k, nome, voci, tutto) { return '<label>' + nome + '<select data-k="' + k + '"><option value="">' + tutto + '</option>' + voci.map(function (v) { var a = Array.isArray(v) ? v : [v, v]; return '<option value="' + esc(a[0]) + '"' + (F[k] === a[0] ? ' selected' : '') + '>' + esc(a[1]) + '</option>'; }).join('') + '</select></label>'; };
    $('#st-ce').innerHTML = '<h3>Cerca una parola in tutti gli studi</h3><div class="st-f"><label class="q">Parola<input type="search" id="st-q" placeholder="per esempio: filo muro, galandage, tamburato" value="' + esc(F.q) + '"></label>' +
      sel('lingua', 'Lingua', D.lingue, 'Tutte') + sel('prodotto', 'Prodotto', D.prodotti, 'Tutti') + sel('argomento', 'Argomento', D.argomenti, 'Tutti') + sel('giudizio', 'La nostra pagina', D.giudizi.map(function (g) { return [g, g + (GIUD[g] ? ': ' + GIUD[g][1] : '')]; }), 'Tutte') + sel('dove', 'Su Google', [['prima', 'In prima pagina'], ['fuori', 'Fuori dalla prima'], ['letta', 'Posizione letta']], 'Tutte') + '</div>' +
      '<div class="st-c">' + RAPIDE.map(function (r, i) { return '<button data-i="' + i + '" aria-pressed="false">' + r[0] + '</button>'; }).join('') + '</div><div id="st-ri" aria-live="polite"></div>';
    var att; $('#st-q').oninput = function () { F.q = this.value; clearTimeout(att); att = setTimeout(cerca, 300); };
    $$('#st-ce select').forEach(function (s) { s.onchange = function () { F[s.dataset.k] = s.value; cerca(); }; });
    $$('#st-ce .st-c button').forEach(function (b) { b.onclick = function () { var r = RAPIDE[b.dataset.i][1], era = b.getAttribute('aria-pressed') === 'true'; F.giudizio = era ? '' : r.giudizio; F.dove = era ? '' : r.dove; $$('#st-ce select').forEach(function (s) { s.value = F[s.dataset.k]; }); cerca(); }; });
  }
  function cerca() {
    var mio = ++giro; $$('#st-ce .st-c button').forEach(function (b) { var r = RAPIDE[b.dataset.i][1]; b.setAttribute('aria-pressed', String(F.giudizio === r.giudizio && F.dove === r.dove)); });
    return api('studi_cerca' + query()).then(function (r) { if (mio === giro) { trovate = r; risultati(); } }).catch(function (e) { if (mio === giro) guasto(e); });
  }
  function risultati() {
    var L = trovate.lista, box = $('#st-ri');
    if (!L.length) { box.innerHTML = '<p class="st-tx">Nessuna ricerca salvata con questi filtri. Provate con una parola sola, o togliete un filtro.</p>'; return; }
    box.innerHTML = '<div class="st-t" style="margin-top:16px"><span class="small muted">' + (trovate.tot > L.length ? 'Le prime ' + n(L.length) + ' di ' + n(trovate.tot) + ' ricerche, dalle più cercate' : n(trovate.tot) + (trovate.tot === 1 ? ' ricerca' : ' ricerche') + ', dalle più cercate') + '</span><span class="sp"></span><button class="ghost" id="st-cc">Copia per Claude</button><a class="ghost" href="' + PDADM.link('a=studi_csv' + query()) + '">Scarica tutte (CSV)</a></div>' +
      '<div class="table-wrap st-ric"><table class="tbl st-tb"><thead><tr><th>Ricerca</th><th class="num">Al mese</th><th>La nostra pagina</th><th>Su Google</th><th>Chi c’è davanti</th></tr></thead><tbody>' + L.map(function (x) {
        var u = x.g[0], p = x.g.slice(1);
        return '<tr><td><b>' + esc(x.q) + '</b><small>' + esc([x.l, x.p, x.ar].filter(Boolean).join(' · ')) + '</small></td><td class="num">' + (x.v ? esc(x.v) : '<span class="muted">—</span>') + '</td><td>' + chip(x.gi) + (x.pe != null ? ' <span class="muted small">' + x.pe + '%</span>' : '') + (x.pa ? '<small><a href="' + esc(x.pa) + '" target="_blank" rel="noopener">' + esc(x.pa) + '</a></small>' : '') + '</td><td class="no">' +
          (u ? pill(u.p) + '<small>il ' + dg(u.d) + '</small>' + p.map(function (y) { return '<small>' + (y.p ? y.p + 'º' : 'fuori') + ' il ' + dg(y.d) + '</small>'; }).join('') : '<span class="muted">non letta</span>') + '</td><td>' + (u && u.c ? esc(u.c) : '<span class="muted">—</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="small muted" style="margin:10px 0 0">La percentuale dice quante delle parole cercate ci sono nella nostra pagina. Non è un voto di Google.</p>';
    $('#st-cc').onclick = function () {
      copia('Ricerche salvate nella scheda Studi (' + n(L.length) + ' di ' + n(trovate.tot) + ')\n' + L.map(function (x) { var u = x.g[0]; return '- ' + x.q + ' | ' + x.l + ', ' + x.p + ' | al mese: ' + (x.v || 'non noto') + ' | pagina: ' + (x.pa || 'nessuna') + (x.pe != null ? ' (' + x.gi + ', ' + x.pe + '%)' : '') + ' | Google: ' + (u ? (u.p ? u.p + 'º' : 'fuori') + ' il ' + dg(u.d) + ', davanti ' + u.c : 'non letta'); }).join('\n'), this);
    };
  }

  /* ---------- come cambia nel tempo ---------- */
  function confronto() {
    var M = {}, ord = D.confronto.slice().sort(function (a, b) { return b.giorno.localeCompare(a.giorno); });
    ord.forEach(function (x) { var k = x.l + '|' + x.p, m = M[k] = M[k] || { l: x.l, p: x.p, g: [], c: [] }; if (x.lette) m.g.push(x); if (x.pe != null) m.c.push(x); });
    var L = Object.keys(M).map(function (k) { return M[k]; }).sort(function (a, b) { return D.lingue.indexOf(a.l) - D.lingue.indexOf(b.l) || b.p.localeCompare(a.p); });
    var storia = function (V, forte, resto) { return V.length ? V.map(function (x, i) { return i ? '<small>' + forte(x) + ' il ' + dg(x.giorno) + ', ' + resto(x) + '</small>' : '<b>' + forte(x) + '</b> <span class="muted small">il ' + dg(x.giorno) + ', ' + resto(x) + '</span>'; }).join('') : '<span class="muted">—</span>'; };
    $('#st-co').innerHTML = '<h3>Come cambia nel tempo</h3><p class="st-tx">Ogni studio nuovo aggiunge il suo giorno accanto a quelli di prima. Le ricerche lette non sono sempre le stesse: per una parola precisa usate la ricerca qui sopra.</p>' +
      '<div class="table-wrap"><table class="tbl st-tb"><thead><tr><th>Lingua e prodotto</th><th>In prima pagina su Google</th><th>Ricerche con una nostra pagina buona</th></tr></thead><tbody>' +
      L.map(function (m) { return '<tr><td><b>' + esc(m.l) + '</b>, ' + esc(m.p.toLowerCase()) + '</td><td>' + storia(m.g, function (x) { return Math.round(100 * x.p10 / x.lette) + '%'; }, function (x) { return n(x.p10) + ' su ' + n(x.lette); }) + '</td><td>' + storia(m.c, function (x) { return x.buone + '%'; }, function (x) { return n(x.n) + ' ricerche'; }) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }

  /* ---------- gli studi ---------- */
  function archivio() {
    $('#st-ar').innerHTML = '<h3>Tutti gli studi</h3>' + D.studi.map(function (x) {
      var T = TIPI[x.tipo] || TIPI.rapporto, extra = [x.n ? n(x.n) + ' ricerche' : '', x.azioni ? (x.fatte ? x.fatte + ' di ' + x.azioni + ' cose fatte' : x.azioni + ' cose da fare') : '', x.note ? 'con le vostre note' : ''].filter(Boolean).join(' · ');
      return '<div class="st-s" data-id="' + esc(x.id) + '"><button class="st-h" aria-expanded="' + (aperto === x.id) + '"><time>' + dg(x.giorno) + '</time><span><b>' + esc(x.titolo) + '</b><em>' + esc(x.riassunto) + (extra ? '<br><span class="muted">' + esc(extra) + '</span>' : '') + '</em></span><span class="cp-st ' + T[1] + '">' + T[0] + '</span></button><div class="st-d"' + (aperto === x.id ? '' : ' hidden') + '></div></div>';
    }).join('') + (D.tolti.length ? '<details class="small" style="margin-top:14px"><summary class="muted">Studi tolti dall’archivio (' + D.tolti.length + ')</summary>' + D.tolti.map(function (x) { return '<p style="margin:8px 0">' + dg(x.giorno) + ' · ' + esc(x.titolo) + ' <button class="ghost" data-ri="' + esc(x.id) + '">Rimetti</button></p>'; }).join('') + '</details>' : '');
    $$('#st-ar .st-h').forEach(function (b) { b.onclick = function () { var id = b.parentNode.dataset.id; aperto = aperto === id ? '' : id; archivio(); var y = $('#st-ar .st-s[data-id="' + id + '"] .st-h'); if (y) y.focus({ preventScroll: true }); }; });
    $$('#st-ar [data-ri]').forEach(function (b) { b.onclick = function () { b.disabled = true; api('studi_segna', { id: b.dataset.ri, tolto: false }).then(carica).then(function () { msg('Studio rimesso nell’archivio.'); }).catch(guasto); }; });
    if (aperto) dettaglio(aperto);
  }
  function dettaglio(id) {
    var box = $('#st-ar .st-s[data-id="' + id + '"] .st-d'); if (!box) return;
    if (!U[id]) { box.innerHTML = '<p class="small muted">Apro lo studio…</p>'; api('studi_uno&id=' + encodeURIComponent(id)).then(function (r) { U[id] = r.uno; if (aperto === id) dettaglio(id); }).catch(guasto); return; }
    var x = U[id], h = '';
    if (x.numeri.length) h += '<div class="mini-kpi st-k" style="margin-top:4px">' + x.numeri.map(function (y) { return '<div><b>' + esc(y[0]) + '</b><span>' + esc(y[1]) + '</span></div>'; }).join('') + '</div>';
    if (x.azioni.length) h += '<h4>Cosa fare, in ordine</h4>' + x.azioni.map(function (y) { var f = x.stato[y.n]; return '<label class="st-a' + (f ? ' si' : '') + '"><input type="checkbox" data-n="' + y.n + '"' + (f ? ' checked' : '') + '><span><b>' + y.n + '. ' + esc(y.titolo) + '</b>' + (y.dove ? ' <span class="muted small">' + esc(y.dove) + '</span>' : '') + (f ? ' <small>fatto il ' + dg(f) + '</small>' : '') + '<p>' + esc(y.perche) + '</p>' + (y.fare ? '<p><b style="font-size:13.5px">Da fare:</b> ' + esc(y.fare) + '</p>' : '') + '</span></label>'; }).join('');
    if (x.tabelle.length || x.testo) h += '<h4>Dati e rapporto</h4>';
    h += x.tabelle.map(function (y) { return '<details><summary>' + esc(y.titolo) + '</summary>' + (y.nota ? '<p class="st-tx" style="font-size:13.5px">' + esc(y.nota) + '</p>' : '') + tabella(y.colonne, y.righe) + '</details>'; }).join('');
    if (x.testo) h += '<details' + (x.tipo === 'rapporto' ? ' open' : '') + '><summary>Rapporto completo</summary><div class="st-md">' + md(x.testo) + '</div></details>';
    h += '<h4><label for="st-no">Le vostre note</label></h4><div class="st-n"><textarea id="st-no" placeholder="Che cosa avete deciso, che cosa è cambiato…">' + esc(x.note) + '</textarea><div><button class="btn" id="st-sn">Salva le note</button></div></div>' +
      '<div class="st-b"><button class="ghost" id="st-cp">Copia per Claude</button>' + (x.n ? '<a class="ghost" href="' + PDADM.link('a=studi_csv&id=' + encodeURIComponent(id)) + '">Scarica le ricerche (CSV)</a>' : '') + '<a class="ghost" href="' + PDADM.link('a=studi_file&id=' + encodeURIComponent(id)) + '">Scarica lo studio</a><button class="ghost" id="st-to">Togli dall’archivio</button></div>';
    box.innerHTML = h;
    $$('input[data-n]', box).forEach(function (c) { c.onchange = function () { var k = c.dataset.n, si = c.checked; c.disabled = true; api('studi_segna', { id: id, n: +k, fatto: si }).then(function () { var y = D.studi.filter(function (z) { return z.id === id; })[0], g = new Date(); if (si) { x.stato[k] = g.getFullYear() + '-' + ('0' + (g.getMonth() + 1)).slice(-2) + '-' + ('0' + g.getDate()).slice(-2); y.fatte++; } else { delete x.stato[k]; y.fatte--; } su(); archivio(); var z = $('#st-ar input[data-n="' + k + '"]'); if (z) z.focus({ preventScroll: true }); }).catch(function (e) { c.checked = !si; c.disabled = false; guasto(e); }); }; });
    $('#st-sn', box).onclick = function () { var b = this, v = $('#st-no', box).value; b.disabled = true; api('studi_segna', { id: id, note: v }).then(function () { x.note = v; b.disabled = false; b.textContent = 'Note salvate'; setTimeout(function () { b.textContent = 'Salva le note'; }, 1600); }).catch(function (e) { b.disabled = false; guasto(e); }); };
    $('#st-no', box).oninput = function () { x.note = this.value; };
    $('#st-to', box).onclick = function () { if (!confirm('Togliere questo studio dall’archivio? Si può rimettere quando volete.')) return; aperto = ''; api('studi_segna', { id: id, tolto: true }).then(carica).then(function () { msg('Studio tolto. Lo ritrovate in fondo all’elenco.'); }).catch(guasto); };
    $('#st-cp', box).onclick = function () { copia(perClaude(x), this); };
  }
  function perClaude(x) {
    var r = ['STUDIO DEL ' + dg(x.giorno) + ': ' + x.titolo, x.riassunto];
    if (x.numeri.length) r.push(x.numeri.map(function (y) { return '- ' + y[0] + ' ' + y[1]; }).join('\n'));
    if (x.azioni.length) r.push('COSE DA FARE\n' + x.azioni.map(function (y) { return y.n + '. [' + (x.stato[y.n] ? 'FATTO il ' + dg(x.stato[y.n]) : 'DA FARE') + '] ' + y.titolo + (y.dove ? ' (' + y.dove + ')' : '') + '\n   Perché: ' + y.perche + (y.fare ? '\n   Da fare: ' + y.fare : ''); }).join('\n'));
    x.tabelle.forEach(function (y) { r.push(y.titolo + (y.nota ? '\n' + y.nota : '') + '\n| ' + y.colonne.join(' | ') + ' |\n|' + y.colonne.map(function () { return '---'; }).join('|') + '|\n' + y.righe.map(function (z) { return '| ' + z.join(' | ') + ' |'; }).join('\n')); });
    if (x.testo) r.push('RAPPORTO\n' + x.testo); if (x.note) r.push('NOTE NOSTRE\n' + x.note);
    if (x.n) r.push('Le ' + n(x.n) + ' ricerche una per una sono nel file che si scarica dalla scheda Studi dell’area privata.');
    return r.join('\n\n');
  }
  function tabella(col, righe) {
    var num = col.map(function (c, i) { return righe.some(function (r) { return /\d/.test(String(r[i])); }) && righe.every(function (r) { return /^[\s\d.,%—+-]*$/.test(String(r[i] == null ? '' : r[i])); }); });
    return '<div class="table-wrap"><table class="tbl st-tb"><thead><tr>' + col.map(function (c, i) { return '<th' + (num[i] ? ' class="num"' : '') + '>' + riga(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + righe.map(function (r) { return '<tr>' + col.map(function (c, i) { return '<td' + (num[i] ? ' class="num"' : '') + '>' + riga(r[i]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  /* markdown semplice: titoli, elenchi, tabelle, grassetto, codice. Il testo è sempre ripulito prima */
  var riga = function (s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); };
  function md(testo) {
    var L = String(testo).split('\n'), o = [], el = null, par = [], i, m;
    var chiudi = function () { if (par.length) { o.push('<p>' + riga(par.join(' ')) + '</p>'); par = []; } if (el) { o.push('<' + el.t + (el.da > 1 ? ' start="' + el.da + '"' : '') + '>' + el.v.map(function (v) { return '<li>' + riga(v) + '</li>'; }).join('') + '</' + el.t + '>'); el = null; } };
    for (i = 0; i < L.length; i++) {
      var r = L[i], celle = function (x) { return x.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }); };
      if (!r.trim() || /^-{3,}$/.test(r.trim())) chiudi();
      else if ((m = /^#{1,6}\s+(.*)/.exec(r))) { chiudi(); o.push('<h5>' + riga(m[1]) + '</h5>'); }
      else if (/^\s*\|/.test(r) && /^\s*\|[\s:|-]+\|?\s*$/.test(L[i + 1] || '')) { chiudi(); var c = celle(r), R = []; i += 2; while (i < L.length && /^\s*\|/.test(L[i])) R.push(celle(L[i++])); i--; o.push(tabella(c, R)); }
      else if ((m = /^\s*(?:([-*])|(\d+)\.)\s+(.*)/.exec(r))) { var t = m[1] ? 'ul' : 'ol'; if (par.length || (el && el.t !== t && !/^\s/.test(r))) chiudi(); if (!el) el = { t: t, v: [], da: +m[2] || 1 }; if (el.t !== t) el.v[el.v.length - 1] += ' · ' + m[3]; else el.v.push(m[3]); }
      else if (el) el.v[el.v.length - 1] += ' ' + r.trim();
      else par.push(r.trim());
    }
    chiudi(); return o.join('');
  }

  function carica() {
    if (!D) msg('Apro l’archivio…');
    return api('studi').then(function (r) { if (!r.studi) throw new Error('vecchia'); D = r; msg(''); $('#st').hidden = false; su(); campi(); archivio(); confronto(); return cerca(); })
      .catch(function (e) { guasto(e.message === 'vecchia' || !D && !/raggiungibile|fetch|accesso/.test(e.message) && /azione|sconosciut|problema/i.test(e.message) ? new Error('Prima va aggiornata la funzione "pd" su Supabase.') : e); });
  }
  var letto = 0;
  function apri(t) { if (t === 'studi' && (!D || Date.now() - letto > 900000)) { letto = Date.now(); carica(); } }
  document.addEventListener('pd-tab', function (e) { apri(e.detail); });
  var att = $('.tabs button.on'); if (att) apri(att.dataset.tab);
})();
