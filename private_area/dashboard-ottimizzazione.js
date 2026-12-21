/* PAN.DOOR.A — dashboard · scheda Ottimizzazione (12/12/2026)
   Incrocia Google (28 giorni, 90 giorni contro i 90 prima, 12 mesi), Bing, l'indicizzazione e le visite vere del sito
   (da quali pagine arrivano i contatti) e restituisce una sola lista di cose da fare, in ordine di guadagno atteso.
   Il calcolo lo fa la funzione Supabase "pd" (azioni ott_stato, ott_aggiorna, ott_fatta); ogni mattina si aggiorna da solo. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NF = new Intl.NumberFormat('it-IT');
  var dq = function (t) { return new Date(t * 1000).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
  var dg = function (t) { return new Date(t * 1000).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: '2-digit' }); };
  var escludi = function () { try { var v = JSON.parse(localStorage.getItem('pdlive_escludi') || 'null'); return Array.isArray(v) ? v : ['CN', 'US', 'CA', 'SA', 'SG', 'EC', 'MY', 'TW']; } catch (e) { return ['CN', 'US', 'CA', 'SA', 'SG', 'EC', 'MY', 'TW']; } };
  function api(a, corpo) {
    var opt = { cache: 'no-store', headers: PDADM.headers() };
    if (corpo) { opt.method = 'POST'; opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(corpo); }
    return fetch(PDADM.url('a=' + a + '&escludi=' + encodeURIComponent(escludi().join(','))), opt)
      .then(function (r) { if (r.status === 401) { PDADM.esci(); throw new Error('accesso'); } return r.json(); });
  }
  var CAMPO = 'background:var(--page);border:1px solid var(--line-2);border-radius:8px;padding:7px;color:inherit';
  var css = document.createElement('style');
  css.textContent =
    '.ot-az{border-top:1px solid var(--line);padding:14px 0;display:grid;grid-template-columns:54px 1fr auto;gap:4px 14px;align-items:start}' +
    '.ot-az.fatta{opacity:.45}' +
    '.ot-pr{font-size:11px;font-weight:700;text-align:center;border-radius:8px;padding:5px 0;letter-spacing:.02em}' +
    '.ot-pr.p1{background:rgba(230,103,103,.18);color:#ff9b9b}.ot-pr.p2{background:rgba(217,89,38,.16);color:#f0a27e}.ot-pr.p3{background:rgba(57,135,229,.15);color:#8fbcf3}' +
    '.ot-t{font-weight:700;font-size:15px;line-height:1.35}' +
    '.ot-u{font-size:12px;word-break:break-all;color:var(--ink-2)}.ot-u a{color:inherit}' +
    '.ot-p{font-size:13px;color:var(--ink-2);margin:6px 0 0;line-height:1.5}' +
    '.ot-f{font-size:13px;margin:8px 0 0;line-height:1.5;padding:8px 10px;border-left:3px solid var(--s3);background:rgba(25,158,112,.07);border-radius:0 8px 8px 0}' +
    '.ot-ch{display:inline-block;font-size:11px;border:1px solid var(--line-2);border-radius:20px;padding:2px 8px;margin:6px 5px 0 0;color:var(--ink-2)}' +
    '.ot-ch.q{border-style:dashed}' +
    '.ot-seg button{background:none;border:1px solid var(--line-2);color:var(--ink-2);border-radius:9px;padding:6px 11px;cursor:pointer;margin:0 6px 6px 0}' +
    '.ot-seg button.on{background:var(--s1);border-color:var(--s1);color:#fff}' +
    '.ot-kpi b small{font-size:12px;font-weight:600;margin-left:6px}' +
    '.ot-tab{width:100%;border-collapse:collapse;font-size:13px}.ot-tab td{border-top:1px solid var(--line);padding:6px 8px 6px 0;vertical-align:top;word-break:break-word}' +
    '.ot-prod{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.ot-prod button{background:var(--card);border:1px solid var(--line-2);color:var(--ink-2);border-radius:12px;padding:9px 14px;cursor:pointer;font-weight:600}' +
    '.ot-prod button.on{background:#eef1f6;color:#0d1524;border-color:#eef1f6}.ot-prod button small{font-weight:500;opacity:.7;margin-left:6px}' +
    '.ot-st{display:inline-block;font-size:12px;font-weight:700;border-radius:8px;padding:3px 9px;margin-right:6px}.ot-st.attesa{background:rgba(57,135,229,.15);color:#8fbcf3}.ot-st.pronta{background:rgba(12,163,12,.15);color:#7fd67f}.ot-st.problema{background:rgba(230,103,103,.2);color:#ff9b9b}' +
    '.ot-alert{border:1px solid rgba(230,103,103,.5);background:rgba(230,103,103,.08)}' +
    '@media(max-width:700px){.ot-az{grid-template-columns:1fr}.ot-pr{width:60px}}';
  document.head.appendChild(css);

  $('#tab-ottimizzazione').innerHTML =
    '<div class="ot-prod" id="ot-prod"><button data-c="" class="on">Tutti i prodotti</button><button data-c="pannelli">Pannelli tamburati e fiere</button><button data-c="porte">Porte per interni</button><button data-c="gres">Gres porcellanato</button><button data-c="lavabi">Lavabi</button><button data-c="sito">Tutto il sito</button></div>' +
    '<div class="card ot-alert" id="ot-probl" hidden></div>' +
    '<div class="card">' +
      '<h3>Ottimizzazione · cosa fare per salire su Google e Bing</h3>' +
      '<p class="muted small" style="margin:6px 0 12px">Incrocia i dati di <b>Google</b> (ultimi 28 giorni, ultimi 3 mesi contro i 3 prima, 12 mesi), <b>Bing</b>, l\'<b>indicizzazione</b> e le <b>visite vere del sito</b> ' +
      '(da quali pagine arrivano WhatsApp, telefonate, email e ordini). Ne esce una sola lista, dalla cosa che rende di più. Quando fate una modifica segnatela <i>Fatta</i>: vi dico quanto aspettare prima di toccarla di nuovo, e se nel frattempo qualcosa si rompe ve lo segnalo subito.</p>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button id="ot-agg" class="btn">Aggiorna l\'analisi</button><span id="ot-t" class="small muted"></span></div>' +
      '<p id="ot-msg" class="small" style="margin:12px 0 0" role="status" hidden></p>' +
      '<div id="ot-kpi" class="mini-kpi ot-kpi" style="grid-template-columns:repeat(auto-fit,minmax(165px,1fr));margin-top:14px"></div>' +
    '</div>' +
    '<div class="card mt" id="ot-prodcard"><h3>Prodotto per prodotto</h3><p class="small muted" style="margin:4px 0 8px">Cliccate un prodotto per vedere solo i suoi dati e le sue cose da fare.</p><div id="ot-prodtab" style="overflow:auto"></div></div>' +
    '<div class="card mt"><div class="chart-head"><h3 id="ot-chart-t">Andamento su Google e Bing, settimana per settimana</h3>' +
      '<div class="seg small" id="ot-met"><button data-m="clic" class="on">Clic</button><button data-m="viste">Visualizzazioni</button><button data-m="pos">Posizione media</button></div></div>' +
      '<div class="chart-box" style="height:260px"><canvas id="ot-chart"></canvas></div><p id="ot-trend" class="small muted" style="margin:8px 0 0"></p></div>' +
    '<div class="card mt">' +
      '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h3 style="margin:0">Cosa fare <span id="ot-n" class="muted"></span></h3>' +
        '<span style="display:flex;gap:8px;flex-wrap:wrap"><select id="ot-tipo" aria-label="Tipo" style="' + CAMPO + '"><option value="">Tutti i tipi</option></select>' +
        '<input id="ot-filtro" placeholder="Cerca pagina o parola…" style="' + CAMPO + '"></span></div>' +
      '<div class="ot-seg" id="ot-term" style="margin-top:12px"><button data-t="" class="on">Tutto</button><button data-t="breve">Da fare subito</button><button data-t="medio">Prossime settimane</button><button data-t="lungo">Lungo periodo</button><button data-t="fatte">Fatte</button></div>' +
      '<div id="ot-lista"></div><div id="ot-altre" style="margin-top:10px"></div>' +
    '</div>' +
    '<div class="cols3 mt">' +
      '<div class="card"><h3>💬 Pagine che portano contatti</h3><p class="small muted" style="margin:4px 0 8px">Ultimi 90 giorni, con la posizione su Google</p><div id="ot-vend"></div></div>' +
      '<div class="card"><h3>📈 Ricerche in crescita</h3><p class="small muted" style="margin:4px 0 8px">Google, ultimi 3 mesi contro i 3 prima</p><div id="ot-cresc"></div></div>' +
      '<div class="card"><h3>🤖 Chi vi trova tramite le AI</h3><p class="small muted" style="margin:4px 0 8px">ChatGPT, Perplexity, Gemini… ultimi 6 mesi</p><div id="ot-ai"></div></div>' +
    '</div>' +
    '<div class="card mt"><h3>Andamento giorno per giorno dall\'inizio di questa scheda</h3><p class="small muted" style="margin:4px 0 8px">Una fotografia al giorno: con il tempo mostra se gli interventi stanno funzionando.</p>' +
      '<div class="chart-box" style="height:200px"><canvas id="ot-storico"></canvas></div><p id="ot-storico-n" class="small muted"></p></div>';

  var R = null, termine = '', metrica = 'clic', mostrate = 40, grafico = null, grafico2 = null, prod = '';
  var NOMI = { pannelli: 'Pannelli tamburati e fiere', porte: 'Porte per interni', gres: 'Gres porcellanato', lavabi: 'Lavabi', sito: 'Tutto il sito' };
  var PROD = ['pannelli', 'porte', 'gres', 'lavabi'];
  var URGENTI = ['Indicizzazione', 'Errori tecnici'];
  var msg = function (t, male) { var p = $('#ot-msg'); p.hidden = !t; p.textContent = t || ''; p.style.color = male ? 'var(--bad)' : 'var(--good)'; };
  var corto = function (u) { return String(u || '').replace(/^https?:\/\/[^/]+/, '') || '/'; };
  var link = function (u) { return u ? '<a target="_blank" rel="noopener" href="' + esc(u) + '">' + esc(corto(u)) + '</a>' : ''; };
  var pct = function (a, b) { if (!b) return ''; var d = Math.round((a - b) / b * 100); return '<small style="color:' + (d >= 0 ? 'var(--good)' : 'var(--bad)') + '">' + (d >= 0 ? '+' : '') + d + '%</small>'; };
  var sett = function (g) { var w = Math.round(g / 7); return w <= 1 ? '1 settimana' : w + ' settimane'; };
  var fatte = function () { var m = {}; (R && R.fatte || []).forEach(function (f) { m[f.chiave] = f; }); return m; };
  var inProd = function (c) { return !prod || c === prod; };
  // pagine su cui si sta aspettando l'effetto di una modifica: le altre proposte su quella pagina restano in pausa
  var inPausa = function () { var m = {}; (R && R.fatte || []).forEach(function (f) { if (f.stato === 'attesa' && f.url) m[f.url] = f; }); return m; };

  function somma() {
    var P = R.dati.per_prodotto || {}, l = prod && prod !== 'sito' ? [prod] : PROD, z = function (k) { return l.reduce(function (t, c) { return t + ((P[c] || {})[k] || 0); }, 0); };
    var zz = function (k, j) { return l.reduce(function (t, c) { return t + (((P[c] || {})[k] || {})[j] || 0); }, 0); };
    return { g90: zz('google90', 'clic'), g90p: zz('google90p', 'clic'), v90: zz('google90', 'viste'), v90p: zz('google90p', 'viste'), b: zz('bing28', 'clic'), bv: zz('bing28', 'viste'),
      vis: z('visite_ricerca'), conv: z('contatti_ricerca'), idx: z('indicizzate'), ctl: z('controllate'), pag: z('pagine') };
  }
  function kpi() {
    var n = somma(), dove = prod && prod !== 'sito' ? NOMI[prod] : 'i 4 prodotti';
    $('#ot-kpi').innerHTML = [
      ['Clic da Google, ultimi 3 mesi', NF.format(n.g90) + pct(n.g90, n.g90p), dove + ', contro i 3 mesi prima'],
      ['Visualizzazioni Google, 3 mesi', NF.format(n.v90) + pct(n.v90, n.v90p), 'quante volte siete comparsi'],
      ['Clic da Bing, 28 giorni', NF.format(n.b), NF.format(n.bv) + ' visualizzazioni'],
      ['Visite da ricerche e AI, 90 giorni', NF.format(n.vis), 'arrivate su queste pagine'],
      ['Contatti da ricerche, 90 giorni', NF.format(n.conv), (n.vis ? Math.round(n.conv / n.vis * 1000) / 10 : 0) + '% delle visite'],
      ['Pagine su Google', NF.format(n.idx) + ' / ' + NF.format(n.ctl), NF.format(n.pag) + ' nella sitemap'],
    ].map(function (k) { return '<div><b>' + k[1] + '</b><span class="muted small" style="display:block">' + k[0] + '</span><span class="muted small" style="display:block;opacity:.7">' + k[2] + '</span></div>'; }).join('');
  }
  function tabProdotti() {
    var P = R.dati.per_prodotto || {};
    $('#ot-prodcard').hidden = !!prod;
    $('#ot-prodtab').innerHTML = '<table class="ot-tab" style="min-width:760px"><tr class="muted"><td>Prodotto</td><td>Clic Google 3 mesi</td><td>Posizione media</td><td>Clic Bing 28 gg</td><td>Visite da ricerca</td><td>Contatti</td><td>Pagine su Google</td><td>Cose da fare</td></tr>' +
      PROD.map(function (c) {
        var p = P[c]; if (!p) return '';
        return '<tr style="cursor:pointer" data-prod="' + c + '"><td><b>' + NOMI[c] + '</b></td><td>' + NF.format(p.google90.clic) + ' ' + pct(p.google90.clic, p.google90p.clic) + '</td><td>' + (p.google28.pos || '—') + '</td><td>' + NF.format(p.bing28.clic) + '</td><td>' + NF.format(p.visite_ricerca) + '</td><td><b>' + NF.format(p.contatti_ricerca) + '</b></td><td>' + NF.format(p.indicizzate) + ' / ' + NF.format(p.controllate) + '</td><td>' + p.azioni + '</td></tr>';
      }).join('') + '</table>';
  }

  var COL = { pannelli: '#d95926', porte: '#3987e5', gres: '#199e70', lavabi: '#c58af9' };
  var opz = function (rev) { return { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { labels: { color: '#b6c0d2' } } },
    scales: { x: { ticks: { color: '#7f8aa0', maxTicksLimit: 13 }, grid: { color: 'rgba(255,255,255,.04)' } }, y: { reverse: rev, ticks: { color: '#7f8aa0' }, grid: { color: 'rgba(255,255,255,.06)' }, beginAtZero: !rev } } }; };
  var dd = function (k) { var d = k.split('-'); return d[2] + '/' + d[1] + '/' + d[0].slice(2); };
  function disegna() {
    if (!window.Chart) return;
    if (grafico) grafico.destroy();
    var M = R.dati.mesi_prodotto || {};
    if (prod && prod !== 'sito') {
      // un prodotto: 13 periodi di 4 settimane
      var m = M[prod] || [];
      $('#ot-chart-t').textContent = NOMI[prod] + ' su Google, ogni 4 settimane (un anno)';
      grafico = new Chart($('#ot-chart'), { type: 'line', data: { labels: m.map(function (x) { return dd(x.a); }),
        datasets: [{ label: NOMI[prod], data: m.map(function (x) { return x[metrica]; }), borderColor: COL[prod], backgroundColor: 'rgba(255,255,255,.04)', fill: true, tension: .3, pointRadius: 3 }] }, options: opz(metrica === 'pos') });
      if (m.length >= 6) {
        var s3 = function (a, b) { return m.slice(a, b).reduce(function (t, x) { return t + x.clic; }, 0); }, o = s3(-3), p = s3(-6, -3), d = p ? Math.round((o - p) / p * 100) : 0;
        $('#ot-trend').innerHTML = 'Clic nelle ultime 12 settimane: <b>' + NF.format(o) + '</b> contro ' + NF.format(p) + ' delle 12 prima (' + (d >= 0 ? '+' : '') + d + '%).';
      } else $('#ot-trend').textContent = '';
    } else {
      // tutti i prodotti: una linea per prodotto ogni 4 settimane; "Tutto il sito": Google e Bing settimana per settimana
      if (prod === 'sito') {
        var g = R.dati.settimane || [], b = R.dati.bing_settimane || [], et = g.map(function (s) { return s.settimana; });
        b.forEach(function (s) { if (et.indexOf(s.settimana) < 0) et.push(s.settimana); }); et.sort();
        var serie = function (l) { var mm = {}; l.forEach(function (s) { mm[s.settimana] = s[metrica]; }); return et.map(function (k) { return mm[k] == null ? null : mm[k]; }); };
        var ds = [{ label: 'Google', data: serie(g), borderColor: '#3987e5', backgroundColor: 'rgba(57,135,229,.12)', fill: true, tension: .3, pointRadius: 0, spanGaps: true }];
        if (metrica !== 'pos') ds.push({ label: 'Bing', data: serie(b), borderColor: '#199e70', backgroundColor: 'rgba(25,158,112,.08)', fill: true, tension: .3, pointRadius: 0, spanGaps: true });
        $('#ot-chart-t').textContent = 'Tutto il sito su Google e Bing, settimana per settimana';
        grafico = new Chart($('#ot-chart'), { type: 'line', data: { labels: et.map(dd), datasets: ds }, options: opz(metrica === 'pos') });
      } else {
        var l0 = M.porte || M.pannelli || [];
        $('#ot-chart-t').textContent = 'I 4 prodotti su Google, ogni 4 settimane (un anno)';
        grafico = new Chart($('#ot-chart'), { type: 'line', data: { labels: l0.map(function (x) { return dd(x.a); }),
          datasets: PROD.map(function (c) { return { label: NOMI[c], data: (M[c] || []).map(function (x) { return x[metrica]; }), borderColor: COL[c], tension: .3, pointRadius: 2 }; }) }, options: opz(metrica === 'pos') });
      }
      $('#ot-trend').textContent = '';
    }
    var st = R.storico || [], P = prod && prod !== 'sito' ? prod : '';
    var val = function (x, k) { return P ? ((x.prodotti || {})[P] || {})[k] : x[k]; };
    if (grafico2) grafico2.destroy();
    $('#ot-storico-n').textContent = st.length < 7 ? 'Raccolti ' + st.length + ' giorni: il grafico diventa utile dopo qualche settimana.' : '';
    grafico2 = new Chart($('#ot-storico'), { type: 'line', data: { labels: st.map(function (x) { return x.giorno.slice(8, 10) + '/' + x.giorno.slice(5, 7); }),
      datasets: [{ label: 'Contatti da ricerca (90 gg)', data: st.map(function (x) { return val(x, 'contatti'); }), borderColor: '#d95926', tension: .3, pointRadius: 2, yAxisID: 'y' },
        { label: 'Pagine su Google', data: st.map(function (x) { return val(x, 'indicizzate'); }), borderColor: '#3987e5', tension: .3, pointRadius: 2, yAxisID: 'y2' },
        { label: 'Cose da fare', data: st.map(function (x) { return val(x, 'azioni'); }), borderColor: '#7f8aa0', borderDash: [4, 4], tension: .3, pointRadius: 0, yAxisID: 'y' }] },
      options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { labels: { color: '#b6c0d2' } } },
        scales: { x: { ticks: { color: '#7f8aa0' } }, y: { ticks: { color: '#7f8aa0' }, beginAtZero: true }, y2: { position: 'right', ticks: { color: '#3987e5' }, grid: { display: false } } } } });
  }

  function voce(a, i, f) {
    var p = i < 10 ? ['p1', 'Alta'] : i < 30 ? ['p2', 'Media'] : ['p3', 'Bassa'];
    var term = { breve: 'Subito', medio: 'Settimane', lungo: 'Lungo periodo' }[a.termine] || '';
    var gia = f ? '<p class="ot-p" style="color:#f0a27e"><b>Già fatta il ' + dg(f.quando) + ', ma il problema risulta ancora.</b> ' + (f.stato === 'problema' ? 'Nel frattempo: ' + esc(f.problema) + '. ' : '') + 'Serve un intervento più deciso: rileggete la pagina con occhi nuovi o provate un\'altra strada.</p>' : '';
    return '<div class="ot-az"><div class="ot-pr ' + p[0] + '">' + p[1] + '</div><div>' +
      '<div class="ot-t">' + esc(a.titolo) + '</div>' + (a.url ? '<div class="ot-u">' + link(a.url) + '</div>' : '') + gia +
      '<p class="ot-p">' + esc(a.perche) + '</p><div class="ot-f"><b>Cosa fare:</b> ' + esc(a.fare) + '<br><span class="muted">Dopo la modifica aspettate circa <b>' + sett(a.attesa || 30) + '</b> prima di toccare di nuovo questa pagina.</span></div>' +
      '<div>' + (prod ? '' : '<span class="ot-ch">' + esc(NOMI[a.cat] || '') + '</span>') + '<span class="ot-ch">' + esc(a.tipo) + '</span><span class="ot-ch">' + term + '</span>' + a.fonti.map(function (x) { return '<span class="ot-ch">' + esc(x) + '</span>'; }).join('') +
      (a.ricerche || []).map(function (q) { return '<span class="ot-ch q">🔎 ' + esc(q) + '</span>'; }).join('') + '</div></div>' +
      '<div><button class="ghost" data-fatta="' + esc(a.chiave) + '">' + (f ? 'Segna rifatta' : 'Segna fatta') + '</button></div></div>';
  }
  function statoF(f) {
    if (f.stato === 'problema') return '<span class="ot-st problema">⚠ Da ricontrollare subito</span>';
    if (f.stato === 'attesa') return '<span class="ot-st attesa">⏳ Non toccate fino al ' + dg(f.fino) + '</span>';
    return '<span class="ot-st pronta">✓ Si può valutare</span>';
  }
  function risultato(f) {
    var pr = f.prima, ad = f.adesso;
    var cmp = !pr || !ad ? '<span class="muted">Nessun dato Google per questa pagina' + (pr ? ' adesso' : ' al momento della modifica') + '.</span>' :
      'Clic in 28 giorni: <b>' + pr[0] + ' → ' + ad[0] + '</b> · visualizzazioni ' + NF.format(pr[1]) + ' → ' + NF.format(ad[1]) + ' · posizione ' + pr[2] + ' → <b style="color:' + (ad[2] <= pr[2] ? 'var(--good)' : 'var(--bad)') + '">' + ad[2] + '</b>';
    var nota = f.stato === 'problema' ? '<b style="color:var(--bad)">' + esc(f.problema) + '.</b> Non aspettate: controllate la pagina adesso. ' :
      f.stato === 'attesa' ? esc(f.perche) + ' Fino ad allora lasciate stare la pagina: ogni nuova modifica fa ripartire Google da capo. ' :
      'Il tempo di attesa è passato: il confronto qui sotto è affidabile. ';
    return '<div class="ot-az"><div class="ot-pr p3">Fatta</div><div><div>' + statoF(f) + '<span class="ot-ch">' + esc(NOMI[f.cat] || '') + '</span></div><div class="ot-t" style="margin-top:6px">' + esc(f.titolo) + '</div>' + (f.url ? '<div class="ot-u">' + link(f.url) + '</div>' : '') +
      '<p class="ot-p">Segnata il ' + dg(f.quando) + '. ' + nota + cmp + '</p></div>' +
      '<div><button class="ghost" data-fatta="' + esc(f.chiave) + '" data-annulla="1">Annulla</button></div></div>';
  }
  function problemi() {
    var l = (R.fatte || []).filter(function (f) { return f.stato === 'problema' && inProd(f.cat); });
    var b = $('#ot-probl'); b.hidden = !l.length;
    b.innerHTML = l.length ? '<h3 style="color:#ff9b9b">⚠ ' + (l.length === 1 ? 'Una pagina modificata ha un problema' : l.length + ' pagine modificate hanno un problema') + ': intervenite subito, senza aspettare</h3>' +
      l.map(function (f) { return '<p class="small" style="margin:8px 0 0">' + link(f.url) + ' — ' + esc(f.problema) + ' <span class="muted">(modificata il ' + dg(f.quando) + ')</span></p>'; }).join('') : '';
  }
  function lista() {
    var F = fatte(), pausa = inPausa(), tipo = $('#ot-tipo').value, q = ($('#ot-filtro').value || '').toLowerCase();
    if (termine === 'fatte') {
      var ord = { problema: 0, pronta: 1, attesa: 2 };
      var ff = (R.fatte || []).filter(function (f) { return inProd(f.cat) && (!q || (f.titolo + ' ' + f.url).toLowerCase().indexOf(q) >= 0); }).sort(function (a, b) { return ord[a.stato] - ord[b.stato]; });
      $('#ot-lista').innerHTML = ff.length ? ff.map(risultato).join('') : '<p class="muted small mt">Nessuna azione segnata come fatta.</p>';
      $('#ot-altre').innerHTML = ''; $('#ot-n').textContent = '· ' + ff.length; return;
    }
    var nPausa = 0;
    var tutte = (R.dati.azioni || []).map(function (a, i) { return [a, i]; }).filter(function (x) {
      var a = x[0], f = F[a.chiave];
      if (!inProd(a.cat)) return false;
      if (f && f.stato === 'attesa') return false;   // fatta: si aspetta
      if (!f && a.url && pausa[a.url] && URGENTI.indexOf(a.tipo) < 0) { nPausa++; return false; }   // altra modifica sulla stessa pagina: aspettare
      return (!termine || a.termine === termine) && (!tipo || a.tipo === tipo) &&
        (!q || (a.titolo + ' ' + a.url + ' ' + a.perche + ' ' + (a.ricerche || []).join(' ')).toLowerCase().indexOf(q) >= 0);
    });
    $('#ot-n').textContent = '· ' + tutte.length;
    $('#ot-lista').innerHTML = (nPausa ? '<p class="small muted" style="margin:10px 0 0">⏳ ' + (nPausa === 1 ? 'Un\'altra proposta è in pausa: riguarda una pagina che avete appena modificato e che va lasciata stare' : nPausa + ' altre proposte sono in pausa: riguardano pagine che avete appena modificato e che vanno lasciate stare') + ' fino alla fine dell\'attesa (le trovate in "Fatte").</p>' : '') +
      (tutte.length ? tutte.slice(0, mostrate).map(function (x) { return voce(x[0], x[1], F[x[0].chiave]); }).join('') : '<p class="muted small mt">Niente in questa sezione 🎉</p>');
    $('#ot-altre').innerHTML = tutte.length > mostrate ? '<button class="ghost" id="ot-piu">Mostra altre ' + Math.min(40, tutte.length - mostrate) + '</button>' : '';
  }
  function laterali() {
    var d = R.dati, P = prod === 'sito' ? '' : prod, f = function (l) { return (l || []).filter(function (x) { return !P || x.cat === P; }).slice(0, 10); };
    var v = f(d.venditrici), c = f(d.crescono), ai = (d.ai || []).filter(function (x) { return !P || x.cat === P; }).slice(0, 10);
    $('#ot-vend').innerHTML = v.length ? '<table class="ot-tab">' + v.map(function (x) {
      return '<tr><td>' + link('https://pandooragroup.it' + x.pagina) + '</td><td style="white-space:nowrap"><b>' + x.contatti + '</b> contatti</td><td class="muted" style="white-space:nowrap">' + (x.pos ? 'pos. ' + x.pos : 'non su Google') + '</td></tr>';
    }).join('') + '</table>' : '<span class="muted small">Ancora nessun contatto registrato.</span>';
    $('#ot-cresc').innerHTML = c.length ? '<table class="ot-tab">' + c.map(function (x) {
      return '<tr><td>' + esc(x.ricerca) + '</td><td style="white-space:nowrap">' + NF.format(x.prima) + ' → <b>' + NF.format(x.viste) + '</b></td><td class="muted" style="white-space:nowrap">pos. ' + x.pos + '</td></tr>';
    }).join('') + '</table>' : '<span class="muted small">Nessuna ricerca in forte crescita.</span>';
    $('#ot-ai').innerHTML = ai.length ? '<table class="ot-tab">' + ai.map(function (x) {
      return '<tr><td>' + esc(x.sorgente) + '</td><td>' + link('https://pandooragroup.it' + x.pagina) + '</td><td style="white-space:nowrap"><b>' + x.n + '</b></td></tr>';
    }).join('') + '</table><p class="small muted" style="margin:8px 0 0">Le AI citano le pagine chiare e con risposte precise: prezzi, misure, tempi, domande frequenti. Tenete aggiornato llms.txt.</p>' : '<span class="muted small">Nessuna visita dalle AI per ora.</span>';
  }
  function tutto() { kpi(); tabProdotti(); problemi(); lista(); laterali(); disegna(); }
  function mostra(r) {
    R = r;
    $('#ot-t').innerHTML = (r.quando ? 'Analisi del ' + dq(r.quando) + ' · ' : '') + (r.acceso ? 'si aggiorna da sola ogni mattina' : 'aggiornamento automatico spento (si accende dalla scheda Google o Bing, "Rendimento")');
    if (!r.dati) { msg('Nessuna analisi ancora: premete "Aggiorna l\'analisi" (ci vuole circa un minuto).'); return; }
    if (!r.dati.per_prodotto) { msg('Analisi vecchia, senza la divisione per prodotto: premete "Aggiorna l\'analisi".'); return; }
    var g = r.dati.guasti || [];
    msg(g.length ? 'Alcuni dati non sono arrivati: ' + g.join(' · ') : '', !!g.length);
    var tipi = []; r.dati.azioni.forEach(function (a) { if (tipi.indexOf(a.tipo) < 0) tipi.push(a.tipo); });
    var s = $('#ot-tipo'), v = s.value;
    s.innerHTML = '<option value="">Tutti i tipi</option>' + tipi.map(function (t) { return '<option' + (t === v ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('');
    [].forEach.call($('#ot-prod').children, function (b) {
      var c = b.dataset.c, n = !c ? r.dati.azioni.length : r.dati.azioni.filter(function (a) { return a.cat === c; }).length;
      b.innerHTML = (c ? NOMI[c].replace('Pannelli tamburati e fiere', 'Pannelli tamburati e fiere') : 'Tutti i prodotti') + ' <small>' + n + '</small>';
    });
    tutto();
  }
  function carica(a, corpo, b, attesa, dopo) {
    var testo = b && b.textContent; if (b) { b.disabled = true; if (attesa) b.textContent = attesa; }
    var fine = function () { if (b) { b.disabled = false; if (attesa) b.textContent = testo; } };
    return api(a, corpo).then(function (r) { fine(); if (!r.ok) throw new Error(r.errore || 'Errore'); mostra(r); if (dopo) dopo(r); })
      .catch(function (e) { fine(); if (e.message === 'accesso') return; msg(/ott_|azione|sconosciut/i.test(e.message) || e.message === 'Failed to fetch' ? 'Prima va aggiornata la funzione "pd" su Supabase (file _supabase/2-edge-function-pd.ts).' : e.message, true); });
  }
  $('#ot-agg').addEventListener('click', function () { msg('Leggo Google, Bing e le visite del sito… circa un minuto.'); carica('ott_aggiorna', {}, this, 'Analisi in corso…'); });
  $('#ot-prod').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    [].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); }); prod = b.dataset.c; mostrate = 40;
    if (R && R.dati && R.dati.per_prodotto) tutto();
  });
  $('#ot-prodtab').addEventListener('click', function (e) {
    var r = e.target.closest('[data-prod]'); if (!r) return;
    var b = $('#ot-prod [data-c="' + r.dataset.prod + '"]'); if (b) b.click(); window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  $('#ot-term').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !R || !R.dati) return;
    [].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); }); termine = b.dataset.t; mostrate = 40; lista();
  });
  $('#ot-met').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !R || !R.dati) return;
    [].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); }); metrica = b.dataset.m; disegna();
  });
  $('#ot-tipo').addEventListener('change', function () { if (R && R.dati) { mostrate = 40; lista(); } });
  $('#ot-filtro').addEventListener('input', function () { if (R && R.dati) lista(); });
  $('#tab-ottimizzazione').addEventListener('click', function (e) {
    if (e.target.id === 'ot-piu') { mostrate += 40; lista(); return; }
    var b = e.target.closest('[data-fatta]'); if (!b) return;
    var k = b.dataset.fatta, f = fatte()[k], a = (R.dati.azioni || []).filter(function (x) { return x.chiave === k; })[0], annulla = !!b.dataset.annulla;
    var src = a || f || {};
    carica('ott_fatta', { chiave: k, fatta: !annulla, url: src.url || '', titolo: src.titolo || '', tipo: src.tipo || '', cat: src.cat || '' }, b, null, function (r) {
      if (annulla) { msg('Tolta dalle fatte.'); return; }
      var x = (r.fatte || []).filter(function (y) { return y.chiave === k; })[0];
      if (x) msg('Segnata come fatta. Ora lasciate stare ' + (x.url ? 'questa pagina' : 'questo intervento') + ' fino al ' + dg(x.fino) + ' (' + sett(x.giorni) + '): ' + x.perche + ' Se nel frattempo si rompe qualcosa, ve lo segnalo in rosso in cima.');
    });
  });
  var aperta = false;
  function apri(t) { if (t === 'ottimizzazione' && (!aperta || Date.now() - aperta > 300000)) { aperta = Date.now(); carica('ott_stato'); } }   // 21/12/2026: si rilegge dopo 5 minuti
  document.addEventListener('pd-tab', function (e) { apri(e.detail); });
  var att = $('.tabs button.on'); if (att) apri(att.dataset.tab);
})();
