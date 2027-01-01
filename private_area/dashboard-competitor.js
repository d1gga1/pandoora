/* PAN.DOOR.A — dashboard · scheda Competitor (20/12/2026; riquadro della rilevazione del 22/12/2026 in alto; divisa per paese dal 23/12/2026: Italia, Francia, Spagna, Croazia, e dal 01/01/2027 tedesco;
   dal 31/12/2026 riquadro "Dove usciamo e dove no": le ricerche che contano, rilette 5 per volta, con prima e adesso;
   dal 01/01/2027 le ricerche si rileggono da sole, poche ogni ora, in tutti i paesi: stato in "Chi si vede di più")
   Chi esce su Google nelle ricerche di pannelli tamburati e porte per interni, dove siamo noi, chi fa pubblicità
   e quanto ci costa non farla. I dati arrivano dalla funzione Supabase "pd" (azioni comp_stato, comp_aggiorna); le stime si calcolano qui. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NF = new Intl.NumberFormat('it-IT'), n = function (x) { return NF.format(Math.round(+x || 0)); };
  var N1 = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 });
  var dg = function (g) { var p = String(g || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : '—'; };
  var escludi = function () { try { var v = JSON.parse(localStorage.getItem('pdlive_escludi') || 'null'); if (Array.isArray(v)) return v; } catch (e) {} return window.PD_ESCL_STD || []; };
  function api(a, post, corpo) {
    var opt = { cache: 'no-store', headers: PDADM.headers() };
    if (post) { opt.method = 'POST'; opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(corpo || {}); }
    return fetch(PDADM.url('a=' + a + '&escludi=' + encodeURIComponent(escludi().join(','))), opt).then(function (r) { if (r.status === 401) { PDADM.esci(); throw new Error('accesso'); } return r.json(); });
  }

  /* ---------- ipotesi delle stime (scritte anche in fondo alla pagina) ---------- */
  var QUOTA_ADS = [0, 0.08, 0.13, 0.17, 0.20];   // parte delle ricerche che finisce su un annuncio, con 0, 1, 2, 3, 4 annunci sopra i risultati
  var COPERTURA = 0.6;                            // un annuncio con un budget normale compare in circa 6 ricerche su 10
  var ctr = function (p) { return p <= 1.5 ? .25 : p <= 2.5 ? .14 : p <= 3.5 ? .09 : p <= 4.5 ? .06 : p <= 5.5 ? .045 : p <= 7.5 ? .03 : p <= 10.5 ? .02 : p <= 15 ? .01 : p <= 20 ? .005 : .002; };   // come nella scheda Ottimizzazione
  var quota = function (k) { return QUOTA_ADS[Math.min(4, k)]; };

  var css = document.createElement('style');
  css.textContent =
    '.cp-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 14px}.cp-bar .sp{flex:1}' +
    '.cp-bar button.cp-c{background:var(--card);border:1px solid var(--line-2);color:var(--ink-2);border-radius:12px;padding:9px 14px;cursor:pointer;font-weight:600}.cp-bar button.cp-c.on{background:#eef1f6;color:#0d1524;border-color:#eef1f6}' +
    '.cp-bar select{background:var(--page);border:1px solid var(--line-2);border-radius:11px;padding:8px 11px;color:inherit;color-scheme:dark}' +
    '.cp-liv{display:inline-block;font-weight:800;border-radius:9px;padding:4px 12px;margin-left:8px;font-size:14px;text-transform:none;letter-spacing:0}' +
    '.cp-liv.poco{background:rgba(34,196,147,.16);color:#6fe0bb}.cp-liv.medio{background:rgba(255,197,61,.16);color:#ffd27a}.cp-liv.molto{background:rgba(255,107,107,.18);color:#ff9b9b}' +
    '.cp-tx{font-size:14.5px;line-height:1.6;color:var(--ink-2);margin:10px 0 0;max-width:95ch}.cp-tx b{color:var(--ink)}' +
    '.cp-k{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))!important;margin-top:16px}.cp-k span{display:block}' +
    '#cp-corpo>.card.mt,#cp-corpo>.cols2{margin-top:14px}#cp-corpo .table-wrap{max-height:none}#cp-corpo th.num,#cp-pres th.num{text-align:right}.cp-tab{min-width:860px}.cp-tab td{vertical-align:middle}.cp-tab tbody tr.cp-r{cursor:pointer}' +
    '.cp-pos{display:inline-block;min-width:38px;text-align:center;font-weight:800;border-radius:8px;padding:3px 8px;background:rgba(255,107,107,.14);color:#ff9b9b}.cp-pos.a{background:rgba(34,196,147,.16);color:#6fe0bb}.cp-pos.b{background:rgba(255,197,61,.14);color:#ffd27a}' +
    '.cp-d{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;padding:6px 0 10px;white-space:normal}.cp-d ol{margin:6px 0 0;padding-left:22px;line-height:1.7}.cp-noi{color:#6fe0bb;font-weight:700}' +
    '.cp-v{display:grid;grid-template-columns:minmax(140px,210px) 1fr 96px;gap:10px;align-items:center;font-size:13px;padding:5px 0}.cp-v i{display:block;height:12px;border-radius:4px;background:#3987e5;min-width:2px}.cp-v.noi i{background:#22c493}.cp-v.noi span{color:#6fe0bb;font-weight:700}.cp-v b{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.cp-v b small{font-weight:400;opacity:.6;margin-left:6px;font-size:11px}.cp-v em{font-style:normal;opacity:.45;font-size:11px;display:inline-block;min-width:20px}.cp-vl{max-height:720px;overflow:auto;padding-right:4px}.cp-v span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#cp-pres>.card,#cp-quad>.card{margin-bottom:14px}#cp-quad .table-wrap{max-height:none}#cp-quad th.num{text-align:right}.cp-st{display:inline-block;font-size:12px;font-weight:700;border-radius:8px;padding:3px 9px;white-space:nowrap}.cp-st.a{background:rgba(34,196,147,.16);color:#6fe0bb}.cp-st.b{background:rgba(255,197,61,.14);color:#ffd27a}.cp-st.c{background:rgba(57,135,229,.18);color:#8fbcf3}.cp-st.d{background:rgba(255,107,107,.14);color:#ff9b9b}.cp-fare{padding:10px 12px;border-left:3px solid var(--s3);background:rgba(25,158,112,.07);border-radius:0 8px 8px 0;margin-top:10px}.cp-h{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.cp-h h3{margin:0}.cp-h .sp{flex:1}.cp-ric{max-height:420px;overflow:auto;margin-top:8px}.cp-su{color:var(--good)!important;font-weight:700}.cp-giu{color:var(--bad)!important;font-weight:700}' +
    '.cp-pos.c{background:rgba(57,135,229,.16);color:#8fbcf3}' +
    '#cp-an>.card{margin-bottom:14px}#cp-an .table-wrap{max-height:none}#cp-an th.num{text-align:right}.cp-pr{display:inline-block;font-size:11.5px;font-weight:800;border-radius:7px;padding:2px 8px;margin-right:6px;vertical-align:1px}.cp-pr.Alta{background:rgba(255,107,107,.16);color:#ff9b9b}.cp-pr.Media{background:rgba(255,197,61,.14);color:#ffd27a}.cp-pr.Bassa{background:rgba(57,135,229,.16);color:#8fbcf3}' +
    '.cp-dove{background:var(--page);border:1px solid var(--line-2);border-radius:11px;padding:9px 11px;color-scheme:dark}#cp-giro .btn{white-space:nowrap}@media (max-width:760px){#cp-giro .cp-az .cp-h{gap:8px}#cp-giro .cp-az .sp{flex-basis:100%}#cp-giro .cp-az .btn,#cp-giro .cp-dove{flex:1 1 auto;text-align:center}.mini-kpi.cp-k{grid-template-columns:1fr 1fr!important}#cp-giro .cp-tab,#cp-giro .cp-tab tbody{display:block;min-width:0!important;width:100%}#cp-giro .cp-tab thead{display:none}#cp-giro .cp-tab tr{display:grid;grid-template-columns:auto auto 1fr;gap:8px 14px;padding:12px 2px;border-bottom:1px solid var(--line-2)}#cp-giro .cp-tab td{display:block;border:0;padding:0;text-align:left;min-width:0!important;width:auto!important}#cp-giro .cp-tab td:nth-child(1),#cp-giro .cp-tab td:nth-child(5),#cp-giro .cp-tab td:nth-child(6){grid-column:1/-1}#cp-giro .cp-tab td:nth-child(2){order:4;text-align:right}#cp-giro .cp-tab td:nth-child(n+3){order:3}#cp-giro .cp-tab td:nth-child(n+5){order:5}#cp-giro .cp-tab td[data-l]:before{content:attr(data-l);display:block;font-size:11px;color:var(--ink-3,#7f8aa0);margin-bottom:3px}}' +
    '.cp-az{border-top:1px solid var(--line-2);padding:12px 0}.cp-az:first-of-type{border-top:0}.cp-az h4{margin:0 0 4px;font-size:15px}.cp-az p{margin:6px 0 0;line-height:1.55;font-size:14px;color:var(--ink-2);max-width:105ch}.cp-az ul{margin:6px 0 0;padding-left:20px;font-size:13px;line-height:1.6}.cp-az code{font-size:12.5px;word-break:break-all}' +
    '.cp-paesi{display:inline-flex;flex-wrap:wrap;margin:0 0 12px}.cp-paesi button{font-size:14.5px;font-weight:700;padding:8px 16px}#cp-est>.card{margin-bottom:14px}#cp-est .table-wrap{max-height:none}#cp-est th.num{text-align:right}#cp-est .cp-lg{max-height:620px;overflow:auto}.cp-st.o{background:rgba(127,138,160,.18);color:#a9b3c6}#cp-est .cp-ric{max-height:420px;overflow:auto;margin-top:8px}#cp-est input[type=search]{background:var(--page);border:1px solid var(--line-2);border-radius:11px;padding:7px 11px;color:inherit;min-width:200px}#cp-idee>.card{margin-bottom:14px}#cp-idee .table-wrap{max-height:none;margin-top:10px}#cp-idee th.num{text-align:right}#cp-idee h4 a{word-break:break-all}.cp-ib{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.cp-id .cp-fare{white-space:normal;max-width:105ch;line-height:1.6}#cp-paesi{flex-wrap:wrap}#cp-est>div>.card{margin-bottom:14px}#cp-pres .cols2>div,#cp-est .cols2>div{min-width:0}#cp-pres .rk .lb,#cp-est .rk .lb{min-width:0;white-space:normal}' +
    '.cp-seg{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 12px}' +
    '#cp-ea .cp-v{grid-template-columns:minmax(140px,210px) 1fr 118px}' +
    '@media(max-width:700px){.cp-v{grid-template-columns:120px 1fr 84px}#cp-ea .cp-v{grid-template-columns:104px 1fr 112px}}';
  document.head.appendChild(css);

  // paesi della scheda: l'Italia ha tutti i riquadri, gli altri quelli di mostraEstero(). Per aggiungerne uno: una voce qui e una in COMP_INV sul server
  var PAESI = [['it', '🇮🇹 Italia'], ['fr', '🇫🇷 Francia'], ['es', '🇪🇸 Spagna'], ['hr', '🇭🇷 Croazia'], ['de', '🇩🇪 Tedesco', 'Germania, Austria e Svizzera']];   // il tedesco somma i tre paesi
  $('#tab-competitor').innerHTML =
    '<div class="seg cp-paesi" id="cp-paesi" role="group" aria-label="Paese">' + PAESI.map(function (x) { return '<button data-p="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    '<div class="cp-bar" id="cp-bar"><button class="cp-c" data-c="pannelli">Pannelli tamburati</button><button class="cp-c" data-c="porte">Porte per interni</button>' +
      '<select id="cp-zona" aria-label="Zona"><option value="it">Ricerche in tutta Italia</option><option value="vf">Solo Veneto e Friuli</option></select><span class="sp"></span>' +
      '<span id="cp-quando" class="small muted"></span><button id="cp-agg" class="btn">Rileggi 5 ricerche adesso</button></div>' +
    '<p id="cp-msg" class="small" role="status" style="margin:0 0 12px" hidden></p><div id="cp-idee"></div><div id="cp-it"><div id="cp-giro"></div><div id="cp-an"></div><div id="cp-pres"></div><div id="cp-quad"></div><div id="cp-corpo"></div></div><div id="cp-est" hidden><div id="cp-ep"></div><div id="cp-eq"></div><div id="cp-ei"></div><div id="cp-ea"></div></div>';

  var R = null, cat = 'pannelli', zona = 'it', aperta = '', ordVis = 'quota', tuttiVis = false;
  try { cat = localStorage.getItem('pdlive_comp') === 'porte' ? 'porte' : 'pannelli'; } catch (e) {}
  var paese = 'it', E = {}, aperte = '', tutteE = false;
  try { var ps = localStorage.getItem('pdlive_comp_paese'); if (PAESI.some(function (x) { return x[0] === ps; })) paese = ps; } catch (e) {}
  var msg = function (t, male) { var p = $('#cp-msg'); p.hidden = !t; p.textContent = t || ''; p.style.color = male ? 'var(--bad)' : 'var(--good)'; };

  /* ---------- calcoli ---------- */
  function conti() {
    var L = R.parole.filter(function (p) { return p.cat === cat && p.serp; });
    var T = { vol: 0, conAnnunci: 0, suAnnunci: 0, persi: 0, piu: 0, costo: 0, clic: 0, top3: 0, prima: 0, top20: 0, righe: [] }, vis = {}, ads = {}, totVis = 0, pres = {};
    L.forEach(function (p) {
      var s = p.serp, vol = cat === 'porte' && zona === 'vf' ? (p.vf || 0) : p.vol, k = s.su.length, q = quota(k);
      var org = s.org; if (p.noi) { org = s.org.filter(function (o) { return o.d !== R.dominio; }); if (p.noi.pos) org = org.concat([{ d: R.dominio, u: '', p: p.noi.pos }]); }   // riletta solo la nostra posizione: gli altri restano quelli di prima
      var noi = org.filter(function (o) { return o.d === R.dominio; }), pos = noi.length ? noi[0].p : null, g = p.google && p.google.adesso;
      var clic = g ? g.clic : 0, persi = clic * q / (1 - q);
      // con la nostra pubblicità: uno degli annunci in alto sarebbe nostro; chi ci avrebbe cliccato comunque tra i risultati normali non si conta
      var m = Math.min(4, k + 1), comprati = vol * COPERTURA * quota(m) / m, nuovi = comprati * (1 - (pos ? ctr(pos) : 0));
      T.vol += vol; if (k) T.conAnnunci += vol; T.suAnnunci += vol * q; T.persi += persi; T.piu += nuovi; T.costo += comprati * (p.c1 + p.c2) / 2; T.clic += clic;
      if (pos) { T.top20++; if (pos <= 10) T.prima++; if (pos <= 3) T.top3++; }
      org.forEach(function (o) { if (o.p > 10) return; var c = vol * ctr(o.p) * (1 - q); vis[o.d] = (vis[o.d] || 0) + c; totVis += c; var x = pres[o.d] = pres[o.d] || { k: [], best: 99 }; if (x.k.indexOf(p.k) < 0) x.k.push(p.k); if (o.p < x.best) x.best = o.p; });
      s.su.concat(s.giu).filter(function (d, i, a) { return a.indexOf(d) === i; }).forEach(function (d) { var x = ads[d] = ads[d] || { d: d, su: 0, tot: 0, k: [] }; x.tot++; if (s.su.indexOf(d) >= 0) x.su++; x.k.push(p.k); });
      var st = p.storia || [], prec = st[1], letti = st[0] && st[0].letti || 20;
      T.righe.push({ p: p, vol: vol, pos: pos, g: g, persi: persi, k: k, delta: prec && prec.pos && pos ? prec.pos - pos : null, uscita: !!(prec && prec.pos && prec.pos <= letti && !pos), entrata: !!(prec && !prec.pos && pos) });
    });
    T.n = L.length;
    T.vis = Object.keys(vis).map(function (d) { return { d: d, q: totVis ? vis[d] / totVis * 100 : 0, n: pres[d].k.length, k: pres[d].k, best: pres[d].best }; }).sort(function (a, b) { return b.q - a.q || b.n - a.n; });
    T.ads = Object.keys(ads).map(function (d) { return ads[d]; }).sort(function (a, b) { return b.su - a.su || b.tot - a.tot; });
    // se ci sono abbastanza visite da annunci si usa la loro resa vera, altrimenti quella delle ricerche normali
    var v = R.visite && R.visite[cat], daAds = !!(v && v.pubblicita.n >= 50), o = v && (daAds ? v.pubblicita : v.ricerca);
    T.daAds = daAds;
    T.tasso = o && o.n >= 50 && o.conv ? o.conv / o.n : 0; T.base = o;
    var qa = T.vol ? T.conAnnunci / T.vol : 0;
    T.qa = qa; T.livello = qa < .25 ? 'poco' : (qa >= .5 && T.top3 < T.n / 3 ? 'molto' : 'medio');
    return T;
  }

  /* ---------- letture di Google da sole, poche ogni ora (01/01/2027): stato e chi si è mosso, per tutti i paesi ---------- */
  var settFa = function () { return new Date(Date.now() - 7 * 864e5).toLocaleDateString('sv-SE'); };
  var autoL = function (L) { return !!(L && L.chiave && L.acceso && L.al_giorno); };
  var quanteL = function (L) { return L.al_giorno >= 36 ? 'circa ' + n(L.al_giorno / 24) + ' ricerche ogni ora' : L.al_giorno === 1 ? 'una ricerca al giorno' : n(L.al_giorno) + ' ricerche al giorno'; };
  var ogniL = function (g) { g = Math.max(1, Math.round(g)); return g === 1 ? 'ogni giorno' : 'ogni ' + n(g) + ' giorni'; };
  function statoLett(L) {
    if (!L) return '';   // funzione pd di prima
    if (!L.chiave) return '<div class="note" style="margin:0 0 10px"><b>Adesso queste letture sono ferme:</b> cambiano solo quando qualcuno le rilegge a mano. Per averne di nuove ogni ora serve una chiave gratuita in Supabase: i passaggi sono in <code>_supabase/GUIDA-SUPABASE.md</code>, «Letture di Google da sole».</div>';
    var ogni = !L.al_giorno ? 'Le ricerche gratuite di questo mese sono finite: si riparte da sole il primo del mese.' : L.strette ? 'Con questa chiave si seguono solo le ' + n(L.contano) + ' ricerche che contano di più, ognuna ' + ogniL(L.giorni) + '. Per seguirle tutte serve quella di Bright Data.' : 'Ogni ricerca si rilegge ' + ogniL(L.giorni) + ', le ' + n(L.contano) + ' italiane che contano di più ' + ogniL(L.giorni / 3) + '.';
    return '<div class="cp-h" style="margin:0 0 4px"><span class="small muted">' + (L.acceso ? '<b style="color:var(--good)">Letture accese</b>' + (L.al_giorno ? ', ' + quanteL(L) : '') : '<b>Letture spente</b>') + (L.quando ? ' · ultimo giro ' + dq(L.quando) : L.acceso ? ' · il primo giro parte entro un\'ora' : '') + (L.oggi ? ' · oggi ' + n(L.oggi) : '') + '</span><button class="ghost" data-la="' + (L.acceso ? 0 : 1) + '">' + (L.acceso ? 'Spegni' : 'Accendi') + '</button></div>' +
      (L.acceso ? '<p class="small muted" style="margin:0 0 10px">' + ogni + '</p>' : '') + (L.esito || L.avviso ? '<p class="small" style="color:var(--bad);margin:0 0 10px">Ultimo giro non riuscito: ' + esc(L.esito || L.avviso) + '</p>' : '');
  }
  /* mappa e "Siti web correlati" (il riquadro con i siti delle aziende della zona, da settembre 2026) nel dettaglio di una ricerca */
  var nomiL = function (l) { return l.map(function (x) { return /pan\.?door|pandoora/i.test(x) ? '<span class="cp-noi">' + esc(x) + ' (noi)</span>' : esc(x); }).join(', '); };
  var altroL = function (s) { return [s.ai && 'Risposta dell\'AI di Google', s.mappa && 'Mappa con le aziende vicine' + (s.nomi && s.nomi.length ? ': ' + nomiL(s.nomi) : ''), s.corr && s.corr.length && 'Siti web correlati: ' + nomiL(s.corr), s.luoghi && 'Aziende vicine sponsorizzate'].filter(Boolean).join('<br>') || 'niente'; };
  var freschi = function (giorni) { var g = giorni.slice().sort(), da = settFa(); return '<p class="small muted" style="margin:0 0 10px">Letture: <b>' + n(g.filter(function (x) { return x >= da; }).length) + ' ricerche su ' + n(g.length) + '</b> negli ultimi 7 giorni, l\'ultima il ' + dg(g[g.length - 1]) + '; la più vecchia è del ' + dg(g[0]) + '.</p>'; };
  /* solo le ricerche rilette: in quante ogni sito è in prima pagina, adesso e nella lettura prima. L = [[siti adesso], [siti prima]] */
  function chiMosso(L, noi) {
    if (L.length < 3) return ''; var ca = {};
    L.forEach(function (x) { [[x[0], 'a'], [x[1], 'p']].forEach(function (y) { y[0].slice(0, 10).filter(function (d, i, a) { return a.indexOf(d) === i; }).forEach(function (d) { var z = ca[d] = ca[d] || { d: d, a: 0, p: 0 }; z[y[1]]++; }); }); });
    var M = Object.keys(ca).map(function (d) { return ca[d]; }).filter(function (x) { return x.a !== x.p; }).sort(function (a, b) { return Math.abs(b.a - b.p) - Math.abs(a.a - a.p) || b.a - a.a; });
    return '<div class="cp-fare small" style="margin:0 0 12px"><b>Chi si è mosso</b> nelle ' + n(L.length) + ' ricerche rilette, prima pagina contro la lettura precedente:<ul style="margin:6px 0 0;padding-left:18px;line-height:1.7">' + (M.slice(0, 8).map(function (x) { var k = x.a - x.p; return '<li>' + (x.d === noi ? '<span class="cp-noi">' + esc(x.d) + ' (noi)</span>' : esc(x.d)) + ' <span class="muted">' + x.p + ' → ' + x.a + '</span> <b style="color:var(--' + (k > 0 ? 'good' : 'bad') + ')">' + (k > 0 ? '+' : '−') + Math.abs(k) + '</b></li>'; }).join('') || '<li>nessuno</li>') + '</ul></div>';
  }
  $('#tab-competitor').addEventListener('click', function (e) {
    var b = e.target.closest('[data-la]'); if (!b) return; b.disabled = true;
    api('comp_lett_auto', true, { acceso: b.dataset.la === '1' }).then(function (r) { if (!r.ok || !r.lett) throw new Error(r.errore || 'Non riuscito.'); R = r; if (paese === 'it') disegna(); else if (E[paese] && E[paese].letture) { E[paese].letture.stato = r.lett; mostraAltro(); } })
      .catch(function (x) { b.disabled = false; if (x.message !== 'accesso') msg(x.message, true); });
  });

  /* ---------- disegno ---------- */
  /* ---------- rilevazione del 22/12/2026: dove usciamo, argomento per argomento, e piano delle pagine ---------- */
  var anVista = 'migliorare';
  function mostraAnalisi() {
    var box = $('#cp-an'), A = R && R.analisi; if (!A) { box.innerHTML = ''; return; }
    var t = A.tot[cat], cf = A.confronto[cat], nome = cat === 'porte' ? 'porte per interni' : 'pannelli tamburati', pc = function (a) { return t.n ? Math.round(a / t.n * 100) + '%' : '—'; };
    var kp = [[n(t.n), 'ricerche lette', n(t.nuove) + ' nuove rispetto al 21/12'], [n(t.top1), 'primi', pc(t.top1) + ' delle ricerche'], [n(t.top3), 'nei primi tre', pc(t.top3)], [n(t.top10), 'in prima pagina', pc(t.top10)],
      [n(t.top20), 'nelle prime due pagine', 'posizione media ' + N1.format(t.posmedia)], [n(t.mappa_noi) + ' su ' + n(t.mappa), 'nella mappa', 'ricerche con la mappa delle aziende'], [n(t.ai), 'con la risposta AI', 'riassunto di Google sopra i risultati']];
    var conf = 'Sulle <b>' + n(cf.comuni) + '</b> ricerche lette anche il 21/12 eravamo in prima pagina in <b>' + cf.prima + '</b>, oggi in <b>' + cf.dopo + '</b> (' + cf.salite + ' salite, ' + cf.scese + ' scese; il 21/12 erano stati letti solo i primi nove risultati).' +
      (cf.entrate.length ? ' Entrate: ' + cf.entrate.map(function (x) { return esc(x[0]) + ' (' + x[1] + 'º)'; }).join(', ') + '.' : '') +
      (cf.uscite.length ? ' Uscite dalla prima pagina: ' + cf.uscite.map(function (x) { return esc(x[0]) + ' (' + x[1] + 'º → ' + (x[2] ? x[2] + 'º' : 'fuori') + ')'; }).join(', ') + '.' : '');
    var vt = t.vol ? Math.round(t.vol_top10 / t.vol * 100) : 0;
    var st = { 'Forti': 'a', 'In prima pagina': 'b', 'A un passo': 'c', 'Lontani': 'd' };
    var temi = '<div class="table-wrap"><table class="tbl cp-tab"><thead><tr><th>Argomento</th><th>Come siamo messi</th><th class="num">Ricerche</th><th class="num">Cercato al mese</th><th class="num">Primi 3</th><th class="num">Primi 10</th><th class="num">Primi 20</th><th>Chi domina</th><th>Nostre pagine che escono</th></tr></thead><tbody>' +
      A.temi[cat].map(function (x) { return '<tr><td><b>' + esc(x.n) + '</b></td><td><span class="cp-st ' + st[x.stato] + '">' + esc(x.stato) + '</span></td><td class="num">' + x.ric + '</td><td class="num">' + (x.vol ? n(x.vol) : '<span class="muted">—</span>') + '</td><td class="num">' + x.top3 + '</td><td class="num">' + x.top10 + '</td><td class="num">' + x.top20 + '</td><td class="small">' + x.leader.map(esc).join(', ') + '</td><td class="small" style="word-break:break-all">' + (x.pagine.map(esc).join(', ') || '<span class="muted">nessuna</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    var L = { creare: A.creare, migliorare: A.migliorare, non: A.non }[anVista].filter(function (x) { return x.cat === cat; });
    // accanto alla posizione del 22/12 quella dell'ultima lettura, se è più nuova
    var OGGI = {}; R.parole.forEach(function (p) { var o = p.storia && p.storia[0]; if (o && o.giorno > A.giorno) OGGI[p.k] = o; });
    var rk = function (r) {
      if (typeof r === 'string') r = [r]; var o = OGGI[r[0]], v = r.length < 2 ? '' : r[1] ? r[1] + 'º' : 'fuori';
      if (o) { var su = o.pos && (r.length < 2 || !r[1] || o.pos < r[1]), giu = r[1] && (o.pos ? o.pos > r[1] : r[1] <= (o.letti || 20)); v = (v ? v + ' → ' : '') + '<b style="color:var(--' + (su ? 'good' : giu ? 'bad' : 'ink-2') + ')">' + (o.pos ? o.pos + 'º' : o.letti === 10 ? 'non nei primi dieci' : 'fuori') + '</b>'; }
      return esc(r[0]) + ' <span class="muted">' + v + (r[2] ? ' · ' + n(r[2]) + '/mese' : '') + '</span>';
    };
    // prima quello che resta da fare, in fondo le cose fatte
    var ORD = { 'da fare': 0, 'da fare voi': 1, 'in parte': 2, 'in attesa': 3, 'fatto': 4 }; if (anVista !== 'non') L = L.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return (ORD[a[0].stato] || 0) - (ORD[b[0].stato] || 0) || a[1] - b[1]; }).map(function (x) { return x[0]; });
    var riass = anVista === 'non' ? '' : '<p class="cp-tx" style="margin-top:0">' + [['fatto', 'fatte'], ['in parte', 'in parte'], ['in attesa', 'in attesa di Google'], ['da fare voi', 'da fare voi'], ['da fare', 'da fare']].map(function (k) { var q = L.filter(function (x) { return x.stato === k[0]; }).length; return q ? '<b>' + q + '</b> ' + k[1] : ''; }).filter(Boolean).join(' · ') + (A.stato_al ? '. Aggiornato il ' + dg(A.stato_al) + '; la freccia mostra la posizione dell\'ultima lettura.' : '.') + '</p>';
    var STC = { 'fatto': 'a', 'in parte': 'b', 'in attesa': 'c', 'da fare': 'd', 'da fare voi': 'd' };
    var sta = function (x) { return x.stato ? '<p style="margin-top:8px"><span class="cp-st ' + (STC[x.stato] || 'c') + '">' + esc(x.stato.charAt(0).toUpperCase() + x.stato.slice(1)) + '</span> ' + esc(x.nota || '') + '</p>' : ''; };
    var az = L.map(function (x) {
      if (anVista === 'non') return '<div class="cp-az"><h4>' + esc(x.ricerche) + '</h4><p>' + esc(x.perche) + '</p></div>';
      if (anVista === 'creare') return '<div class="cp-az"><h4><span class="cp-pr ' + x.prio + '">' + x.prio + '</span>' + esc(x.titolo) + ' <code class="muted">' + esc(x.pag) + '</code></h4><ul>' + x.ricerche.map(function (r) { return '<li>' + rk(r) + '</li>'; }).join('') + '</ul><p>' + esc(x.perche) + '</p>' + sta(x) + '</div>';
      return '<div class="cp-az"><h4><span class="cp-pr ' + x.prio + '">' + x.prio + '</span><code>' + esc(x.pag) + '</code></h4><ul>' + x.ricerche.map(function (r) { return '<li>' + rk(r) + '</li>'; }).join('') + '</ul><p>' + esc(x.cosa) + '</p>' + sta(x) + '</div>';
    }).join('') || '<p class="muted">Niente per questa categoria.</p>';
    var conta = function (k) { return { creare: A.creare, migliorare: A.migliorare, non: A.non }[k].filter(function (x) { return x.cat === cat; }).length; };
    box.innerHTML = '<div class="card"><h3>Dove usciamo su Google: rilevazione del ' + dg(A.giorno) + ' <span class="muted" style="font-weight:400">· ' + nome + '</span></h3>' +
      '<p class="small muted" style="margin:4px 0 0">' + esc(A.fonte) + (A.nota_annunci ? ' ' + esc(A.nota_annunci) : '') + '</p>' +
      '<div class="mini-kpi cp-k">' + kp.map(function (k) { return '<div><b>' + k[0] + '</b><span>' + k[1] + '</span><span class="muted" style="opacity:.75">' + k[2] + '</span></div>'; }).join('') + '</div>' +
      '<p class="cp-tx">' + conf + '</p>' +
      '<p class="cp-tx">Le ricerche in cui siamo in prima pagina valgono <b>' + n(t.vol_top10) + '</b> ricerche al mese su <b>' + n(t.vol) + '</b> di volume conosciuto (' + vt + '%).' + (cat === 'porte' ? ' Usciamo bene sulle ricerche con il nome di una città piccola del Veneto e del Friuli, quasi mai su quelle generiche, che si cercano molto di più.' : ' Nella classifica dei clic stimati siamo il primo sito, davanti a S&amp;M Tamburati (nelle ricerche dove ci siamo tutti e due, siamo davanti in 60 e loro in 37).') + '</p></div>' +
      '<div class="card"><h3>Argomento per argomento</h3><p class="small muted" style="margin:4px 0 10px">Le ' + n(t.n) + ' ricerche raggruppate per argomento. «Chi domina» = i siti più spesso nei primi tre.</p>' + temi + '</div>' +
      '<div class="card"><h3>Quali pagine creare e quali migliorare</h3><div class="seg small cp-seg" id="cp-anv">' + [['migliorare', 'Da migliorare'], ['creare', 'Da creare'], ['non', 'Da non inseguire']].map(function (x) { return '<button data-av="' + x[0] + '"' + (anVista === x[0] ? ' class="on"' : '') + '>' + x[1] + ' (' + conta(x[0]) + ')</button>'; }).join('') + '</div>' + riass + az + '</div>';
  }
  $('#cp-an').addEventListener('click', function (e) { var b = e.target.closest('[data-av]'); if (b) { anVista = b.dataset.av; mostraAnalisi(); } });

  /* ---------- le ricerche che contano: dove usciamo, dove no, e il giro per rileggerle poche alla volta (31/12/2026) ---------- */
  var gVista = 'tutte', gAperta = '', gIncolla = null;
  var linkG = function (k) { return 'https://www.google.it/search?q=' + encodeURIComponent(k) + '&hl=it&gl=it'; };
  function giro() {
    return R.parole.filter(function (p) { return p.cat === cat && p.pag && p.storia && p.storia.length; }).map(function (p) {
      var o = p.storia[0], v = p.storia[1] || null, a = o.pos, b = v ? v.pos : null, stato = '';
      if (v) stato = a && !b ? 'su' : !a && b && b <= (o.letti || 20) ? 'giu' : a && b && a < b ? 'su' : a && b && a > b ? 'giu' : '';
      var sopra = []; if (p.serp) p.serp.org.forEach(function (x) { if (x.d !== R.dominio && sopra.indexOf(x.d) < 0 && (!a || x.p < a)) sopra.push(x.d); });
      return { p: p, k: p.k, vol: p.vol, giorno: o.giorno, pos: a, letti: o.letti || 20, primaG: v ? v.giorno : '', prima: b, stato: stato, sopra: sopra.slice(0, 3), mappa: !!(p.serp && (p.serp.nomi || []).some(function (x) { return /pan\.?door|pandoora/i.test(x); })) };
    });
  }
  /* testo copiato da una pagina di Google (Cmd+A, Cmd+C): una riga "https://sito.it › pagina" per ogni risultato */
  function leggiIncolla(t) {
    var L = String(t || '').split(/\r?\n/).map(function (x) { return x.trim(); }), org = [], su = [], giu = [], nomi = [], gruppo = 0, uno = 0, ai = false;
    L.forEach(function (x, i) {
      if (/^(AI Overview|Panoramica (dell'|creata dall'|con )?(IA|AI)|Overview (creata dall'|)AI)/i.test(x)) ai = true;
      if (/^Risultati sponsorizzati/i.test(x)) { gruppo = 1; return; }
      if (/^Nascondi (i )?risultati sponsorizzati|^Risultati web$|^Risultati locali$|^Le persone hanno chiesto/i.test(x)) { gruppo = 0; uno = 0; return; }
      if (/^(Sponsorizzat[oi]|Annuncio)$/i.test(x)) { uno = 1; return; }
      if (/^[1-5],\d\s*\(\d[\d.]*\)/.test(L[i + 1] || '') && x && !/^https?:/.test(x) && nomi.length < 4 && nomi.indexOf(x) < 0) nomi.push(x);
      var m = /^(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})(\s*(?:›|\/).*)?$/i.exec(x); if (!m || !/^https?:|›/.test(x)) return;
      var d = m[1].toLowerCase().replace(/^www\./, ''); if (/(^|\.)(google|gstatic|googleusercontent)\./.test(d)) return;
      if (gruppo || uno) { (org.length ? giu : su).push(d); uno = 0; return; }
      var seg = String(m[2] || '').split(/›|\//).map(function (y) { return y.trim(); }).filter(Boolean).pop() || '';
      org.push(d === R.dominio && /^[a-z0-9-]+$/.test(seg) ? d + '/' + seg + '/' : d);
    });
    return { org: org.slice(0, 20), su: su, giu: giu, nomi: nomi, ai: ai, mappa: nomi.length > 0, noi: org.map(function (x) { return x.split('/')[0]; }).indexOf(R.dominio) + 1 };
  }
  function mostraGiro() {
    var box = $('#cp-giro'), G = R ? giro() : [];
    if (!G.length) { // la funzione pd su Supabase è quella di prima: senza Deploy le letture nuove non si vedono
      box.innerHTML = R && !R.parole.some(function (p) { return p.pag !== undefined; }) ? '<div class="card" style="margin-bottom:14px"><h3>Dove usciamo e dove no</h3><p class="cp-tx">Le letture di Google del 31/12 ci sono, ma per vederle va aggiornata la funzione <b>pd</b> su Supabase: incollate il file <code>_supabase/2-edge-function-pd.ts</code> e premete Deploy. Fino ad allora qui sotto restano quelle vecchie.</p></div>' : ''; return;
    }
    var auto = autoL(R.lett), sett = settFa(), ult = G.reduce(function (m, x) { return x.giorno > m ? x.giorno : m; }, ''), dentro = G.filter(function (x) { return x.pos && x.pos <= 10; }), fuori = G.filter(function (x) { return !x.pos || x.pos > 10; }), nuove = G.filter(function (x) { return auto ? x.giorno >= sett : x.giorno === ult; });
    var su = nuove.filter(function (x) { return x.stato === 'su'; }), giu = nuove.filter(function (x) { return x.stato === 'giu'; });
    var V = { tutte: G, dentro: dentro, fuori: fuori, su: su, giu: giu }[gVista] || G;
    V = V.slice().sort(function (a, b) { return (b.giorno > a.giorno) - (b.giorno < a.giorno) || (a.pos || 99) - (b.pos || 99) || b.vol - a.vol; });
    var pz = function (pos, letti) { return '<span class="cp-pos ' + (pos ? (pos <= 3 ? 'a' : pos <= 10 ? 'b' : 'c') : '') + '">' + (pos ? pos + 'º' : 'fuori') + '</span>'; };
    var fr = function (x) { if (x.stato === 'su') return ' <small style="color:var(--good)">' + (x.prima ? '▲' + (x.prima - x.pos) : 'entrata') + '</small>'; if (x.stato === 'giu') return ' <small style="color:var(--bad)">' + (x.pos ? '▼' + (x.pos - x.prima) : 'uscita') + '</small>'; return ''; };
    var tab = V.length ? '<div class="table-wrap" style="max-height:560px"><table class="tbl cp-tab"><thead><tr><th>Ricerca</th><th class="num">Al mese</th><th>Adesso</th><th>Prima</th><th>Chi c\'è sopra di noi</th><th>La nostra pagina</th></tr></thead><tbody>' + V.map(function (x) {
      return '<tr><td><a target="_blank" rel="noopener" href="' + esc(linkG(x.k)) + '" title="Apri su Google"><b>' + esc(x.k) + '</b></a></td><td class="num" data-l="Al mese">' + (x.vol ? n(x.vol) : '<span class="muted">meno di 10</span>') + '</td><td data-l="Adesso">' + pz(x.pos) + fr(x) + (x.mappa ? ' <span class="cp-st a" title="Usciamo nella mappa di Google">mappa</span>' : '') + '<br><small class="muted">' + dg(x.giorno) + (!x.pos ? ' · primi ' + x.letti : '') + '</small></td><td data-l="Prima">' + (x.primaG ? pz(x.prima) + '<br><small class="muted">' + dg(x.primaG) + '</small>' : '<span class="muted">—</span>') + '</td><td class="small" data-l="Chi c\'è sopra di noi">' + (x.pos === 1 ? '<span class="cp-noi">nessuno</span>' : x.sopra.map(esc).join(', ')) + '</td><td class="small" data-l="La nostra pagina" style="word-break:break-all"><a target="_blank" rel="noopener" href="' + esc(x.p.pag) + '">' + esc(x.p.pag) + '</a></td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="muted">Nessuna.</p>';
    // prossime 5: quelle lette da almeno 4 giorni, prima le più vecchie e a parità le più cercate
    var pross = G.filter(function (x) { return (Date.now() - Date.parse(x.giorno + 'T12:00:00')) / 864e5 >= (auto ? 10 : 3.5); }).sort(function (a, b) { return (a.giorno > b.giorno) - (a.giorno < b.giorno) || b.vol - a.vol; }).slice(0, 5);
    var opz = '<option value="">Dove siamo?</option>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return '<option value="' + i + '">' + i + 'º</option>'; }).join('') + '<option value="0">non ci siamo</option>';
    var rl = pross.map(function (x) {
      var ap = gAperta === x.k, I = ap && gIncolla;
      return '<div class="cp-az"><div class="cp-h" style="margin:0"><b>' + esc(x.k) + '</b><span class="muted small">' + (x.vol ? n(x.vol) + ' al mese · ' : '') + 'letta il ' + dg(x.giorno) + ', ' + (x.pos ? x.pos + 'º posto' : 'fuori') + '</span><span class="sp"></span><a class="btn" target="_blank" rel="noopener" href="' + esc(linkG(x.k)) + '">Apri su Google</a><select class="cp-dove" data-gp="' + esc(x.k) + '" aria-label="La nostra posizione per ' + esc(x.k) + '">' + opz + '</select><button class="btn" data-gi="' + esc(x.k) + '" aria-expanded="' + ap + '">Incolla la pagina</button></div>' +
        (ap ? '<p>Nella pagina di Google premete Cmd+A e Cmd+C, poi incollate qui: leggo da solo chi c\'è, in che ordine, gli annunci e la mappa.</p><textarea id="cp-inc" rows="4" style="width:100%;margin-top:8px;background:var(--page);border:1px solid var(--line-2);border-radius:11px;padding:10px;color:inherit" placeholder="Incollate qui la pagina di Google"></textarea>' +
          (I ? (I.org.length >= 3 ? '<p>Letti <b>' + I.org.length + '</b> risultati: ' + I.org.slice(0, 5).map(function (d) { return esc(d.split('/')[0]); }).join(', ') + '… Noi: <b>' + (I.noi ? I.noi + 'º' : 'fuori') + '</b>' + (I.su.length + I.giu.length ? ' · annunci: ' + (I.su.length + I.giu.length) : '') + (I.nomi.length ? ' · nella mappa: ' + I.nomi.map(esc).join(', ') : '') + '.</p><div class="cp-ib"><button class="btn" data-gs="' + esc(x.k) + '">Salva questa lettura</button></div>' : '<p style="color:var(--bad)">Non trovo i risultati in questo testo: copiate tutta la pagina dei risultati di Google.</p>') : '') : '') + '</div>';
    }).join('');
    box.innerHTML = '<div class="card" style="margin-bottom:14px"><h3>Dove usciamo e dove no <span class="muted" style="font-weight:400">· ultima lettura ' + dg(ult) + '</span></h3>' +
      '<p class="small muted" style="margin:4px 0 0;max-width:110ch">Le ' + G.length + ' ricerche che contano di più per ' + (cat === 'porte' ? 'le porte' : 'i pannelli') + ', con la nostra pagina per ognuna. ' + (auto ? 'Si rileggono da sole, ognuna ' + ogniL(R.lett.strette ? R.lett.giorni : R.lett.giorni / 3) + ': negli ultimi 7 giorni ' + nuove.length + '.' : 'Si rileggono poche alla volta, perché dopo qualche decina di seguito Google si ferma. Il ' + dg(ult) + ' ne sono state rilette ' + nuove.length + (nuove.length < G.length ? '; le altre hanno la data della loro ultima lettura' : '') + '.') + '</p>' +
      '<div class="mini-kpi cp-k">' + [[dentro.length + ' su ' + G.length, 'in prima pagina', G.filter(function (x) { return x.pos && x.pos <= 3; }).length + ' nei primi tre'], [su.length, 'salite o entrate', auto ? 'rispetto alla lettura prima' : 'nell\'ultima lettura'], [giu.length, 'scese o uscite', auto ? 'rispetto alla lettura prima' : 'nell\'ultima lettura'], [fuori.length, 'dove non usciamo', 'sono quelle da spingere']].map(function (k) { return '<div><b>' + k[0] + '</b><span>' + k[1] + '</span><span class="muted" style="opacity:.75">' + k[2] + '</span></div>'; }).join('') + '</div>' +
      '<div class="seg small cp-seg" style="margin-top:14px">' + [['tutte', 'Tutte', G], ['dentro', 'Dove usciamo', dentro], ['fuori', 'Dove non usciamo', fuori], ['su', 'Salite', su], ['giu', 'Scese', giu]].map(function (x) { return '<button data-gv="' + x[0] + '"' + (gVista === x[0] ? ' class="on"' : '') + '>' + x[1] + ' (' + x[2].length + ')</button>'; }).join('') + '</div>' + tab +
      '<h3 style="margin:20px 0 4px;font-size:16px">' + (pross.length ? 'Da rileggere adesso' : auto ? 'Si rileggono da sole' : 'Tutte rilette da poco') + '</h3><p class="small muted" style="margin:0 0 4px;max-width:110ch">' + (pross.length ? 'Le più vecchie, cinque per volta. Aprite la ricerca, guardate a che posto siamo e sceglietelo dal menu: si salva subito. Se incollate la pagina intera si aggiornano anche i concorrenti e «Chi si vede di più». Dopo cinque aspettate almeno un\'ora.' : auto ? 'Non dovete fare niente. Se per dieci giorni una non si riesce a leggere, compare qui per rileggerla a mano.' : 'Le prossime compaiono qui quando la loro lettura avrà quattro giorni: prima le posizioni cambiano poco.') + '</p>' + rl + '</div>';
  }
  function salvaGiro(k, r) {
    var c = { righe: {} }; c.righe[k] = r; msg('Salvo…');
    api('comp_importa', true, c).then(function (j) { if (!j.ok) throw new Error(j.errore || 'Non salvata.'); R = j; gAperta = ''; gIncolla = null; msg(j.avviso || '«' + k + '» aggiornata.', !!j.avviso); disegna(); }).catch(function (e) { if (e.message !== 'accesso') msg(/azione|sconosciut|previst/i.test(e.message) ? 'Per salvare le letture serve prima il Deploy della funzione pd aggiornata.' : e.message, true); });
  }
  $('#cp-giro').addEventListener('click', function (e) {
    var b = e.target.closest('[data-gv]'); if (b) { gVista = b.dataset.gv; mostraGiro(); return; }
    b = e.target.closest('[data-gi]'); if (b) { gAperta = gAperta === b.dataset.gi ? '' : b.dataset.gi; gIncolla = null; mostraGiro(); var t = $('#cp-inc'); if (t) t.focus(); return; }
    b = e.target.closest('[data-gs]'); if (b && gIncolla) salvaGiro(b.dataset.gs, [gIncolla.org.join(' '), gIncolla.su.join(' '), gIncolla.giu.join(' '), [gIncolla.ai && 'ai', gIncolla.mappa && 'mappa'].filter(Boolean).join(' '), gIncolla.nomi.join(' | ')]);
  });
  $('#cp-giro').addEventListener('change', function (e) { var x = e.target.closest('[data-gp]'); if (x && x.value !== '') salvaGiro(x.dataset.gp, +x.value); });
  $('#cp-giro').addEventListener('input', function (e) { if (e.target.id !== 'cp-inc' || e.target.value.length < 200) return; gIncolla = leggiIncolla(e.target.value); mostraGiro(); });

  /* ---------- altri paesi (23/12/2026): rilevazione di Google + Search Console di quel paese ---------- */
  function barraPaese() {
    var est = paese !== 'it';
    $$('#cp-paesi button').forEach(function (b) { b.classList.toggle('on', b.dataset.p === paese); b.setAttribute('aria-pressed', b.dataset.p === paese); });
    $$('#cp-bar .cp-c').forEach(function (b) { b.classList.toggle('on', b.dataset.c === cat); });
    $('#cp-it').hidden = est; $('#cp-est').hidden = !est; $('#cp-agg').style.display = est ? 'none' : ''; $('#cp-zona').style.display = est ? 'none' : '';
    if (est) $('#cp-quando').textContent = '';
  }
  var P = null, PR = {};   // presenza del paese scelto, presenza di ogni paese
  var nomeP = function () { return paese === 'it' ? 'Italia' : E[paese] ? E[paese].inventario.nome : ''; };
  function svuotaEstero() { ['#cp-ep', '#cp-eq', '#cp-ei', '#cp-ea'].forEach(function (k) { $(k).innerHTML = ''; }); }
  function caricaEstero(a, corpo) {
    var p = paese; if (!E[p]) { svuotaEstero(); $('#cp-ep').innerHTML = '<div class="card empty">Carico i dati di Google… la prima volta ci vuole qualche secondo.</div>'; }
    return api((a || 'comp_paese') + '&paese=' + p, !!a, corpo).then(function (r) {
      if (!r.ok) throw new Error(r.errore === 'azione' || /non previsto/.test(r.errore || '') ? 'vecchia' : r.errore || 'Dati non disponibili.');
      if (r.paese !== p || !r.inventario) throw new Error('vecchia');
      E[p] = r; PR[p] = r.presenza; if (paese === p) mostraEstero();
    }).catch(function (e) {
      if (e.message === 'accesso' || paese !== p) return;
      if (E[p]) { mostraEstero(); msg(e.message, true); return; }
      svuotaEstero(); $('#cp-ep').innerHTML = '<div class="card"><h3>Dati non ancora disponibili</h3><p class="cp-tx">' + (e.message === 'vecchia' ? 'Per vedere questo paese va aggiornata la funzione <b>pd</b> su Supabase: incollate il file <code>_supabase/2-edge-function-pd.ts</code> e premete Deploy.' : esc(e.message)) + '</p></div>';
    });
  }
  var kpiE = function (l) { return '<div class="mini-kpi cp-k">' + l.map(function (k) { return '<div><b>' + k[0] + '</b><span>' + k[1] + '</span><span class="muted" style="opacity:.75">' + k[2] + '</span></div>'; }).join('') + '</div>'; };
  var mossa = function (p) { return p ? '<span class="cp-pos ' + (p <= 3.5 ? 'a' : p <= 10.5 ? 'b' : 'c') + '">' + N1.format(p) + '</span>' : '<span class="muted">—</span>'; };
  // il Pianificatore di Google dà quasi sempre una fascia, non un numero
  var FASCE = { 50: '10–100', 500: '100–1.000', 5000: '1.000–10.000', 50000: '10.000–100.000' };
  var volE = function (v) { return v == null ? '<span class="muted">fuori lista</span>' : !v ? '<span class="muted">non noto</span>' : FASCE[v] || n(v); };
  var linkE = function (u) { return '<a target="_blank" rel="noopener" href="https://' + esc(E[paese].dominio + u) + '">' + esc(u) + '</a>'; };
  function mostraEstero() { barraPaese(); if (!E[paese]) return; P = E[paese].presenza; mostraPres(); mostraTemiE(); mostraInv(); mostraAltro(); }

  /* ---------- argomenti: come siamo messi e cosa fare ---------- */
  function mostraTemiE() {
    var I = E[paese].inventario, T = I.temi.filter(function (t) { return t.cat === cat; }), ord = { Alta: 0, Media: 1, Bassa: 2 };
    T = T.slice().sort(function (a, b) { return ord[a.prio] - ord[b.prio] || b.vol - a.vol; });
    var conta = function (f) { return T.filter(f).length; }, manca = T.filter(function (t) { return t.stato === 'Pagina mancante'; }), nuove = T.filter(function (t) { return t.nuova; });
    var parole = I.parole.filter(function (w) { return I.temi[w.i].cat === cat; }), viste = parole.filter(function (w) { return w.viste; });
    $('#cp-eq').innerHTML = '<div class="card"><h3>Argomenti: cosa migliorare, cosa manca <span class="muted" style="font-weight:400">· ' + (cat === 'porte' ? 'porte per interni' : 'pannelli tamburati') + ' · ' + esc(I.nome) + '</span></h3>' +
      '<p class="small muted" style="margin:4px 0 0">' + (I.da ? 'Search Console dal ' + dg(I.da) + ' al ' + dg(I.a) + ', solo ' + esc(I.nome) + '. ' : '') + 'In alto quello che conviene fare prima. Cliccate una riga per i dettagli.</p>' +
      kpiE([[n(T.length), 'argomenti', n(parole.length) + ' parole seguite'], [n(viste.length), 'parole in cui usciamo', n(viste.filter(function (w) { return w.pos <= 10.5; }).length) + ' in prima pagina'], [n(conta(function (t) { return t.stato === 'A un passo'; })), 'argomenti a un passo', 'tra il 4º e il 20º posto: rendono prima'], [n(manca.length), 'pagine mancanti', manca.length ? esc(manca.map(function (t) { return t.n; }).join(', ')) : 'ogni argomento ha la sua pagina'], [n(nuove.length), 'pagine nuove', nuove.length ? 'create il ' + dg(nuove[0].nuova) : '—']]) +
      '<div class="table-wrap" style="margin-top:14px"><table class="tbl cp-tab"><thead><tr><th>Argomento</th><th>Come siamo messi</th><th>Priorità</th><th>Parola più cercata, al mese</th><th>Posizione media</th><th class="num">Volte visti</th><th class="num">Clic</th><th>Pagina giusta</th></tr></thead><tbody>' +
      T.map(function (t) {
        var k = 't:' + t.i, ap = aperte === k, W = I.parole.filter(function (w) { return w.i === t.i; });
        var su = W.filter(function (w) { return w.viste; }).sort(function (a, b) { return b.viste - a.viste; }).slice(0, 10), no = W.filter(function (w) { return !w.viste; }).sort(function (a, b) { return (b.v || 0) - (a.v || 0); }).slice(0, 10);
        return '<tr class="cp-r" data-e="' + k + '" tabindex="0" aria-expanded="' + ap + '"><td><b>' + esc(t.n) + '</b></td><td><span class="cp-st ' + t.col + '">' + esc(t.stato) + '</span></td><td><span class="cp-pr ' + t.prio + '" style="margin:0">' + t.prio + '</span></td><td>' + volE(t.vol) + '</td><td>' + mossa(t.pos) + '</td><td class="num">' + n(t.viste) + '</td><td class="num">' + n(t.clic) + '</td><td class="small" style="word-break:break-all">' + (t.pag ? linkE(t.pag) : '<span class="muted">nessuna</span>') + '</td></tr>' +
          (ap ? '<tr><td colspan="8"><div class="cp-fare" style="white-space:normal;max-width:100ch;line-height:1.6;margin:0 0 10px"><b>Cosa fare</b><ul style="margin:4px 0 0;padding-left:20px">' + t.fare.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div><div class="cp-d">' +
            '<div><b>Dove usciamo già</b><ol>' + (su.map(function (w) { return '<li>' + esc(w.q) + ' <span class="muted">' + N1.format(w.pos) + 'º · visti ' + n(w.viste) + '</span></li>'; }).join('') || '<li class="muted">da nessuna parte, per ora</li>') + '</ol></div>' +
            '<div><b>Le più cercate dove non usciamo</b><ol>' + (no.map(function (w) { return '<li>' + esc(w.q) + ' <span class="muted">' + (w.v ? volE(w.v) : '') + '</span></li>'; }).join('') || '<li class="muted">nessuna</li>') + '</ol></div>' +
            '<div><b>Nostre pagine che escono</b><ol>' + (t.pagine.map(function (p) { return '<li style="word-break:break-all">' + linkE(p.u) + ' <span class="muted">' + N1.format(p.pos) + 'º · visti ' + n(p.viste) + '</span></li>'; }).join('') || '<li class="muted">nessuna</li>') + '</ol></div></div></td></tr>' : '');
      }).join('') + '</tbody></table></div></div>';
  }

  /* ---------- inventario delle parole ---------- */
  var FILTRI = [['tutte', 'Tutte'], ['si', 'Usciamo'], ['vicine', 'Vicine (4º–20º)'], ['no', 'Non usciamo'], ['nuove', 'Trovate da Google']], filtroE = 'tutte', cercaE = '', limE = 60;
  function mostraInv() {
    var I = E[paese].inventario;
    $('#cp-ei').innerHTML = '<div class="card"><div class="cp-h"><h3>Inventario delle parole ' + esc(I.lingua) + '</h3><span class="sp"></span><input type="search" id="cp-ec" aria-label="Cerca nell\'inventario" placeholder="Cerca una parola…" value="' + esc(cercaE) + '"></div>' +
      '<p class="small muted" style="margin:0 0 10px">Parole del Pianificatore di Google Ads, controllate ogni ora con Search Console. «Non usciamo» = in 90 giorni Google non ci ha mostrato, o così poco che non lo dice.</p>' +
      '<div class="seg small cp-seg" id="cp-ef">' + FILTRI.map(function (f) { return '<button data-f="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div><div id="cp-er"></div></div>';
    $('#cp-ec').oninput = function () { cercaE = this.value.trim().toLowerCase(); limE = 60; righeInv(); };
    $$('#cp-ef button').forEach(function (b) { b.onclick = function () { filtroE = b.dataset.f; limE = 60; righeInv(); }; });
    righeInv();
  }
  function righeInv() {
    var I = E[paese].inventario, F = { tutte: function () { return true; }, si: function (w) { return w.viste; }, vicine: function (w) { return w.viste && w.pos > 3.5 && w.pos <= 20.5; }, no: function (w) { return !w.viste; }, nuove: function (w) { return w.nuova; } };
    var piano = function (x) { return x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }, c = piano(cercaE);
    var L = I.parole.filter(function (w) { return I.temi[w.i].cat === cat && (!c || piano(w.q).indexOf(c) >= 0 || piano(I.temi[w.i].n).indexOf(c) >= 0); });
    $$('#cp-ef button').forEach(function (b) { var k = b.dataset.f; b.classList.toggle('on', k === filtroE); b.setAttribute('aria-pressed', k === filtroE); b.textContent = FILTRI.filter(function (f) { return f[0] === k; })[0][1] + ' ' + n(L.filter(F[k]).length); });
    var V = L.filter(F[filtroE]).sort(function (a, b) { return filtroE === 'tutte' || filtroE === 'no' ? (b.v || 0) - (a.v || 0) || b.viste - a.viste : b.viste - a.viste || (b.v || 0) - (a.v || 0); });
    $('#cp-er').innerHTML = !V.length ? '<p class="muted small">Nessuna parola.</p>' : '<div class="table-wrap cp-lg"><table class="tbl cp-tab"><thead><tr><th>Parola</th><th>Argomento</th><th>Cercata al mese</th><th>Posizione, 90 giorni</th><th>Ultimi 3 giorni</th><th class="num">Volte visti</th><th class="num">Clic</th><th>Nostra pagina che esce</th></tr></thead><tbody>' +
      V.slice(0, limE).map(function (w) { return '<tr><td><b>' + esc(w.q) + '</b></td><td class="small">' + esc(I.temi[w.i].n) + '</td><td>' + volE(w.v) + '</td><td>' + mossa(w.pos) + '</td><td>' + mossa(w.ora) + '</td><td class="num">' + n(w.viste) + '</td><td class="num">' + n(w.clic) + '</td><td class="small" style="word-break:break-all">' + (w.pag ? linkE(w.pag) : '<span class="muted">—</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      (V.length > limE ? '<button class="ghost" id="cp-em" style="margin-top:8px">Mostrane altre (' + n(V.length - limE) + ')</button>' : '');
    var b = $('#cp-em'); if (b) b.onclick = function () { limE += 200; righeInv(); };
  }

  /* ---------- chi si vede di più e ricerca per ricerca, dalle letture di ogni ora (01/01/2027) ---------- */
  function lettE() {
    var X = E[paese], Q = X.letture, I = X.inventario, noi = X.dominio, W = Q.parole.filter(function (w) { return w.cat === cat; }), L = W.filter(function (w) { return w.serp; });
    var h = '<div class="card"><h3>Chi si vede di più <span class="muted" style="font-weight:400">· ' + (cat === 'porte' ? 'porte per interni' : 'pannelli tamburati') + ' · ' + esc(I.nome) + '</span></h3><p class="small muted" style="margin:4px 0 10px">In quante ricerche ogni sito è in prima pagina su Google. Abbiamo scelto ' + n(W.length) + ' ricerche ' + esc(I.lingua) + ', le più cercate di ogni argomento' + (paese === 'de' ? ', lette come da un computer in Germania' : '') + '. Passate sopra un nome per vedere quali. Verde: noi.</p>' + statoLett(Q.stato);
    if (!L.length) return h + '<p class="cp-tx">' + (autoL(Q.stato) ? 'Le prime letture arrivano entro due giorni.' : 'Non ne è stata ancora letta nessuna.') + '</p></div>';
    var siti = function (w) { return w.serp.org.slice(0, 10).map(function (o) { return o.d; }); }, posto = function (l) { return l.slice(0, 10).indexOf(noi) + 1; }, con = {};
    L.forEach(function (w) { siti(w).forEach(function (d, i, a) { if (a.indexOf(d) !== i) return; var c = con[d] = con[d] || { d: d, k: [], t3: 0, best: 99 }; c.k.push(w.k); if (i < 3) c.t3++; if (i + 1 < c.best) c.best = i + 1; }); });
    var chi = Object.keys(con).map(function (d) { return con[d]; }).sort(function (a, b) { return b.k.length - a.k.length || b.t3 - a.t3; }), mostra = chi.slice(0, 30), mx = chi[0].k.length, nostro = con[noi];
    if (nostro && mostra.indexOf(nostro) < 0) mostra.push(nostro);
    h += freschi(L.map(function (w) { return w.serp.giorno; })) + kpiE([[n(L.length), 'ricerche lette', W.length > L.length ? 'su ' + n(W.length) + ' scelte' : 'tutte quelle scelte'], [n(nostro ? nostro.k.length : 0), 'con noi in prima pagina', nostro ? n(nostro.t3) + ' nei primi tre' : 'nessuna, per ora'], [n(L.filter(function (w) { return w.serp.su.length; }).length), 'con annunci sopra i risultati', 'qualcuno paga per starci']].concat(L.some(function (w) { return w.serp.ai; }) ? [[n(L.filter(function (w) { return w.serp.ai; }).length), 'con la risposta AI', 'quando la lettura lo dice']] : [])) + '<div style="height:12px"></div>' +
      chiMosso(L.filter(function (w) { return w.prec; }).map(function (w) { return [siti(w), w.prec.org]; }), noi) +
      '<div class="cp-vl">' + mostra.map(function (c) { return '<div class="cp-v' + (c.d === noi ? ' noi' : '') + '" title="' + esc(c.d + ' — migliore posizione ' + c.best + 'ª · ' + c.k.join(', ')) + '"><span><em>' + (chi.indexOf(c) + 1) + '</em> ' + esc(c.d) + '</span><i style="width:' + (c.k.length / mx * 100).toFixed(1) + '%"></i><b>' + c.k.length + '<small>' + c.t3 + ' nei primi 3</small></b></div>'; }).join('') + (nostro ? '' : '<div class="cp-v noi"><span>' + esc(noi) + '</span><i style="width:0"></i><b>0</b></div>') + '</div></div>';
    var dom = function (o) { var t = o.d === noi ? esc(o.d) + ' (noi)' : esc(o.d), c = o.d === noi ? ' class="cp-noi"' : ''; return /^https?:\/\//.test(o.u) ? '<a' + c + ' target="_blank" rel="noopener" href="' + esc(o.u) + '">' + t + '</a>' : '<span' + c + '>' + t + '</span>'; };
    return h + '<div class="card"><h3>Ricerca per ricerca</h3><p class="small muted" style="margin:4px 0 10px">Cliccate una ricerca per vedere tutta la prima pagina.</p><div class="table-wrap cp-lg"><table class="tbl cp-tab"><thead><tr><th>Ricerca</th><th>Al mese</th><th>Noi</th><th>Primi tre competitor</th><th class="num">Annunci sopra</th><th>Letta il</th></tr></thead><tbody>' +
      L.slice().sort(function (a, b) { return (b.vol || 0) - (a.vol || 0); }).map(function (w) {
        var k = 'l:' + w.k, ap = aperte === k, s = w.serp, l = siti(w), p = posto(l), v = w.prec ? posto(w.prec.org) : null;
        var di = v == null || p === v ? '' : p && !v ? ' <small style="color:var(--good)">nuova</small>' : !p ? ' <small style="color:var(--bad)">uscita</small>' : ' <small style="color:var(--' + (v > p ? 'good' : 'bad') + ')">' + (v > p ? '▲' : '▼') + Math.abs(v - p) + '</small>';
        return '<tr class="cp-r" data-e="' + esc(k) + '" tabindex="0" aria-expanded="' + ap + '"><td><b>' + esc(w.k) + '</b></td><td>' + volE(w.vol) + '</td><td><span class="cp-pos ' + (p ? (p <= 3 ? 'a' : 'b') : '') + '">' + (p ? p + 'º' : 'fuori') + '</span>' + di + '</td><td>' + l.filter(function (d, i) { return d !== noi && l.indexOf(d) === i; }).slice(0, 3).map(esc).join(', ') + '</td><td class="num">' + (s.su.length || '<span class="muted">0</span>') + '</td><td class="small muted">' + dg(s.giorno) + (s.fonte === 'mano' ? ' (a mano)' : '') + '</td></tr>' +
          (ap ? '<tr><td colspan="6"><div class="cp-d"><div><b>Prima pagina di Google</b><ol>' + s.org.slice(0, 10).map(function (o) { return '<li>' + dom(o) + '</li>'; }).join('') + '</ol></div><div><b>Chi paga un annuncio</b><br>Sopra i risultati: ' + (s.su.map(esc).join(', ') || 'nessuno') + '<br>In fondo: ' + (s.giu.map(esc).join(', ') || 'nessuno') + '</div><div><b>Altro in pagina</b><br>' + altroL(s) + '</div></div></td></tr>' : '');
      }).join('') + '</tbody></table></div></div>';
  }

  /* ---------- pagine viste e concorrenti letti su Google ---------- */
  function mostraAltro() {
    var X = E[paese], I = X.inventario, D = X.dati, noi = X.dominio, h = X.letture ? lettE() : '';
    if (I.pagine.length) h += '<div class="card"><h3>Le nostre pagine viste in ' + esc(I.nome) + '</h3><p class="small muted" style="margin:4px 0 10px">Tutte le pagine del sito, in 90 giorni, anche per ricerche che Google tiene nascoste.</p><div class="table-wrap cp-lg"><table class="tbl cp-tab"><thead><tr><th>Pagina</th><th>Posizione media</th><th class="num">Volte visti</th><th class="num">Clic</th></tr></thead><tbody>' + I.pagine.slice(0, 40).map(function (p) { return '<tr><td style="word-break:break-all">' + linkE(p.u) + '</td><td>' + mossa(p.pos) + '</td><td class="num">' + n(p.viste) + '</td><td class="num">' + n(p.clic) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
    if (!D && X.letture) { $('#cp-ea').innerHTML = h; return; }
    if (!D) { $('#cp-ea').innerHTML = h + '<div class="card"><h3>Concorrenti</h3><p class="cp-tx">Per ' + esc(I.nome) + ' non abbiamo ancora letto le pagine di Google, quindi qui i concorrenti mancano. Search Console dice solo dove siamo noi.</p></div>'; return; }
    var t = D.tot[cat], pc = function (a) { return Math.round(a / t.n * 100) + '% delle ricerche'; };
    h += '<div class="card"><h3>Concorrenti' + (t.n ? ': Google letto a mano il ' + dg(D.giorno) : '') + '</h3>';
    if (t.n) h += '<p class="small muted" style="margin:4px 0 0">' + esc(D.fonte) + '</p>' + kpiE([[n(t.n), 'ricerche lette', 'altre ' + n(t.da_leggere) + ' in lista'], [n(t.top3), 'nei primi tre', pc(t.top3)], [n(t.top10), 'in prima pagina', pc(t.top10)], [n(t.top20), 'nelle prime due pagine', t.solo1 ? 'per ' + n(t.solo1) + ' letta solo la prima' : pc(t.top20)], [n(t.ai), 'con la risposta AI', 'riassunto di Google sopra i risultati']]);
    else h += '<p class="cp-tx">Le <b>' + n(t.da_leggere) + ' ricerche</b> di questa lista non sono ancora state lette su Google: i concorrenti qui mancano.</p>';
    h += '</div>';
    // argomenti letti a mano, pagine da fare
    var st = { 'Forti': 'a', 'In prima pagina': 'b', 'A un passo': 'c', 'Lontani': 'd' }, STC = { 'fatto': 'a', 'in parte': 'b', 'in attesa': 'c', 'da fare': 'd', 'da fare voi': 'd' };
    if (D.temi[cat].length) h += '<div class="card"><h3>Chi domina, argomento per argomento</h3><p class="small muted" style="margin:4px 0 10px">«Chi domina» = i siti più spesso nei primi tre.</p><div class="table-wrap"><table class="tbl cp-tab"><thead><tr><th>Argomento</th><th>Come siamo messi</th><th class="num">Ricerche</th><th class="num">Cercato al mese</th><th class="num">Primi 3</th><th class="num">Primi 10</th><th class="num">Primi 20</th><th>Chi domina</th><th>Nostre pagine che escono</th></tr></thead><tbody>' +
      D.temi[cat].map(function (x) { return '<tr><td><b>' + esc(x.n) + '</b></td><td><span class="cp-st ' + st[x.stato] + '">' + esc(x.stato) + '</span></td><td class="num">' + x.ric + '</td><td class="num">' + (x.vol ? n(x.vol) : '<span class="muted">—</span>') + '</td><td class="num">' + x.top3 + '</td><td class="num">' + x.top10 + '</td><td class="num">' + x.top20 + '</td><td class="small">' + x.leader.map(esc).join(', ') + '</td><td class="small" style="word-break:break-all">' + (x.pagine.map(esc).join(', ') || '<span class="muted">nessuna</span>') + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
    var sta = function (x) { return x.stato ? '<p style="margin-top:8px"><span class="cp-st ' + (STC[x.stato] || 'c') + '">' + esc(x.stato.charAt(0).toUpperCase() + x.stato.slice(1)) + '</span> ' + esc(x.nota || '') + '</p>' : ''; };
    var rk = function (r) { return typeof r === 'string' ? esc(r) : esc(r[0]) + ' <span class="muted">' + (r[1] ? r[1] + 'º' : 'fuori') + (r[2] ? ' · ' + n(r[2]) + '/mese' : '') + '</span>'; };
    var solo = function (k) { return D[k].filter(function (x) { return x.cat === cat; }); }, az = '';
    if (solo('migliorare').length) az += '<h3 style="margin-top:14px">Da migliorare</h3>' + solo('migliorare').map(function (x) { return '<div class="cp-az"><h4><span class="cp-pr ' + x.prio + '">' + x.prio + '</span><code>' + esc(x.pag) + '</code></h4><ul>' + x.ricerche.map(function (r) { return '<li>' + rk(r) + '</li>'; }).join('') + '</ul><p>' + esc(x.cosa) + '</p>' + sta(x) + '</div>'; }).join('');
    if (solo('creare').length) az += '<h3 style="margin-top:14px">Da creare</h3>' + solo('creare').map(function (x) { return '<div class="cp-az"><h4><span class="cp-pr ' + x.prio + '">' + x.prio + '</span>' + esc(x.titolo) + ' <code class="muted">' + esc(x.pag) + '</code></h4><ul>' + x.ricerche.map(function (r) { return '<li>' + rk(r) + '</li>'; }).join('') + '</ul><p>' + esc(x.perche) + '</p>' + sta(x) + '</div>'; }).join('');
    if (solo('non').length) az += '<h3 style="margin-top:14px">Da non inseguire</h3>' + solo('non').map(function (x) { return '<div class="cp-az"><h4>' + esc(x.ricerche) + '</h4><p>' + esc(x.perche) + '</p></div>'; }).join('');
    if (az) h += '<div class="card"><h3>Pagine e lavori</h3>' + az + '</div>';
    // ricerca per ricerca, chi si vede di più
    var LP = X.letture ? [] : D.parole.filter(function (p) { return p.cat === cat; });   // con le letture di ogni ora c'è già lettE()
    if (LP.length) {
      var con = {};
      var righe = LP.slice().sort(function (a, b) { return (b.vol || 0) - (a.vol || 0); }).map(function (p) {
        var o = p.o.split(' ').map(function (s) { var j = s.indexOf('/'); return { d: j < 0 ? s : s.slice(0, j), u: j < 0 ? '' : 'https://' + s }; }), ds = o.map(function (x) { return x.d; }), pos = ds.indexOf(noi) + 1, unici = ds.filter(function (d, i) { return ds.indexOf(d) === i; }), ap = aperte === p.k;
        unici.forEach(function (d) { var c = con[d] = con[d] || { d: d, n: 0, t3: 0 }, i = ds.indexOf(d); if (i < 10) c.n++; if (i < 3) c.t3++; });
        return '<tr class="cp-r" data-e="' + esc(p.k) + '" tabindex="0" aria-expanded="' + ap + '"><td><b>' + esc(p.k) + '</b></td><td class="num">' + (p.vol ? n(p.vol) : '<span class="muted">—</span>') + '</td><td><span class="cp-pos ' + (pos ? (pos <= 3 ? 'a' : pos <= 10 ? 'b' : 'c') : '') + '">' + (pos ? pos + 'º' : 'fuori') + '</span></td><td>' + unici.filter(function (d) { return d !== noi; }).slice(0, 3).map(esc).join(', ') + '</td></tr>' +
          (ap ? '<tr><td colspan="4"><div class="cp-d"><div><b>' + (p.pag2 ? 'Prime due pagine di Google' : 'Prima pagina di Google') + '</b><ol>' + o.map(function (x) { return '<li>' + (x.d === noi ? '<a class="cp-noi" target="_blank" rel="noopener" href="' + esc(x.u) + '">' + esc(x.d) + ' (noi)</a>' : esc(x.d)) + '</li>'; }).join('') + '</ol></div><div><b>Domande che Google mostra</b><ul style="margin:6px 0 0;padding-left:20px;line-height:1.7">' + (p.dom.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') || '<li class="muted">nessuna</li>') + '</ul></div></div></td></tr>' : '');
      }).join('');
      var chi = Object.keys(con).map(function (d) { return con[d]; }).filter(function (c) { return c.n; }).sort(function (a, b) { return b.n - a.n || b.t3 - a.t3; }).slice(0, 20), mx = chi.length ? chi[0].n : 1;
      h += '<div class="card"><h3>Ricerca per ricerca</h3><p class="small muted" style="margin:4px 0 10px">Cliccate una ricerca per vedere tutti i siti.</p><div class="table-wrap"><table class="tbl cp-tab"><thead><tr><th>Ricerca</th><th class="num">Al mese</th><th>Noi</th><th>Primi tre competitor</th></tr></thead><tbody>' + righe + '</tbody></table></div></div>' +
        '<div class="card"><h3>Chi si vede di più</h3><p class="small muted" style="margin:4px 0 10px">In quante ricerche su ' + LP.length + ' ogni sito è in prima pagina.</p>' + chi.map(function (c, i) { return '<div class="cp-v' + (c.d === noi ? ' noi' : '') + '"><span><em>' + (i + 1) + '</em> ' + esc(c.d) + '</span><i style="width:' + (c.n / mx * 100).toFixed(1) + '%"></i><b>' + c.n + '<small>' + c.t3 + ' nei primi 3</small></b></div>'; }).join('') + '</div>';
    }
    $('#cp-ea').innerHTML = h;
  }
  function vaiPaese(p) {
    paese = p; aperte = ''; limE = 60; cercaE = ''; cerca = ''; tutte = false; try { localStorage.setItem('pdlive_comp_paese', p); } catch (x) {}
    msg(''); barraPaese(); idN = 6; idAperta = ''; if (ID[p]) mostraIdee(); else caricaIdee();
    svuotaEstero(); P = PR[p] || null; if (p === 'it') { if (R) { disegna(); mostraPres(); mostraQuad(); } } else { $('#cp-pres').innerHTML = ''; if (E[p]) mostraEstero(); else caricaEstero(); }
  }
  $('#cp-paesi').addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b && b.dataset.p !== paese) vaiPaese(b.dataset.p); });
  function apriE(e) { var t = e.target.closest('[data-e]'); if (!t || e.target.closest('a')) return; aperte = aperte === t.dataset.e ? '' : t.dataset.e; mostraTemiE(); mostraAltro(); var x = $$('#cp-est [data-e]').filter(function (y) { return y.dataset.e === t.dataset.e; })[0]; if (x) x.focus({ preventScroll: true }); }
  $('#cp-est').addEventListener('click', apriE);
  $('#cp-est').addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.e) { e.preventDefault(); apriE(e); } });
  barraPaese();

  function disegna() {
    mostraGiro(); mostraAnalisi();
    $$('#cp-bar .cp-c').forEach(function (b) { b.classList.toggle('on', b.dataset.c === cat); });
    $('#cp-zona').hidden = cat !== 'porte';
    var T = conti(), nome = cat === 'porte' ? 'porte per interni' : 'pannelli tamburati', corpo = $('#cp-corpo');
    if (!T.n) { corpo.innerHTML = '<div class="card empty">Ancora nessuna rilevazione.</div>'; barraPaese(); return; }
    var iNoi = T.vis.map(function (x) { return x.d; }).indexOf(R.dominio), qNoi = iNoi >= 0 ? T.vis[iNoi].q : 0, primo = T.vis.filter(function (x) { return x.d !== R.dominio; })[0];
    var ult = T.righe.map(function (r) { return r.p.noi ? r.p.noi.giorno : r.p.serp.giorno; }).sort(), aMano = T.righe.every(function (r) { return r.p.serp.fonte === 'mano'; });
    $('#cp-quando').textContent = 'Google letto il ' + dg(ult[ult.length - 1]) + (aMano ? ' (a mano)' : '') + (autoL(R.lett) ? ' · ' + quanteL(R.lett) : '');
    barraPaese();
    $('#cp-agg').disabled = !R.chiave; $('#cp-agg').title = R.chiave ? '' : 'Serve la chiave di Bright Data in Supabase: passaggi nella guida';

    var pct = Math.round(T.qa * 100), frasi = [];
    if (T.livello === 'poco') frasi.push('Sui <b>' + nome + '</b> non fare pubblicità ci toglie <b>poco</b>: solo il ' + pct + '% delle ricerche ha annunci sopra i risultati. Siamo nei primi tre posti in <b>' + T.top3 + ' ricerche su ' + T.n + '</b>.');
    else {
      frasi.push('Sulle ricerche di <b>' + nome + '</b> il ' + pct + '% del volume ha annunci <b>sopra</b> i risultati normali: circa <b>' + n(T.suAnnunci) + ' clic al mese</b> vanno a chi paga.');
      frasi.push(T.prima ? 'Siamo in prima pagina in <b>' + T.prima + ' ricerche su ' + T.n + '</b>, nei primi tre posti in ' + T.top3 + (T.top20 > T.prima ? ', in seconda pagina in altre ' + (T.top20 - T.prima) : '') + '.' : 'Noi <b>non siamo in prima pagina in nessuna</b> delle ' + T.n + ' ricerche: chi cerca queste parole non ci trova tra i risultati normali.');
    }
    var senzaCosto = T.righe.some(function (r) { return r.p.cs; });
    var gia = !R.google ? '' : T.persi >= .5 ? 'Gli annunci degli altri ci tolgono oggi circa <b>' + n(T.persi) + ' clic al mese</b>; Google ce ne porta ' + n(T.clic) + ' con queste ricerche. ' : 'Con queste ricerche Google oggi ci porta ' + n(T.clic) + ' clic al mese. ';
    frasi.push(gia + 'Con la pubblicità ne arriverebbero circa <b>' + n(T.piu) + ' in più</b>, per circa <b>' + n(T.costo) + ' € al mese</b>.');

    var contatti = T.piu * T.tasso, pb = R.visite && R.visite.tutti && R.visite.tutti.pubblicita, pc = R.visite && R.visite[cat] && R.visite[cat].pubblicita;
    var kp = [
      [n(T.vol), 'ricerche al mese', cat === 'porte' && zona === 'vf' ? 'Veneto e Friuli' : 'tutta Italia'],
      [pct + '%', 'con annunci sopra i risultati', T.ads.filter(function (x) { return x.su; }).length + ' aziende pagano per starci'],
      [N1.format(qNoi) + '%', 'la nostra visibilità', iNoi >= 0 ? (iNoi + 1) + 'º posto; ' + (primo ? primo.d + ' ha il ' + N1.format(primo.q) + '%' : '') : (primo ? 'primo: ' + primo.d + ' ' + N1.format(primo.q) + '%' : '')],
      [n(T.piu), 'clic in più al mese con la pubblicità', 'stima, circa ' + n(T.costo) + ' € al mese'],
      [T.tasso ? n(contatti) : '—', 'contatti in più al mese', T.tasso ? 'stima: oggi il ' + N1.format(T.tasso * 100) + '% di chi arriva da ' + (T.daAds ? 'annunci' : 'ricerche') + ' ci contatta' : 'pochi dati per stimarli']
    ];
    var pubbl = pb && pb.n ? '<div class="note"><b>Risultano già visite da pubblicità.</b> Negli ultimi 90 giorni ' + n(pb.n) + ' visite sono arrivate da annunci (' + n(pb.conv) + ' con un contatto, ultima il ' + dg(pb.ultimo) + ')' + (pc && pc.n ? '; di queste ' + n(pc.n) + ' su pagine di ' + nome : '') + '.</div>' : '';

    var diff = function (r) { return r.entrata ? ' <small style="color:var(--good)">nuova</small>' : r.uscita ? ' <small style="color:var(--bad)">uscita</small>' : r.delta ? ' <small style="color:var(--' + (r.delta > 0 ? 'good' : 'bad') + ')">' + (r.delta > 0 ? '▲' : '▼') + Math.abs(r.delta) + '</small>' : ''; };
    var dom = function (d) { return d === R.dominio ? '<span class="cp-noi">' + esc(d) + ' (noi)</span>' : esc(d); };
    var tab = '<table class="tbl cp-tab"><thead><tr><th>Ricerca</th><th class="num">Al mese</th><th>Noi oggi</th><th>La nostra media in 28 giorni</th><th>Primi tre competitor</th><th class="num">Annunci sopra</th></tr></thead><tbody>' +
      T.righe.map(function (r) {
        var s = r.p.serp, alt = s.org.map(function (o) { return o.d; }).filter(function (d, i, a) { return d !== R.dominio && a.indexOf(d) === i; }).slice(0, 3), ap = aperta === r.p.k;
        return '<tr class="cp-r" data-k="' + esc(r.p.k) + '" tabindex="0" aria-expanded="' + ap + '"><td><b>' + esc(r.p.k) + '</b></td><td class="num">' + (r.vol ? n(r.vol) : '<span class="muted">meno di 10</span>') + '</td>' +
          '<td><span class="cp-pos ' + (r.pos ? (r.pos <= 3 ? 'a' : r.pos <= 10 ? 'b' : 'c') : '') + '">' + (r.pos ? r.pos + 'º' : 'fuori') + '</span>' + diff(r) + '</td>' +
          '<td>' + (r.g ? 'posizione ' + N1.format(r.g.pos) + ' · ' + n(r.g.clic) + ' clic' : R.google ? '<span class="muted">nessun dato</span>' : '<span class="muted">—</span>') + '</td>' +
          '<td>' + alt.map(esc).join(', ') + '</td><td class="num">' + (r.k || '<span class="muted">0</span>') + '</td></tr>' +
          (ap ? '<tr><td colspan="6"><div class="cp-d"><div><b>' + (s.org.length > 10 ? 'Prime due pagine di Google' : 'Prima pagina di Google') + '</b><ol>' + s.org.map(function (o) { return '<li>' + (/^https?:\/\//.test(o.u) ? '<a target="_blank" rel="noopener" href="' + esc(o.u) + '">' + dom(o.d) + '</a>' : dom(o.d)) + '</li>'; }).join('') + '</ol></div>' +
            '<div><b>Chi paga un annuncio</b><br>Sopra i risultati: ' + (s.su.map(dom).join(', ') || 'nessuno') + '<br>In fondo: ' + (s.giu.map(dom).join(', ') || 'nessuno') + '</div>' +
            '<div><b>Altro in pagina</b><br>' + altroL(s) +
            '<br><br><b>Costo per clic</b><br>da ' + String(r.p.c1.toFixed(2)).replace('.', ',') + ' a ' + String(r.p.c2.toFixed(2)).replace('.', ',') + ' €' + (r.p.cs ? ' (preso da "pannelli tamburati", Google non lo indica)' : '') + '</div></div></td></tr>' : '');
      }).join('') + '</tbody></table>';

    // tutti i siti visti in prima pagina: per clic stimati o per numero di ricerche in cui compaiono
    var ordinati = ordVis === 'ricerche' ? T.vis.slice().sort(function (a, b) { return b.n - a.n || b.q - a.q; }) : T.vis;
    var LIM = 30, mostra = tuttiVis ? ordinati.slice() : ordinati.slice(0, LIM), jNoi = ordinati.map(function (x) { return x.d; }).indexOf(R.dominio);
    if (jNoi >= mostra.length) mostra.push(ordinati[jNoi]);
    var val = function (x) { return ordVis === 'ricerche' ? x.n : x.q; }, mx = mostra.length ? Math.max.apply(null, mostra.map(val)) || 1 : 1;
    var barre = '<div class="seg small cp-ov" style="margin:0 0 10px">' + [['quota', 'Per clic stimati'], ['ricerche', 'Per numero di ricerche']].map(function (x) { return '<button data-vo="' + x[0] + '"' + (ordVis === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="cp-vl">' + mostra.map(function (x) { var pos = ordinati.indexOf(x) + 1; return '<div class="cp-v' + (x.d === R.dominio ? ' noi' : '') + '" title="' + esc(x.d + ' — migliore posizione ' + x.best + 'ª · ' + x.k.join(', ')) + '"><span><em>' + pos + '</em> ' + esc(x.d) + '</span><i style="width:' + Math.max(1, val(x) / mx * 100).toFixed(1) + '%"></i><b>' + (x.q > 0 && x.q < .05 ? '&lt;0,1' : N1.format(x.q)) + '%<small>' + x.n + ' ric.</small></b></div>'; }).join('') +
      (iNoi < 0 ? '<div class="cp-v noi"><span>' + esc(R.dominio) + '</span><i style="width:0"></i><b>0%<small>0 ric.</small></b></div>' : '') + '</div>' +
      (ordinati.length > LIM ? '<button class="btn" id="cp-vt" style="margin-top:10px">' + (tuttiVis ? 'Mostra solo i primi ' + LIM : 'Vedi tutti (' + ordinati.length + ')') + '</button>' : '');
    var fresco = statoLett(R.lett) + freschi(T.righe.map(function (r) { return r.p.serp.giorno; })) + chiMosso(T.righe.filter(function (r) { return r.p.prec; }).map(function (r) { return [r.p.serp.org.map(function (o) { return o.d; }), r.p.prec.org]; }), R.dominio);
    corpo.innerHTML =
      '<div class="card"><h3>Quanto ci pesa non fare pubblicità <span class="cp-liv ' + T.livello + '">' + { poco: 'Poco', medio: 'Abbastanza', molto: 'Molto' }[T.livello] + '</span></h3>' +
        frasi.map(function (f) { return '<p class="cp-tx">' + f + '</p>'; }).join('') +
        '<div class="mini-kpi cp-k">' + kp.map(function (k) { return '<div><b>' + k[0] + '</b><span>' + k[1] + '</span><span class="muted" style="opacity:.75">' + esc(k[2]) + '</span></div>'; }).join('') + '</div>' + pubbl +
        '<p class="small muted" style="margin:12px 0 0">Gli annunci comprano spazio, non posizione: secondo Google fare pubblicità non fa salire né scendere nei risultati normali.</p></div>' +
      '<div class="card mt"><h3>Dove usciamo noi e dove escono gli altri</h3><p class="small muted" style="margin:4px 0 10px">Cliccate una ricerca per vedere tutta la prima pagina.</p><div class="table-wrap">' + tab + '</div></div>' +
      '<div class="cols2 mt"><div class="card"><h3>Chi si vede di più</h3><p class="small muted" style="margin:4px 0 10px">' + T.vis.length + ' siti visti nei risultati normali della prima pagina in ' + T.n + ' ricerche. La percentuale è la quota dei clic stimati; «ric.» dice in quante ricerche compare. Passate sopra un nome per vedere quali. Verde: noi.</p>' + fresco + barre + '</div>' +
      '<div class="card"><h3>Chi fa pubblicità</h3><p class="small muted" style="margin:4px 0 10px">Aziende viste con un annuncio e in quante ricerche su ' + T.n + '.</p>' +
        (T.ads.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>Azienda</th><th class="num">Sopra i risultati</th><th class="num">In tutto</th></tr></thead><tbody>' + T.ads.map(function (x) { return '<tr title="' + esc(x.k.join(', ')) + '"><td>' + dom(x.d) + '</td><td class="num">' + x.su + '</td><td class="num">' + x.tot + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">Nessuna.</p>') + '</div></div>' +
      '<div class="card mt"><h3>Da dove vengono i numeri</h3><p class="small muted" style="line-height:1.6;margin:6px 0 0;max-width:110ch">' +
        '<b>Misurati:</b> classifica e annunci letti su Google dalla zona di Treviso (il 22/12/2026 le prime due pagine, dal 31/12/2026 la prima pagina a piccoli gruppi, sempre dal browser dell\'ufficio' + (R.chiave && R.lett ? '; dal 2027 la prima pagina da sola, poche ricerche ogni ora, con ' + esc(R.lett.servizio) + ', che di solito non dice se c\'è la risposta dell\'AI' : '') + ')' + (R.google ? '; posizione media e clic da Search Console, solo Italia, dal ' + dg(R.google.da) + ' al ' + dg(R.google.a) : '') + '; ricerche al mese e costo per clic dal Pianificatore di Google Ads (novembre 2025 – ottobre 2026' + (senzaCosto ? '; per alcune ricerche Google non dà il costo e si usa quello di "pannelli tamburati"' : '') + ').<br>' +
        '<b>Stimati:</b> con 1, 2, 3 o 4 annunci in alto vanno agli annunci l\'8, 13, 17 o 20% delle ricerche; un nostro annuncio comparirebbe in 6 ricerche su 10 e si dividerebbe i clic con gli altri; il costo è la media tra minimo e massimo. Servono per capire l\'ordine di grandezza, non come previsione. Gli annunci cambiano da un\'ora all\'altra.' +
        (R.chiave ? '' : '<br><b>Per farla aggiornare da sola</b>, poche ricerche ogni ora, serve una chiave gratuita in Supabase (passaggi in <code>_supabase/GUIDA-SUPABASE.md</code>, «Letture di Google da sole»). Fino ad allora si aggiornano solo le ricerche che rileggete voi, nel riquadro in alto.') + '</p></div>';
  }

  /* ---------- la nostra presenza, ora per ora (Search Console) ---------- */
  P = null; var vista = 'ore', met = 'viste', graf = null, cerca = '', tutte = false, orologio = null;
  var dq = function (t) { return new Date(t * 1000).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
  var NOMET = { viste: 'Visualizzazioni', clic: 'Clic', pos: 'Posizione media' };
  function somma(l) { var s = { clic: 0, viste: 0, pp: 0 }; l.forEach(function (x) { s.clic += x.clic; s.viste += x.viste; s.pp += (x.pos || 0) * x.viste; }); s.pos = s.viste ? s.pp / s.viste : null; return s; }
  function variaz(a, b, meglioBasso) { if (a == null || !b) return ''; var d = meglioBasso ? b - a : (a - b) / b * 100; if (Math.abs(d) < (meglioBasso ? .1 : 1)) return 'come prima'; return '<span class="' + (d > 0 ? 'cp-su' : 'cp-giu') + '">' + (d > 0 ? '▲ ' : '▼ ') + (meglioBasso ? N1.format(Math.abs(d)) + ' posizioni' : n(Math.abs(d)) + '%') + '</span>'; }
  function mostraPres() {
    var box = $(paese === 'it' ? '#cp-pres' : '#cp-ep'); if (!P) { box.innerHTML = ''; return; }
    var D = P.dettaglio, testa = '<div class="cp-h"><h3>La nostra presenza su Google, ora per ora</h3>', stato = (P.acceso ? '<b style="color:var(--good)">Controllo acceso</b>, ogni ora' : '<b>Controllo spento</b>') + (P.quando ? ' · ultimo ' + dq(P.quando) : '');
    var comandi = '<span class="sp"></span><span class="small muted">' + stato + '</span><button class="ghost" id="cp-pa">' + (P.acceso ? 'Spegni' : 'Accendi') + '</button><button class="ghost" id="cp-pg">Controlla adesso</button></div>';
    var guasto = P.esito || P.avviso ? '<p class="small" style="color:var(--bad);margin:0 0 8px">' + esc(P.esito || P.avviso) + '</p>' : '';
    if (!D) { box.innerHTML = '<div class="card">' + testa + comandi + guasto + '<p class="muted">Ancora nessun dato.</p></div>'; agganci(); return; }
    var O = P.ore.filter(function (x) { return x.c === cat; }), f = D.fine, H = 3600, tra = function (a, b) { return somma(O.filter(function (x) { return x.t >= f - a * H && x.t < f - b * H; })); };
    var h = tra(24, 0), s7 = tra(192, 24), m = { viste: s7.viste / 7, clic: s7.clic / 7, pos: s7.pos }, L = D.ricerche.filter(function (r) { return r.c === cat; });
    var viste24 = L.filter(function (r) { return r.h.viste; }), prima = viste24.filter(function (r) { return r.h.pos <= 10; }).length;
    var d = m.viste ? (h.viste - m.viste) / m.viste : 0, liv = h.viste + m.viste < 20 ? ['medio', 'Pochi dati'] : d >= .15 ? ['poco', 'In aumento'] : d <= -.15 ? ['molto', 'In calo'] : ['medio', 'Stabile'];
    // salite e scese: ultimi 3 giorni contro i 6 prima, solo dove siamo stati visti abbastanza da fidarsi
    var mossi = L.filter(function (r) { return r.t3.viste >= 5 && r.t6.viste >= 5; }).map(function (r) { return { r: r, d: r.t6.pos - r.t3.pos }; });
    var su = mossi.filter(function (x) { return x.d >= .5; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 8), giu = mossi.filter(function (x) { return x.d <= -.5; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 8);
    var lista = function (l, v) { return l.length ? l.map(function (x) { return '<div class="rk nolink"><span class="lb">' + esc(x.r.q) + '<small>da ' + N1.format(x.r.t6.pos) + ' a ' + N1.format(x.r.t3.pos) + ' · ' + n(x.r.t3.viste) + ' visualizzazioni</small></span><b class="' + (x.d > 0 ? 'cp-su' : 'cp-giu') + '">' + (x.d > 0 ? '▲ ' : '▼ ') + N1.format(Math.abs(x.d)) + '</b></div>'; }).join('') : '<p class="muted small">' + v + '</p>'; };
    box.innerHTML = '<div class="card">' + testa + '<span class="cp-liv ' + liv[0] + '" style="margin:0">' + liv[1] + '</span>' + comandi + guasto +
      '<p class="small muted" style="margin:0">Ultime 24 ore disponibili, fino al ' + dq(f) + ' (Google ha qualche ora di ritardo), contro la media dei 7 giorni prima. Solo ' + nomeP() + ', senza chi cerca Pandoora.</p>' +
      '<div class="mini-kpi cp-k">' + [[n(h.viste), 'volte visti in 24 ore', variaz(h.viste, m.viste) || '—'], [n(h.clic), 'clic con parola nota', 'di solito ' + N1.format(m.clic) + ' al giorno; gli altri Google non li dice'], [h.pos ? N1.format(h.pos) : '—', 'posizione media', variaz(h.pos, m.pos, true) || '—'], [n(viste24.length), 'ricerche in cui siamo usciti', n(prima) + ' in prima pagina']].map(function (k) { return '<div><b>' + k[0] + '</b><span>' + k[1] + '</span><span class="muted">' + k[2] + '</span></div>'; }).join('') + '</div>' +
      '<div class="cp-h" style="margin:16px 0 8px"><div class="seg small" id="cp-vi">' + [['ore', 'Ora per ora'], ['giorni', 'Giorno per giorno']].map(function (x) { return '<button data-v="' + x[0] + '"' + (vista === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div><div class="seg small" id="cp-me">' + Object.keys(NOMET).map(function (k) { return '<button data-m="' + k + '"' + (met === k ? ' class="on"' : '') + '>' + NOMET[k] + '</button>'; }).join('') + '</div></div>' +
      '<div class="chart-box" style="height:240px"><canvas id="cp-gr"></canvas></div>' +
      '<div class="cols2" style="margin-top:14px"><div><h3>Ricerche in salita</h3><div class="rank">' + lista(su, 'Nessuna salita netta negli ultimi 3 giorni.') + '</div></div><div><h3>Ricerche in discesa</h3><div class="rank">' + lista(giu, 'Nessuna discesa netta negli ultimi 3 giorni.') + '</div></div></div>' +
      '<div class="cp-h" style="margin:16px 0 0"><h3>Tutte le ricerche in cui usciamo <span class="muted">(' + n(L.length) + ')</span></h3><span class="sp"></span><input type="search" id="cp-ce" placeholder="Cerca una parola…" value="' + esc(cerca) + '" style="background:var(--page);border:1px solid var(--line-2);border-radius:11px;padding:7px 11px;color:inherit"></div><div class="cp-ric" id="cp-ri"></div></div>';
    tabRic(); grafico(O); agganci();
  }
  /* ---------- argomento per argomento: perché usciamo, perché no, cosa fare ---------- */
  var tema = '';
  function stato(t) {
    var g = t.guida && R && R.parole.filter(function (p) { return p.k === t.guida; })[0], o = g && g.serp && g.serp.org.filter(function (x) { return x.d === R.dominio; })[0], p = o ? o.p : null;
    if (p && p <= 3 || !p && t.pos && t.pos <= 3.5) return { o: 1, c: 'a', t: 'Forti', g: g, p: p };
    if (!p && g && g.serp && t.viste < t.vol * .02) return { o: 2, c: 'd', t: 'Lontani', g: g, p: p };   // visti pochissimo rispetto a quanto si cerca
    if (p && p <= 10 || t.pos && t.pos <= 10.5) return { o: 3, c: 'b', t: 'In prima pagina', g: g, p: p };
    if (t.pos && t.pos <= 20) return { o: 4, c: 'c', t: 'A un passo', g: g, p: p };
    return { o: 2, c: 'd', t: 'Lontani', g: g, p: p };
  }
  function mostraQuad() {
    var box = $('#cp-quad'), Q = P && P.quadro; if (!Q) { box.innerHTML = ''; return; }
    // prima gli argomenti dove si guadagna di più: quelli in cui ci vedono ma non siamo ancora in alto
    var L = Q.temi.filter(function (t) { return t.cat === cat; }).map(function (t) { var s = stato(t); return { t: t, s: s, peso: (s.c === 'a' ? .05 : s.c === 'd' ? .25 : 1) * (t.viste + 20) }; }).sort(function (a, b) { return b.peso - a.peso; });
    var conta = function (c) { return L.filter(function (x) { return x.s.c === c; }).length; };
    box.innerHTML = '<div class="card"><h3>Perché usciamo, perché no e cosa fare</h3><p class="small muted" style="margin:4px 0 10px">Tutte le ricerche italiane dal ' + dg(Q.da) + ' al ' + dg(Q.a) + ', raggruppate per argomento. In cima quelli dove si guadagna di più. Cliccate per il motivo e i consigli (analisi del 20/12/2026, aggiornata il 31/12/2026).</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><span class="cp-st a">Forti: ' + conta('a') + '</span><span class="cp-st b">In prima pagina: ' + conta('b') + '</span><span class="cp-st c">A un passo: ' + conta('c') + '</span><span class="cp-st d">Lontani: ' + conta('d') + '</span></div>' +
      '<div class="table-wrap"><table class="tbl cp-tab"><thead><tr><th>Argomento</th><th>Come siamo messi</th><th class="num">Posizione media</th><th class="num">Volte visti</th><th class="num">Clic</th><th class="num">Ricerche diverse</th><th class="num">Cercato al mese</th></tr></thead><tbody>' +
      L.map(function (x) {
        var t = x.t, ap = tema === t.n, g = x.s.g, avanti = g && g.serp ? g.serp.org.map(function (o) { return o.d; }).filter(function (d, i, a) { return d !== R.dominio && a.indexOf(d) === i; }).slice(0, 5) : [];
        return '<tr class="cp-r" data-t="' + esc(t.n) + '" tabindex="0" aria-expanded="' + ap + '"><td><b>' + esc(t.n) + '</b></td><td><span class="cp-st ' + x.s.c + '">' + x.s.t + '</span></td><td class="num">' + (t.pos ? N1.format(t.pos) : '—') + '</td><td class="num">' + n(t.viste) + '</td><td class="num">' + n(t.clic) + '</td><td class="num">' + n(t.nric) + '</td><td class="num">' + n(t.vol) + '</td></tr>' +
          (ap ? '<tr><td colspan="7"><div style="white-space:normal;max-width:100ch;line-height:1.6"><b>Perché</b><br>' + esc(t.perche) + '<div class="cp-fare"><b>Cosa fare</b><br>' + esc(t.fare) + '</div></div><div class="cp-d" style="margin-top:12px"><div><b>Le ricerche più viste</b><ol>' + (t.ricerche.slice(0, 12).map(function (r) { return '<li>' + esc(r.k) + ' <span class="muted">posizione ' + N1.format(r.pos) + ' · ' + n(r.viste) + '</span></li>'; }).join('') || '<span class="muted">Nessuna.</span>') + '</ol></div>' +
            '<div><b>Le nostre pagine che escono</b><ol>' + (t.pagine.map(function (p) { return '<li style="word-break:break-all">' + esc(p.k) + ' <span class="muted">posizione ' + N1.format(p.pos) + '</span></li>'; }).join('') || '<span class="muted">Nessuna.</span>') + '</ol><b>Pagina da spingere</b><br><a target="_blank" rel="noopener" href="https://' + esc(R.dominio + t.pag) + '">' + esc(t.pag) + '</a></div>' +
            (avanti.length ? '<div><b>Chi c\'è per "' + esc(t.guida) + '"</b><ol>' + avanti.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ol><span class="muted">Noi: ' + (x.s.p ? x.s.p + 'º' : 'fuori dalla prima pagina') + ' il ' + dg(g.serp.giorno) + '</span></div>' : '') + '</div></td></tr>' : '');
      }).join('') + '</tbody></table></div></div>';
  }
  function apriTema(e) { var t = e.target.closest('.cp-r'); if (!t || e.target.closest('a')) return; tema = tema === t.dataset.t ? '' : t.dataset.t; mostraQuad(); var x = $$('#cp-quad .cp-r').filter(function (y) { return y.dataset.t === t.dataset.t; })[0]; if (x) x.focus({ preventScroll: true }); }
  $('#cp-quad').addEventListener('click', apriTema);
  $('#cp-quad').addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('cp-r')) { e.preventDefault(); apriTema(e); } });
  function tabRic() {
    var L = P.dettaglio.ricerche.filter(function (r) { return r.c === cat && (!cerca || r.q.indexOf(cerca) >= 0); }), v = L.slice(0, tutte ? 1500 : 40), ps = function (x) { return x.pos ? '<span class="cp-pos ' + (x.pos <= 3.5 ? 'a' : x.pos <= 10 ? 'b' : '') + '">' + N1.format(x.pos) + '</span>' : '<span class="muted">—</span>'; };
    $('#cp-ri').innerHTML = !v.length ? '<p class="muted small">Nessuna ricerca trovata.</p>' : '<table class="tbl"><thead><tr><th>Ricerca</th><th>Ultime 24 ore</th><th>Ultimi 3 giorni</th><th>6 giorni prima</th><th class="num">Viste in 10 giorni</th><th class="num">Clic</th></tr></thead><tbody>' +
      v.map(function (r) { return '<tr><td><b>' + esc(r.q) + '</b></td><td>' + ps(r.h) + '</td><td>' + ps(r.t3) + '</td><td>' + ps(r.t6) + '</td><td class="num">' + n(r.tot.viste) + '</td><td class="num">' + n(r.tot.clic) + '</td></tr>'; }).join('') + '</tbody></table>' +
      (L.length > v.length ? '<button class="ghost" id="cp-tu" style="margin-top:8px">Mostra tutte (' + n(L.length) + ')</button>' : '');
    var b = $('#cp-tu'); if (b) b.onclick = function () { tutte = true; tabRic(); };
  }
  function grafico(O) {
    if (graf) { graf.destroy(); graf = null; } if (!window.Chart) return;
    var lab = [], val = [], per = {}, f = P.dettaglio.fine;
    if (vista === 'ore') { O.forEach(function (x) { per[x.t] = x; }); for (var t = f - 240 * 3600; t < f; t += 3600) { lab.push(dq(t)); var x = per[t]; val.push(x ? x[met] : met === 'pos' ? null : 0); } }
    else P.giorni.filter(function (x, i, a) { return x.c === cat && x.g !== a[a.length - 1].g; }).forEach(   // l'ultimo giorno è a metà: sembrerebbe un calo
      function (x) { lab.push(x.g.slice(8) + '/' + x.g.slice(5, 7)); val.push(x[met]); });
    var pos = met === 'pos';
    graf = new Chart($('#cp-gr'), { type: pos || vista === 'giorni' ? 'line' : 'bar', data: { labels: lab, datasets: [{ label: NOMET[met], data: val, borderColor: '#3987e5', backgroundColor: pos || vista === 'giorni' ? 'rgba(57,135,229,.12)' : '#3987e5', borderWidth: pos || vista === 'giorni' ? 2 : 0, borderRadius: 2, pointRadius: 0, pointHoverRadius: 4, tension: .25, fill: !pos, spanGaps: true }] },
      options: { responsive: true, maintainAspectRatio: false, animation: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { display: false } },
        scales: { x: { ticks: { color: '#7f8aa0', maxTicksLimit: 10, maxRotation: 0 }, grid: { display: false } }, y: { reverse: pos, beginAtZero: !pos, suggestedMin: pos ? 1 : 0, title: { display: pos, text: 'in alto = meglio', color: '#7f8aa0' }, ticks: { color: '#7f8aa0', precision: pos ? 1 : 0 }, grid: { color: 'rgba(255,255,255,.06)' } } } } });
  }
  function agganci() {
    var est = paese !== 'it', vai = function (a, c) { return est ? caricaEstero('comp_est_' + a, c) : caricaPres('comp_pos_' + a, c); };
    $('#cp-pa').onclick = function () { this.disabled = true; vai('auto', { acceso: !P.acceso }); };
    $('#cp-pg').onclick = function () { this.disabled = true; this.textContent = 'Controllo…'; vai('aggiorna', {}); };
    $$('#cp-vi button').forEach(function (b) { b.onclick = function () { vista = b.dataset.v; mostraPres(); }; });
    $$('#cp-me button').forEach(function (b) { b.onclick = function () { met = b.dataset.m; mostraPres(); }; });
    var c = $('#cp-ce'); if (c) c.oninput = function () { cerca = c.value.trim().toLowerCase(); tabRic(); };
  }
  function caricaPres(a, corpo) {
    return api(a || 'comp_presenza', !!corpo, corpo).then(function (r) { if (!r.presenza) { if (!r.ok) throw new Error(r.errore === 'azione' ? '' : r.errore); throw new Error('Per il controllo ogni ora va aggiornata la funzione "pd" su Supabase.'); } PR.it = r; if (paese === 'it') { P = r; mostraPres(); mostraQuad(); } })
      .catch(function (e) { if (e.message === 'accesso' || !e.message || paese !== 'it') return; if (P) mostraPres(); msg(e.message, true); });
  }

  /* ---------- idee: cosa migliorare e quali pagine creare (tutti i paesi) ---------- */
  var ID = {}, idF = 'tutte', idN = 6, idAperta = '';
  var IDTIPI = { crea: ['Pagina nuova', 'a'], migliora: ['Da migliorare', 'c'], titolo: ['Titolo da cambiare', 'b'] };
  var IDFILTRI = [['tutte', 'Tutte'], ['crea', 'Pagine da creare'], ['migliora', 'Pagine da migliorare'], ['titolo', 'Titoli da cambiare'], ['attesa', 'In attesa di Google'], ['fatte', 'Fatte'], ['no', 'Scartate']];
  var idG = function (t) { return new Date(t * 1000).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' }); };
  var idFascia = function (v) { return !v ? '' : { 50: '10–100', 500: '100–1.000', 5000: '1.000–10.000', 50000: '10.000–100.000' }[v] || n(v); };
  function caricaIdee(a, corpo) {
    var p = paese; if (!ID[p]) $('#cp-idee').innerHTML = '<div class="card empty">Preparo le idee…</div>';
    return api((a || 'comp_idee') + '&paese=' + p, !!a, corpo).then(function (r) {
      if (!r.ok || !r.idee) throw new Error(r.ok || r.errore === 'azione' || /non previst/.test(r.errore || '') ? 'vecchia' : r.errore || 'Dati non disponibili.');
      ID[p] = r; if (paese === p) mostraIdee();
    }).catch(function (e) {
      if (e.message === 'accesso' || paese !== p) return;
      if (ID[p]) { mostraIdee(); msg(e.message, true); return; }
      $('#cp-idee').innerHTML = '<div class="card"><h3>Idee: cosa fare adesso</h3><p class="cp-tx">' + (e.message === 'vecchia' ? 'Per vedere le idee va aggiornata la funzione <b>pd</b> su Supabase: incollate il file <code>_supabase/2-edge-function-pd.ts</code> e premete Deploy.' : esc(e.message)) + '</p></div>';
    });
  }
  var idParole = function (x) { return x.parole.map(function (w) { return w.q + ' (' + [w.v ? idFascia(w.v) + ' ricerche al mese' : '', w.pos ? 'siamo ' + N1.format(w.pos) + 'º' : 'non usciamo'].filter(Boolean).join(', ') + ')'; }); };
  function testoIdea(x, d) {
    return (x.tipo === 'crea' ? 'CREA LA PAGINA ' + x.url + ' per "' + x.nome + '"' : x.tipo === 'titolo' ? 'CAMBIA TITOLO E DESCRIZIONE di ' + x.u : 'MIGLIORA LA PAGINA ' + x.u) +
      '\nPerché: ' + x.perche + '\nRicerche: ' + idParole(x).join('; ') + '\nCosa fare: ' + x.fare.join(' ') + (x.tipo === 'crea' ? '\nPrima controlla che sia un prodotto che facciamo davvero.' : '');
  }
  function copiaIdee(l, b) {
    var pz = PAESI.filter(function (x) { return x[0] === paese; })[0], t = 'Lavoro sul sito pandooragroup.it, cartella pandoora_site. Paese: ' + (pz[2] || pz[1].replace(/^\S+ /, '')) + ', testi nella lingua del paese. Idee prese da Competitor il ' + new Date().toLocaleDateString('it-IT') + ':\n\n' + l.map(function (x, i) { return (i + 1) + '. ' + testoIdea(x); }).join('\n\n') + '\n\nUsa solo prodotti, prezzi e tempi già presenti sul sito.';
    var ok = function () { var v = b.textContent; b.textContent = 'Copiato'; setTimeout(function () { b.textContent = v; }, 1800); };
    var male = function () { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { msg('Non riesco a copiare: provate con un altro browser.', true); } a.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, male); else male();
  }
  function mostraIdee() {
    var X = ID[paese]; if (!X) return; var L = X.lista.filter(function (x) { return x.cat === cat; }), set7 = Date.now() / 1000 - 7 * 86400, aperte = L.filter(function (x) { return x.stato === 'aperta'; });
    // da fare subito da una parte, pagine appena cambiate (Google le sta ancora provando) dall'altra
    var oggi = new Date().toISOString().slice(0, 10), ferma = function (x) { return x.attesa && x.attesa > oggi; };
    var ap = aperte.filter(function (x) { return !ferma(x); }).sort(function (a, b) { return b.punti - a.punti; });
    var primoGiro = !L.some(function (x) { return x.visto <= set7; });   // il primo giorno sono tutte nuove: inutile scriverlo
    var F = { tutte: ap, attesa: aperte.filter(ferma).sort(function (a, b) { return a.attesa < b.attesa ? -1 : a.attesa > b.attesa ? 1 : b.punti - a.punti; }), crea: ap.filter(function (x) { return x.tipo === 'crea'; }), migliora: ap.filter(function (x) { return x.tipo === 'migliora'; }), titolo: ap.filter(function (x) { return x.tipo === 'titolo'; }), fatte: L.filter(function (x) { return x.stato === 'fatta'; }).sort(function (a, b) { return b.quando - a.quando; }), no: L.filter(function (x) { return x.stato === 'no'; }) };
    if (idF === 'tutte') {   // si alternano: una pagina da migliorare, una da creare
      var q = { m: ap.filter(function (x) { return x.tipo !== 'crea'; }), c: F.crea.slice() }, mix = []; while (q.m.length || q.c.length) { if (q.m.length) mix.push(q.m.shift()); if (q.c.length) mix.push(q.c.shift()); }
      F.tutte = mix;
    }
    var V = F[idF], link = function (u) { return '<a target="_blank" rel="noopener" href="https://' + esc(X.dominio + u) + '">' + esc(u) + '</a>'; };
    var com = function (o) { return o && o.viste ? N1.format(o.pos) + 'º, visti ' + n(o.viste) + ' volte in 10 giorni' : 'non uscivamo'; };
    $('#cp-idee').innerHTML = '<div class="card"><div class="cp-h"><h3>Idee: cosa fare adesso</h3><span class="sp"></span><span class="small muted">' + (X.quando ? 'aggiornate il ' + dq(X.quando) : '') + '</span><button class="ghost" id="cp-ir">Cerca idee nuove</button>' + (F.tutte.length > 5 ? '<button class="ghost" id="cp-i5">Copia le prime 5</button>' : '') + (F.tutte.length ? '<button class="btn" id="cp-i9">Copia tutte per Claude (' + n(F.tutte.length) + ')</button>' : '') + '</div>' +
      (X.esito ? '<p class="small" style="color:var(--bad);margin:0 0 8px">' + esc(X.esito) + '</p>' : '') +
      '<p class="small muted" style="margin:0 0 10px">Ricerche dove siamo lontani o non usciamo, confrontate con le nostre pagine. La lista si rifà da sola ogni 12 ore: quando una pagina viene cambiata la sua idea passa in «Fatte», e torna qui dopo 28 giorni se non è bastato. ' + (X.bing.esito ? 'Parole nuove da Bing ferme: ' + esc(X.bing.esito) + '.' : 'Parole nuove trovate con Bing: ' + n(X.bing.parole) + (X.bing.nuove ? ', ' + n(X.bing.nuove) + ' negli ultimi 7 giorni' : '') + '.') + '</p>' +
      '<div class="seg small cp-seg" id="cp-if">' + IDFILTRI.map(function (f) { return '<button data-f="' + f[0] + '" aria-pressed="' + (idF === f[0]) + '"' + (idF === f[0] ? ' class="on"' : '') + '>' + f[1] + ' ' + n(F[f[0]].length) + '</button>'; }).join('') + '</div>' +
      (V.length ? V.slice(0, idN).map(function (x) {
        var t = IDTIPI[x.tipo], aperto = idAperta === x.k;
        return '<div class="cp-az cp-id" data-k="' + esc(x.k) + '"><h4><span class="cp-st ' + t[1] + '">' + t[0] + '</span> ' + (x.tipo === 'crea' ? esc(x.nome) : link(x.u)) +
          (x.stato === 'aperta' && x.visto > set7 && !primoGiro ? ' <span class="cp-pr Media" style="margin:0 0 0 6px">Nuova</span>' : '') + (x.giro > 1 && x.stato === 'aperta' ? ' <span class="cp-pr Alta" style="margin:0 0 0 6px">Già provata, non basta</span>' : '') + (ferma(x) ? ' <span class="cp-st o">Aspettate il ' + dg(x.attesa) + '</span>' : '') + '</h4>' +
          '<p>' + (x.stato === 'no' && x.motivo ? '<b>' + esc(x.motivo) + '</b> ' : '') + esc(x.perche) + '</p>' +
          (x.stato === 'fatta' ? '<p><b>Fatta il ' + idG(x.quando) + '.</b> ' + (x.prima ? 'Prima: ' + com(x.prima) + '. ' : '') + (x.adesso ? 'Adesso: ' + com(x.adesso).replace('non uscivamo', 'non usciamo ancora') + '.' : 'Il risultato si vede dal prossimo giro.') + '</p>' : '') +
          '<p class="small muted">' + n(x.n) + (x.n === 1 ? ' ricerca' : ' ricerche') + (x.vol ? ' · la più cercata: ' + idFascia(x.vol) + ' al mese' : '') + ' · ' + (x.pos ? 'posizione media ' + N1.format(x.pos) : 'non usciamo') + '</p>' +
          '<div class="cp-ib"><button class="ghost" data-a="apri" aria-expanded="' + aperto + '">' + (aperto ? 'Chiudi' : 'Cosa fare') + '</button>' +
          (x.stato === 'aperta' ? '<button class="ghost" data-a="fatta">Fatto</button><button class="ghost" data-a="no">' + (x.tipo === 'crea' ? 'Non la facciamo' : 'Non ci interessa') + '</button>' : '<button class="ghost" data-a="aperta">Rimetti nella lista</button>') + '<button class="ghost" data-a="copia">Copia per Claude</button></div>' +
          (aperto ? '<div class="cp-fare"><b>Cosa fare</b><ul>' + x.fare.map(function (z) { return '<li>' + esc(z) + '</li>'; }).join('') + (x.tipo === 'crea' ? '<li>Prima controllate che sia un prodotto che fate davvero.</li>' : '') + '</ul></div><div class="table-wrap"><table class="tbl"><thead><tr><th>Ricerca</th><th>Cercata al mese</th><th>Posizione</th><th class="num">Volte visti</th><th>Pagina che esce adesso</th></tr></thead><tbody>' +
            x.parole.map(function (w) { return '<tr><td><b>' + esc(w.q) + '</b></td><td>' + (w.v ? idFascia(w.v) : w.b ? '<span class="muted">trovata su Bing</span>' : '<span class="muted">non noto</span>') + '</td><td>' + mossa(w.pos) + '</td><td class="num">' + n(w.viste) + '</td><td class="small" style="word-break:break-all">' + (w.pag ? link(w.pag) : '<span class="muted">—</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') + '</div>';
      }).join('') + (V.length > idN ? '<button class="ghost" id="cp-im" style="margin-top:8px">Mostrane altre (' + n(V.length - idN) + ')</button>' : '') : '<p class="muted small">' + (idF === 'fatte' ? 'Quando finite un lavoro premete «Fatto»: qui vedrete se siamo saliti.' : idF === 'no' ? 'Niente di scartato.' : idF === 'attesa' ? 'Nessuna pagina in attesa.' : idF === 'tutte' ? 'Avete fatto tutto. Le prossime idee arrivano da sole quando escono ricerche nuove o quando una pagina non è salita.' : 'Nessuna idea in questo gruppo.') + '</p>') + '</div>';
    $('#cp-ir').onclick = function () { this.disabled = true; this.textContent = 'Cerco…'; caricaIdee('comp_idee_rifai', {}); };
    var c5 = $('#cp-i5'), c9 = $('#cp-i9'); if (c5) c5.onclick = function () { copiaIdee(F.tutte.slice(0, 5), c5); }; if (c9) c9.onclick = function () { copiaIdee(F.tutte, c9); };
    var m = $('#cp-im'); if (m) m.onclick = function () { idN += 12; mostraIdee(); };
    $$('#cp-if button').forEach(function (b) { b.onclick = function () { idF = b.dataset.f; idN = 6; idAperta = ''; mostraIdee(); }; });
  }
  $('#cp-idee').addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'), r = e.target.closest('[data-k]'); if (!b || !r) return; var k = r.dataset.k, x = ID[paese].lista.filter(function (y) { return y.k === k; })[0], a = b.dataset.a; if (!x) return;
    if (a === 'apri') { idAperta = idAperta === k ? '' : k; mostraIdee(); var z = $$('#cp-idee [data-k]').filter(function (y) { return y.dataset.k === k; })[0]; if (z) z.querySelector('[data-a=apri]').focus({ preventScroll: true }); return; }
    if (a === 'copia') { copiaIdee([x], b); return; }
    b.disabled = true; caricaIdee('comp_idee_stato', { chiave: k, stato: a });
  });

  /* ---------- comandi ---------- */
  $('#cp-bar').addEventListener('click', function (e) { var b = e.target.closest('.cp-c'); if (!b || paese === 'it' && !R) return; cat = b.dataset.c; aperta = ''; aperte = ''; idN = 6; idAperta = ''; mostraIdee(); try { localStorage.setItem('pdlive_comp', cat); } catch (x) {} tutte = false; limE = 60; tema = ''; if (paese !== 'it') { mostraEstero(); return; } disegna(); mostraPres(); mostraQuad(); });
  $('#cp-zona').addEventListener('change', function (e) { zona = e.target.value; if (R) disegna(); });
  function apriRiga(e) { var t = e.target.closest('.cp-r'); if (!t || e.target.closest('a')) return; aperta = aperta === t.dataset.k ? '' : t.dataset.k; disegna(); var x = $$('#cp-corpo .cp-r').filter(function (y) { return y.dataset.k === t.dataset.k; })[0]; if (x) x.focus({ preventScroll: true }); }
  $('#cp-corpo').addEventListener('click', apriRiga);
  $('#cp-corpo').addEventListener('click', function (e) { var b = e.target.closest('[data-vo]'); if (b) { ordVis = b.dataset.vo; disegna(); return; } if (e.target.closest('#cp-vt')) { tuttiVis = !tuttiVis; disegna(); } });
  $('#cp-corpo').addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('cp-r')) { e.preventDefault(); apriRiga(e); } });
  function carica(a, post, corpo) {
    return api(a, post, corpo).then(function (r) {
      if (!r.ok || !r.competitor) throw new Error(r.errore === 'azione' ? 'Prima va aggiornata la funzione "pd" su Supabase.' : r.errore || 'Dati non disponibili.');
      R = r; msg([r.messaggio, r.avviso].filter(Boolean).join(' '), !!r.avviso); disegna();
    }).catch(function (e) { if (e.message !== 'accesso') msg(e.message, true); });
  }
  $('#cp-agg').addEventListener('click', function () { var b = this; b.disabled = true; b.textContent = 'Leggo Google…'; carica('comp_aggiorna', true, { cat: cat }).then(function () { b.textContent = 'Rileggi 5 ricerche adesso'; b.disabled = !(R && R.chiave); }); });
  $('#cp-agg').disabled = true;
  var lettoR = 0;
  function apri(t) { if (t === 'competitor' && !ID[paese]) caricaIdee(); if (t === 'competitor' && paese !== 'it' && !E[paese]) caricaEstero();
    if (t === 'competitor' && R && Date.now() - lettoR > 1800000) { lettoR = Date.now(); carica('comp_stato').then(function () { caricaPres(); }); return; }   // 21/12/2026
    if (t === 'competitor' && !R) { lettoR = Date.now(); msg('Carico i dati…'); carica('comp_stato').then(function () { caricaPres(); }); clearInterval(orologio); orologio = setInterval(function () { if (!document.hidden && $('#tab-competitor').classList.contains('on') && document.activeElement !== $('#cp-ce') && document.activeElement !== $('#cp-ec')) { if (paese !== 'it') caricaEstero(); else if (!gAperta && Date.now() - lettoR > 1700000) { lettoR = Date.now(); carica('comp_stato').then(function () { caricaPres(); }); } else caricaPres(); } }, 600000); } }
  document.addEventListener('pd-tab', function (e) { apri(e.detail); });
  document.addEventListener('pd-paesi', function () { if (!R) return; R = null; if ($('#tab-competitor').classList.contains('on')) apri('competitor'); });   // filtro Paesi cambiato (21/12/2026)
  var att = $('.tabs button.on'); if (att) apri(att.dataset.tab);
})();
