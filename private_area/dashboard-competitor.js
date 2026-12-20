/* PAN.DOOR.A — dashboard · scheda Competitor (20/12/2026)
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
  var escludi = function () { try { var v = JSON.parse(localStorage.getItem('pdlive_escludi') || 'null'); if (Array.isArray(v)) return v; } catch (e) {} return ['CN', 'US', 'CA', 'SA', 'SG', 'EC', 'MY', 'TW']; };
  function api(a, post) {
    var opt = { cache: 'no-store', headers: PDADM.headers() };
    if (post) { opt.method = 'POST'; opt.headers['Content-Type'] = 'application/json'; opt.body = '{}'; }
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
    '#cp-corpo>.card.mt,#cp-corpo>.cols2{margin-top:14px}#cp-corpo .table-wrap{max-height:none}#cp-corpo th.num{text-align:right}.cp-tab{min-width:860px}.cp-tab td{vertical-align:middle}.cp-tab tbody tr.cp-r{cursor:pointer}' +
    '.cp-pos{display:inline-block;min-width:38px;text-align:center;font-weight:800;border-radius:8px;padding:3px 8px;background:rgba(255,107,107,.14);color:#ff9b9b}.cp-pos.a{background:rgba(34,196,147,.16);color:#6fe0bb}.cp-pos.b{background:rgba(255,197,61,.14);color:#ffd27a}' +
    '.cp-d{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;padding:6px 0 10px;white-space:normal}.cp-d ol{margin:6px 0 0;padding-left:22px;line-height:1.7}.cp-noi{color:#6fe0bb;font-weight:700}' +
    '.cp-v{display:grid;grid-template-columns:minmax(120px,190px) 1fr 54px;gap:10px;align-items:center;font-size:13px;padding:5px 0}.cp-v i{display:block;height:12px;border-radius:4px;background:#3987e5;min-width:2px}.cp-v.noi i{background:#22c493}.cp-v.noi span{color:#6fe0bb;font-weight:700}.cp-v b{text-align:right;font-variant-numeric:tabular-nums}.cp-v span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '@media(max-width:700px){.cp-v{grid-template-columns:110px 1fr 46px}}';
  document.head.appendChild(css);

  $('#tab-competitor').innerHTML =
    '<div class="cp-bar" id="cp-bar"><button class="cp-c" data-c="pannelli">Pannelli tamburati</button><button class="cp-c" data-c="porte">Porte per interni</button>' +
      '<select id="cp-zona" aria-label="Zona"><option value="it">Ricerche in tutta Italia</option><option value="vf">Solo Veneto e Friuli</option></select><span class="sp"></span>' +
      '<span id="cp-quando" class="small muted"></span><button id="cp-agg" class="btn">Rileggi Google adesso</button></div>' +
    '<p id="cp-msg" class="small" role="status" style="margin:0 0 12px" hidden></p><div id="cp-corpo"></div>';

  var R = null, cat = 'pannelli', zona = 'it', aperta = '';
  try { cat = localStorage.getItem('pdlive_comp') === 'porte' ? 'porte' : 'pannelli'; } catch (e) {}
  var msg = function (t, male) { var p = $('#cp-msg'); p.hidden = !t; p.textContent = t || ''; p.style.color = male ? 'var(--bad)' : 'var(--good)'; };

  /* ---------- calcoli ---------- */
  function conti() {
    var L = R.parole.filter(function (p) { return p.cat === cat && p.serp; });
    var T = { vol: 0, conAnnunci: 0, suAnnunci: 0, persi: 0, piu: 0, costo: 0, clic: 0, top3: 0, prima: 0, righe: [] }, vis = {}, ads = {}, totVis = 0;
    L.forEach(function (p) {
      var s = p.serp, vol = cat === 'porte' && zona === 'vf' ? p.vf : p.vol, k = s.su.length, q = quota(k);
      var noi = s.org.filter(function (o) { return o.d === R.dominio; }), pos = noi.length ? noi[0].p : null, g = p.google && p.google.adesso;
      var clic = g ? g.clic : 0, persi = clic * q / (1 - q);
      // con la nostra pubblicità: uno degli annunci in alto sarebbe nostro; chi ci avrebbe cliccato comunque tra i risultati normali non si conta
      var m = Math.min(4, k + 1), comprati = vol * COPERTURA * quota(m) / m, nuovi = comprati * (1 - (pos ? ctr(pos) : 0));
      T.vol += vol; if (k) T.conAnnunci += vol; T.suAnnunci += vol * q; T.persi += persi; T.piu += nuovi; T.costo += comprati * (p.c1 + p.c2) / 2; T.clic += clic;
      if (pos) { T.prima++; if (pos <= 3) T.top3++; }
      s.org.forEach(function (o) { var c = vol * ctr(o.p) * (1 - q); vis[o.d] = (vis[o.d] || 0) + c; totVis += c; });
      s.su.concat(s.giu).filter(function (d, i, a) { return a.indexOf(d) === i; }).forEach(function (d) { var x = ads[d] = ads[d] || { d: d, su: 0, tot: 0, k: [] }; x.tot++; if (s.su.indexOf(d) >= 0) x.su++; x.k.push(p.k); });
      var st = p.storia || [], prec = st[1];
      T.righe.push({ p: p, vol: vol, pos: pos, g: g, persi: persi, k: k, delta: prec && prec.pos && pos ? prec.pos - pos : null, uscita: !!(prec && prec.pos && !pos), entrata: !!(prec && !prec.pos && pos) });
    });
    T.n = L.length;
    T.vis = Object.keys(vis).map(function (d) { return { d: d, q: totVis ? vis[d] / totVis * 100 : 0 }; }).sort(function (a, b) { return b.q - a.q; });
    T.ads = Object.keys(ads).map(function (d) { return ads[d]; }).sort(function (a, b) { return b.su - a.su || b.tot - a.tot; });
    // se ci sono abbastanza visite da annunci si usa la loro resa vera, altrimenti quella delle ricerche normali
    var v = R.visite && R.visite[cat], daAds = !!(v && v.pubblicita.n >= 50), o = v && (daAds ? v.pubblicita : v.ricerca);
    T.daAds = daAds;
    T.tasso = o && o.n >= 50 && o.conv ? o.conv / o.n : 0; T.base = o;
    var qa = T.vol ? T.conAnnunci / T.vol : 0;
    T.qa = qa; T.livello = qa < .25 ? 'poco' : (qa >= .5 && T.top3 < T.n / 3 ? 'molto' : 'medio');
    return T;
  }

  /* ---------- disegno ---------- */
  function disegna() {
    $$('#cp-bar .cp-c').forEach(function (b) { b.classList.toggle('on', b.dataset.c === cat); });
    $('#cp-zona').hidden = cat !== 'porte';
    var T = conti(), nome = cat === 'porte' ? 'porte per interni' : 'pannelli tamburati', corpo = $('#cp-corpo');
    if (!T.n) { corpo.innerHTML = '<div class="card empty">Ancora nessuna rilevazione.</div>'; return; }
    var iNoi = T.vis.map(function (x) { return x.d; }).indexOf(R.dominio), qNoi = iNoi >= 0 ? T.vis[iNoi].q : 0, primo = T.vis.filter(function (x) { return x.d !== R.dominio; })[0];
    var ult = T.righe.map(function (r) { return r.p.serp.giorno; }).sort(), aMano = T.righe.every(function (r) { return r.p.serp.fonte === 'mano'; });
    $('#cp-quando').textContent = 'Google letto il ' + dg(ult[ult.length - 1]) + (aMano ? ' (a mano)' : '') + (R.automatico ? ' · si aggiorna ogni settimana' : '');
    $('#cp-agg').disabled = !R.chiave; $('#cp-agg').title = R.chiave ? '' : 'Serve la chiave SERPAPI_KEY in Supabase';

    var pct = Math.round(T.qa * 100), frasi = [];
    if (T.livello === 'poco') frasi.push('Sui <b>' + nome + '</b> non fare pubblicità ci toglie <b>poco</b>: solo il ' + pct + '% delle ricerche ha annunci sopra i risultati. Siamo nei primi tre posti in <b>' + T.top3 + ' ricerche su ' + T.n + '</b>.');
    else {
      frasi.push('Sulle ricerche di <b>' + nome + '</b> il ' + pct + '% del volume ha annunci <b>sopra</b> i risultati normali: circa <b>' + n(T.suAnnunci) + ' clic al mese</b> vanno a chi paga.');
      frasi.push(T.prima ? 'Siamo in prima pagina in <b>' + T.prima + ' ricerche su ' + T.n + '</b>, nei primi tre posti in ' + T.top3 + '.' : 'Noi <b>non siamo in prima pagina in nessuna</b> delle ' + T.n + ' ricerche: chi cerca queste parole non ci trova tra i risultati normali.');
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
        return '<tr class="cp-r" data-k="' + esc(r.p.k) + '" tabindex="0" aria-expanded="' + ap + '"><td><b>' + esc(r.p.k) + '</b></td><td class="num">' + n(r.vol) + '</td>' +
          '<td><span class="cp-pos ' + (r.pos ? (r.pos <= 3 ? 'a' : 'b') : '') + '">' + (r.pos ? r.pos + 'º' : 'fuori') + '</span>' + diff(r) + '</td>' +
          '<td>' + (r.g ? 'posizione ' + N1.format(r.g.pos) + ' · ' + n(r.g.clic) + ' clic' : R.google ? '<span class="muted">nessun dato</span>' : '<span class="muted">—</span>') + '</td>' +
          '<td>' + alt.map(esc).join(', ') + '</td><td class="num">' + (r.k || '<span class="muted">0</span>') + '</td></tr>' +
          (ap ? '<tr><td colspan="6"><div class="cp-d"><div><b>Prima pagina di Google</b><ol>' + s.org.map(function (o) { return '<li>' + (/^https?:\/\//.test(o.u) ? '<a target="_blank" rel="noopener" href="' + esc(o.u) + '">' + dom(o.d) + '</a>' : dom(o.d)) + '</li>'; }).join('') + '</ol></div>' +
            '<div><b>Chi paga un annuncio</b><br>Sopra i risultati: ' + (s.su.map(dom).join(', ') || 'nessuno') + '<br>In fondo: ' + (s.giu.map(dom).join(', ') || 'nessuno') + '</div>' +
            '<div><b>Altro in pagina</b><br>' + ([s.ai && 'Risposta dell\'AI di Google', s.mappa && 'Mappa con le aziende vicine', s.luoghi && 'Aziende vicine sponsorizzate'].filter(Boolean).join('<br>') || 'niente') +
            '<br><br><b>Costo per clic</b><br>da ' + String(r.p.c1.toFixed(2)).replace('.', ',') + ' a ' + String(r.p.c2.toFixed(2)).replace('.', ',') + ' €' + (r.p.cs ? ' (preso da "pannelli tamburati", Google non lo indica)' : '') + '</div></div></td></tr>' : '');
      }).join('') + '</tbody></table>';

    var mostra = T.vis.slice(0, 12); if (iNoi >= 12) mostra.push(T.vis[iNoi]);
    var mx = mostra.length ? mostra[0].q : 1;
    var barre = mostra.map(function (x) { return '<div class="cp-v' + (x.d === R.dominio ? ' noi' : '') + '"><span title="' + esc(x.d) + '">' + esc(x.d) + '</span><i style="width:' + Math.max(1, x.q / mx * 100).toFixed(1) + '%"></i><b>' + N1.format(x.q) + '%</b></div>'; }).join('') +
      (iNoi < 0 ? '<div class="cp-v noi"><span>' + esc(R.dominio) + '</span><i style="width:0"></i><b>0%</b></div>' : '');
    corpo.innerHTML =
      '<div class="card"><h3>Quanto ci pesa non fare pubblicità <span class="cp-liv ' + T.livello + '">' + { poco: 'Poco', medio: 'Abbastanza', molto: 'Molto' }[T.livello] + '</span></h3>' +
        frasi.map(function (f) { return '<p class="cp-tx">' + f + '</p>'; }).join('') +
        '<div class="mini-kpi cp-k">' + kp.map(function (k) { return '<div><b>' + k[0] + '</b><span>' + k[1] + '</span><span class="muted" style="opacity:.75">' + esc(k[2]) + '</span></div>'; }).join('') + '</div>' + pubbl +
        '<p class="small muted" style="margin:12px 0 0">Gli annunci comprano spazio, non posizione: secondo Google fare pubblicità non fa salire né scendere nei risultati normali.</p></div>' +
      '<div class="card mt"><h3>Dove usciamo noi e dove escono gli altri</h3><p class="small muted" style="margin:4px 0 10px">Cliccate una ricerca per vedere tutta la prima pagina.</p><div class="table-wrap">' + tab + '</div></div>' +
      '<div class="cols2 mt"><div class="card"><h3>Chi si vede di più</h3><p class="small muted" style="margin:4px 0 10px">Quota dei clic stimati sui risultati normali della prima pagina. Verde: noi.</p>' + barre + '</div>' +
      '<div class="card"><h3>Chi fa pubblicità</h3><p class="small muted" style="margin:4px 0 10px">Aziende viste con un annuncio e in quante ricerche su ' + T.n + '.</p>' +
        (T.ads.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>Azienda</th><th class="num">Sopra i risultati</th><th class="num">In tutto</th></tr></thead><tbody>' + T.ads.slice(0, 15).map(function (x) { return '<tr title="' + esc(x.k.join(', ')) + '"><td>' + dom(x.d) + '</td><td class="num">' + x.su + '</td><td class="num">' + x.tot + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">Nessuna.</p>') + '</div></div>' +
      '<div class="card mt"><h3>Da dove vengono i numeri</h3><p class="small muted" style="line-height:1.6;margin:6px 0 0;max-width:110ch">' +
        '<b>Misurati:</b> prima pagina e annunci letti su Google dalla zona di Treviso' + (R.google ? '; posizione media e clic da Search Console, solo Italia, dal ' + dg(R.google.da) + ' al ' + dg(R.google.a) : '') + '; ricerche al mese e costo per clic dal Pianificatore di Google Ads (novembre 2025 – ottobre 2026' + (senzaCosto ? '; per alcune ricerche Google non dà il costo e si usa quello di "pannelli tamburati"' : '') + ').<br>' +
        '<b>Stimati:</b> con 1, 2, 3 o 4 annunci in alto vanno agli annunci l\'8, 13, 17 o 20% delle ricerche; un nostro annuncio comparirebbe in 6 ricerche su 10 e si dividerebbe i clic con gli altri; il costo è la media tra minimo e massimo. Servono per capire l\'ordine di grandezza, non come previsione. Gli annunci cambiano da un\'ora all\'altra.' +
        (R.chiave ? '' : '<br><b>Per l\'aggiornamento automatico</b> serve la chiave gratuita di SerpApi: in Supabase → Edge Functions → Secrets aggiungete <code>SERPAPI_KEY</code> (passaggi in _supabase/GUIDA-SUPABASE.md). Fino ad allora la classifica resta quella del ' + dg(ult[ult.length - 1]) + '.') + '</p></div>';
  }

  /* ---------- comandi ---------- */
  $('#cp-bar').addEventListener('click', function (e) { var b = e.target.closest('.cp-c'); if (!b || !R) return; cat = b.dataset.c; aperta = ''; try { localStorage.setItem('pdlive_comp', cat); } catch (x) {} disegna(); });
  $('#cp-zona').addEventListener('change', function (e) { zona = e.target.value; if (R) disegna(); });
  function apriRiga(e) { var t = e.target.closest('.cp-r'); if (!t || e.target.closest('a')) return; aperta = aperta === t.dataset.k ? '' : t.dataset.k; disegna(); var x = $$('.cp-r').filter(function (y) { return y.dataset.k === t.dataset.k; })[0]; if (x) x.focus({ preventScroll: true }); }
  $('#cp-corpo').addEventListener('click', apriRiga);
  $('#cp-corpo').addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('cp-r')) { e.preventDefault(); apriRiga(e); } });
  function carica(a, post) {
    return api(a, post).then(function (r) {
      if (!r.ok || !r.competitor) throw new Error(r.errore === 'azione' ? 'Prima va aggiornata la funzione "pd" su Supabase.' : r.errore || 'Dati non disponibili.');
      R = r; msg([r.messaggio, r.avviso].filter(Boolean).join(' '), !!r.avviso); disegna();
    }).catch(function (e) { if (e.message !== 'accesso') msg(e.message, true); });
  }
  $('#cp-agg').addEventListener('click', function () { var b = this; b.disabled = true; b.textContent = 'Leggo Google…'; carica('comp_aggiorna', true).then(function () { b.textContent = 'Rileggi Google adesso'; b.disabled = !(R && R.chiave); }); });
  $('#cp-agg').disabled = true;
  function apri(t) { if (t === 'competitor' && !R) { msg('Carico i dati…'); carica('comp_stato'); } }
  document.addEventListener('pd-tab', function (e) { apri(e.detail); });
  var att = $('.tabs button.on'); if (att) apri(att.dataset.tab);
})();
