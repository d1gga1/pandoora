/* PAN.DOOR.A — dashboard · scheda Price war (20/12/2026)
   I nostri prezzi contro quelli degli altri, solo porte battenti con cerniere a scomparsa e serratura magnetica.
   I dati degli altri arrivano dalla funzione Supabase "pd" (azioni comp_prezzi, comp_prezzi_salva); i nostri da /shop/data/products.json. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var E2 = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }), E0 = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0, useGrouping: 'always' });
  var eu = function (x) { return (Math.abs(x % 1) < .005 ? E0 : E2).format(x) + ' €'; }, eu0 = function (x) { return E0.format(x) + ' €'; };
  var dg = function (g) { var p = String(g || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : '—'; };
  function api(a, corpo) {
    var opt = { cache: 'no-store', headers: PDADM.headers() };
    if (corpo) { opt.method = 'POST'; opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(corpo); }
    return fetch(PDADM.url('a=' + a), opt).then(function (r) { if (r.status === 401) { PDADM.esci(); throw new Error('accesso'); } return r.json(); });
  }
  var css = document.createElement('style');
  css.textContent =
    '.pw-bar{display:flex;gap:10px 14px;flex-wrap:wrap;align-items:center;margin:0 0 14px}.pw-bar label{display:flex;gap:7px;align-items:center;font-size:14px;color:var(--ink-2);cursor:pointer}' +
    '#tab-prezzi .card{margin-bottom:14px}#tab-prezzi .table-wrap{max-height:none}#tab-prezzi th.num{text-align:right}.pw-tab{min-width:820px}.pw-tab td{vertical-align:middle}.pw-tab tr.pw-r{cursor:pointer}.pw-tab tr.pw-noi td{background:rgba(34,196,147,.12)}.pw-tab tr.pw-noi td:first-child{box-shadow:inset 3px 0 0 #22c493}' +
    '.pw-tab td small{display:block;color:var(--muted);font-size:12px;margin-top:2px}.pw-tab b.pz{font-size:16px}' +
    '.pw-d{font-weight:700;white-space:nowrap}.pw-d.su{color:#6fe0bb}.pw-d.giu{color:#ff9b9b}' +
    '.pw-c{display:inline-block;font-size:12px;border-radius:8px;padding:2px 8px;margin:2px 4px 2px 0;background:rgba(255,255,255,.06);color:var(--ink-2)}.pw-c.gem{background:rgba(57,135,229,.2);color:#a9cdfb;font-weight:700}' +
    '.pw-v{border-collapse:collapse;width:100%;min-width:620px;white-space:normal}.pw-v th,.pw-v td{padding:7px 10px;text-align:left;border-bottom:1px solid var(--line);font-size:13.5px;position:static;text-transform:none;letter-spacing:0}.pw-v thead th{color:var(--muted);font-size:12px}' +
    '.pw-e{font-weight:700;white-space:nowrap}.pw-e.n{color:#6fe0bb}.pw-e.l{color:#ff9b9b}.pw-e.z{color:var(--muted);font-weight:400}' +
    '.pw-tx{font-size:14.5px;line-height:1.6;color:var(--ink-2);margin:8px 0 0;max-width:95ch}.pw-tx b{color:var(--ink)}.pw-mod{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px;white-space:normal}.pw-mod input{width:110px;background:var(--page);border:1px solid var(--line-2);border-radius:9px;padding:7px 9px;color:inherit}' +
    '.pw-k{grid-template-columns:repeat(auto-fit,minmax(180px,1fr))!important;margin-top:14px}.pw-k span{display:block}';
  document.head.appendChild(css);
  var G = { lam: ['Laminate', 'laminata', 'lam'], lisc: ['Laccate lisce o incise', 'laccata', 'lac'], pan: ['Pantografate', 'pantografata', 'lac'] };
  var D = null, N = null, g = 'lam', ral = false, mis = false, man = true, aperta = '';
  $('#tab-prezzi').innerHTML = '<p id="pw-msg" class="small" role="status" style="margin:0 0 12px" hidden></p><div id="pw-corpo"></div>';
  var msg = function (t, male) { var p = $('#pw-msg'); p.hidden = !t; p.textContent = t || ''; p.style.color = male ? 'var(--bad)' : 'var(--good)'; };

  /* ---------- conti: tutti i prezzi senza IVA, per la stessa richiesta ---------- */
  function conti() {
    var isRal = ral && g !== 'lam', noi = N.linee[G[g][1]], L = [];
    D.porte.filter(function (x) { return x.g === g; }).forEach(function (x) {
      var lordo = isRal && mis ? x.ralmis : isRal ? x.ral : mis ? x.mis : x.p;
      if (lordo == null) { L.push({ x: x, no: isRal && x.ral == null && mis && x.mis == null ? 'Non la fanno in RAL né su misura' : isRal && x.ral == null ? 'Solo i colori a listino' : 'Solo misure fisse' }); return; }
      var netto = x.iva === 'e' ? lordo : lordo / 1.22, m = x.man == null ? D.maniglia : x.man, tot = netto + (man ? m : 0);
      L.push({ x: x, lordo: lordo, netto: netto, man: m, tot: tot, d: tot - noi });
    });
    L.sort(function (a, b) { return (a.no ? 1 : 0) - (b.no ? 1 : 0) || a.tot - b.tot; });
    return { noi: noi, L: L, si: L.filter(function (r) { return !r.no; }), isRal: isRal };
  }
  var pct = function (r, noi) { return Math.round(Math.abs(noi - r.tot) / r.tot * 100); };   // di quanto siamo sopra o sotto di loro
  function contro(r, noi) {
    var d = noi - r.tot; if (Math.abs(d) < 5) return '<span class="pw-d">Pari</span>';
    return '<span class="pw-d ' + (d < 0 ? 'su' : 'giu') + '">' + (d < 0 ? 'Noi ' + eu0(-d) + ' in meno' : 'Noi ' + eu0(d) + ' in più') + '</span><small>' + pct(r, noi) + '% ' + (d < 0 ? 'in meno' : 'in più') + '</small>';
  }
  function disegna() {
    var T = conti(), noi = T.noi, n = T.si.length, meno = T.si.filter(function (r) { return r.tot < noi - 5; }), chiede = (T.isRal ? 'in una tinta RAL' : g === 'lam' ? 'bianca' : 'bianca') + (mis ? ', su misura' : ', 80 × 210');
    var gem = T.si.filter(function (r) { return r.x.gemella; })[0], primo = T.si[0], ult = T.si[n - 1];
    var fr = [];
    if (!n) fr.push('Per una porta <b>' + chiede + '</b> nessuno dei negozi controllati pubblica un prezzo. Noi: <b>' + eu(noi) + '</b> + IVA.');
    else {
      fr.push(!meno.length ? 'Per una porta <b>' + chiede + '</b> ' + (primo.tot < noi + 5 ? 'siamo <b>pari al più economico</b>, ' + esc(primo.x.az + ' ' + primo.x.mod) + ': ' + eu(noi) + ' contro ' + eu0(primo.tot) + '.' : 'siamo <b>i più economici</b>: ' + eu(noi) + ' contro ' + eu0(primo.tot) + ' del primo degli altri.') :
        'Per una porta <b>' + chiede + '</b> costano meno di noi <b>' + meno.length + ' porte su ' + n + '</b>. La più economica è ' + esc(primo.x.az + ' ' + primo.x.mod) + ', ' + eu0(primo.tot) + ' contro i nostri ' + eu(noi) + '.');
      if (gem && n > 1) fr.push('La porta più simile alla nostra è <b>' + esc(gem.x.az + ' ' + gem.x.mod) + '</b>: ' + (Math.abs(gem.d) < 5 ? 'siamo pari.' : gem.d > 0 ? 'costa ' + eu0(gem.d) + ' più della nostra.' : 'costa ' + eu0(-gem.d) + ' meno della nostra.'));
      var chiusi = T.L.length - n; if (chiusi) fr.push((chiusi === 1 ? 'Un altro negozio non la vende' : 'Altri ' + chiusi + ' modelli non si possono avere') + ' ' + (T.isRal && mis ? 'in RAL su misura' : T.isRal ? 'in RAL' : 'su misura') + '.');
    }
    var media = n ? T.si.reduce(function (s, r) { return s + r.tot; }, 0) / n : 0;
    var kp = [[eu(noi), 'il nostro prezzo', 'IVA esclusa, maniglia compresa'], [n ? (meno.length + 1) + 'º su ' + (n + 1) : '—', 'posto per prezzo', '1º = il più economico'], [n ? eu0(media) : '—', 'media degli altri', n ? (media > noi ? 'noi ' + Math.round((media - noi) / media * 100) + '% sotto' : 'noi ' + Math.round((noi - media) / media * 100) + '% sopra') : ''], [n ? eu0(primo.tot) + ' – ' + eu0(ult.tot) : '—', 'dal meno caro al più caro', n + (n === 1 ? ' modello' : ' modelli')]];
    var righe = T.si.map(function (r) { return { tot: r.tot, h: riga(r, noi) }; });
    righe.push({ tot: noi - .001, h: '<tr class="pw-noi"><td><b>Pan.door.a (noi)</b><small>' + { lam: 'Porta Bianco e altre 3 laminate', lisc: 'Porta 2 Bugne e 3 Bugne Freeze', pan: 'Essential Y, Horizon, Panto 2 e le altre' }[g] + '</small></td><td>' + eu(noi) + '<small>IVA esclusa</small></td><td class="num"><b class="pz">' + eu(noi) + '</b></td><td></td><td style="white-space:normal"><span class="pw-c">3 cerniere AGB</span><span class="pw-c">maniglia compresa</span><span class="pw-c">su misura compreso</span></td></tr>' });
    righe.sort(function (a, b) { return a.tot - b.tot; });
    $('#pw-corpo').innerHTML =
      '<div class="pw-bar"><div class="seg" id="pw-g">' + Object.keys(G).map(function (k) { return '<button data-g="' + k + '"' + (k === g ? ' class="on"' : '') + '>' + G[k][0] + '</button>'; }).join('') + '</div>' +
        (g === 'lam' ? '' : '<div class="seg" id="pw-ral"><button data-v=""' + (ral ? '' : ' class="on"') + '>Bianca</button><button data-v="1"' + (ral ? ' class="on"' : '') + '>Tinta RAL</button></div>') +
        '<div class="seg" id="pw-mis"><button data-v=""' + (mis ? '' : ' class="on"') + '>80 × 210</button><button data-v="1"' + (mis ? ' class="on"' : '') + '>Su misura</button></div>' +
        '<label><input type="checkbox" id="pw-man"' + (man ? ' checked' : '') + '>Aggiungi la maniglia a chi non la dà</label></div>' +
      '<div class="card"><h3>' + G[g][0] + ': come siamo messi</h3>' + fr.map(function (f) { return '<p class="pw-tx">' + f + '</p>'; }).join('') +
        '<div class="mini-kpi pw-k">' + kp.map(function (k) { return '<div><b>' + k[0] + '</b><span>' + k[1] + '</span><span class="muted">' + esc(k[2]) + '</span></div>'; }).join('') + '</div>' +
        '<p class="pw-tx"><b>Cosa fare.</b> ' + esc(D.fare[g]) + '</p></div>' +
      '<div class="card"><h3>Porta per porta</h3><p class="small muted" style="margin:4px 0 10px">Solo battenti con cerniere a scomparsa e serratura magnetica. Cliccate una riga per il confronto completo.</p><div class="table-wrap"><table class="tbl pw-tab"><thead><tr><th>Porta</th><th>Prezzo sul loro sito</th><th class="num">Prezzo a confronto</th><th>Contro di noi</th><th>Dove è diversa dalla nostra</th></tr></thead><tbody>' +
        righe.map(function (r) { return r.h; }).join('') + T.L.filter(function (r) { return r.no; }).map(function (r) { return riga(r, noi); }).join('') + '</tbody></table></div></div>' +
      '<div class="card"><h3>Sembrano più economiche, ma non sono la stessa porta</h3><p class="small muted" style="margin:4px 0 10px">Tenute fuori dal confronto. Utili quando un cliente dice "da un\'altra parte costa meno".</p><div class="table-wrap"><table class="tbl"><thead><tr><th>Porta</th><th>Prezzo</th><th>Perché non si confronta</th></tr></thead><tbody>' +
        D.fuori.map(function (f) { return '<tr><td><a href="' + esc(f.u) + '" target="_blank" rel="noopener"><b>' + esc(f.az) + '</b></a><br>' + esc(f.mod) + '</td><td style="white-space:nowrap">' + esc(f.prezzo) + '</td><td style="white-space:normal;min-width:260px">' + esc(f.perche) + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<div class="card"><h3>Come sono fatti i conti</h3><p class="small muted" style="line-height:1.6;margin:6px 0 0;max-width:110ch">Tutti i prezzi sono portati <b>senza IVA</b>. Dove il sito non scrive se l\'IVA è compresa la consideriamo compresa (è segnato nella riga). La maniglia è la più economica che vendono loro; se non la indicano contiamo ' + eu(D.maniglia) + '. Spedizione e montaggio restano fuori perché quasi nessuno li pubblica. I nostri prezzi arrivano dallo shop e si aggiornano da soli; quelli degli altri sono stati letti il giorno scritto in ogni riga: si possono correggere aprendo la riga.</p></div>';
    agganci();
  }
  $('#pw-corpo').addEventListener('click', function (e) { if (!e.target.closest('#pw-sa,#pw-an')) msg(''); });
  function riga(r, noi) {
    var x = r.x, ap = aperta === x.id, peg = [], meg = [];
    D.voci.forEach(function (v) { var s = x.s[v[0]]; if (!s) return; if (s[1] === -1) peg.push(s[0]); if (s[1] === 1) meg.push(s[0]); });
    var ivaT = { e: 'IVA esclusa', i: 'IVA inclusa', n: 'IVA non scritta' }[x.iva];
    return '<tr class="pw-r" data-id="' + esc(x.id) + '" tabindex="0" aria-expanded="' + ap + '"><td><b>' + esc(x.az) + '</b><small>' + esc(x.mod) + ' · ' + esc(x.neg) + '</small></td>' +
      (r.no ? '<td colspan="3" class="muted">' + esc(r.no) + '</td>' : '<td>' + (x.da ? 'da ' : '') + eu(r.lordo) + '<small>' + ivaT + ' · ' + dg(x.giorno) + '</small></td><td class="num"><b class="pz">' + eu0(r.tot) + '</b></td><td>' + contro(r, noi) + '</td>') +
      '<td style="white-space:normal;min-width:240px">' + (x.gemella ? '<span class="pw-c gem">copertina da 8 mm come noi</span>' : '') + '<span class="pw-c">' + esc(x.s.cer[0]) + '</span><span class="pw-c">' + (x.s.pan[0] === 'Non scritte' ? 'copertine non descritte' : esc(x.s.pan[0])) + '</span><span class="pw-c">su misura: ' + (x.s.mis[0].indexOf('No') === 0 ? 'no' : x.mis ? 'sì, a pagamento' : 'in parte') + '</span></td></tr>' +
      (ap ? '<tr><td colspan="5">' + dettaglio(r, noi, peg, meg) + '</td></tr>' : '');
  }
  function dettaglio(r, noi, peg, meg) {
    var x = r.x, nostre = {}, k; for (k in D.noi.tutte) nostre[k] = D.noi.tutte[k]; for (k in D.noi[G[g][2]]) nostre[k] = D.noi[G[g][2]][k];
    var voto = function (v) { return v === -1 ? '<span class="pw-e n">Meglio noi</span>' : v === 1 ? '<span class="pw-e l">Meglio loro</span>' : v === 0 ? '<span class="pw-e z">Uguale</span>' : '<span class="pw-e z">Non si sa</span>'; };
    var calc = r.no ? '' : '<p class="pw-tx">Il conto: ' + eu(r.lordo) + (x.iva === 'e' ? '' : ' ÷ 1,22 = ' + eu(r.netto)) + (man ? ' + maniglia ' + eu(r.man) + (x.man == null ? ' (stimata)' : '') : '') + ' = <b>' + eu(r.tot) + '</b> senza IVA. Noi <b>' + eu(noi) + '</b>.</p>';
    return '<div style="white-space:normal">' + calc + '<div class="table-wrap" style="margin-top:10px"><table class="pw-v"><thead><tr><th></th><th>' + esc(x.az) + '</th><th>Noi</th><th>Chi è meglio</th></tr></thead><tbody>' +
      D.voci.map(function (v) { var s = x.s[v[0]] || ['Non scritto', null]; return '<tr><th>' + esc(v[1]) + '</th><td>' + esc(s[0]) + '</td><td>' + esc(nostre[v[0]] || '—') + '</td><td>' + voto(s[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      (x.nota ? '<p class="pw-tx">' + esc(x.nota) + '</p>' : '') +
      '<div class="pw-mod"><a class="ghost" style="display:inline-block;padding:7px 12px" href="' + esc(x.u) + '" target="_blank" rel="noopener">Apri la loro pagina</a><label for="pw-np">Prezzo cambiato? Bianca 80 × 210, come scritto sul sito</label><input id="pw-np" inputmode="decimal" placeholder="' + E2.format(x.p) + '"><button class="btn" id="pw-sa">Salva</button>' + (x.cambiato ? '<button class="ghost" id="pw-an">Torna a ' + eu(x.prima) + '</button>' : '') + '</div></div>';
  }
  function salva(p) { return api('comp_prezzi_salva', { id: aperta, prezzo: p }).then(function (r) { if (!r.ok) throw new Error(r.errore); D = r; msg(p === null ? 'Prezzo di partenza ripristinato.' : 'Prezzo salvato.'); disegna(); }).catch(function (e) { if (e.message !== 'accesso') msg(e.message, true); }); }
  function agganci() {
    $$('#pw-g button').forEach(function (b) { b.onclick = function () { g = b.dataset.g; aperta = ''; disegna(); }; });
    $$('#pw-ral button').forEach(function (b) { b.onclick = function () { ral = !!b.dataset.v; disegna(); }; });
    $$('#pw-mis button').forEach(function (b) { b.onclick = function () { mis = !!b.dataset.v; disegna(); }; });
    $('#pw-man').onchange = function () { man = this.checked; disegna(); };
    $$('.pw-r').forEach(function (t) {
      var apri = function () { var id = t.dataset.id; aperta = aperta === id ? '' : id; disegna(); var y = $$('.pw-r').filter(function (z) { return z.dataset.id === id; })[0]; if (y) y.focus({ preventScroll: true }); };
      t.onclick = apri; t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); apri(); } };
    });
    var s = $('#pw-sa'); if (s) s.onclick = function () { var v = $('#pw-np').value.trim().replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); if (!v || isNaN(+v)) { msg('Scrivete il prezzo in numeri, per esempio 349,90.', true); return; } s.disabled = true; salva(+v).then(function () { s.disabled = false; }); };
    var a = $('#pw-an'); if (a) a.onclick = function () { salva(null); };
  }
  function carica() {
    msg('Carico i prezzi…');
    return Promise.all([api('comp_prezzi'), fetch('/shop/data/products.json', { cache: 'no-cache' }).then(function (r) { return r.json(); })]).then(function (x) {
      if (!x[0].prezzi) throw new Error('Prima va aggiornata la funzione "pd" su Supabase.');
      D = x[0]; N = { linee: x[1].pricing.door.lines }; msg(''); disegna();
    }).catch(function (e) { if (e.message !== 'accesso') msg(e.message, true); });
  }
  var letto = 0;
  function apri(t) { if (t === 'prezzi' && (!D || Date.now() - letto > 300000)) { letto = Date.now(); carica(); } }   // 21/12/2026: si rilegge dopo 5 minuti
  document.addEventListener('pd-tab', function (e) { apri(e.detail); });
  var att = $('.tabs button.on'); if (att) apri(att.dataset.tab);
})();
