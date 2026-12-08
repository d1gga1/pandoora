/* PAN.DOOR.A — dashboard · scheda Google (04/12/2026, come su Danova): controlla quali pagine della sitemap sono già su Google
   (API "Controllo URL" di Search Console, solo lettura) e dà l'elenco di quelle da far indicizzare a mano.
   Il lavoro lo fa la funzione Supabase "pd" (azioni google_stato, google_controlla, google_sitemap, google_auto, google_fatta). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NF = new Intl.NumberFormat('it-IT');
  var dt = function (t) { if (!t) return '—'; var d = new Date(t * 1000); return d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: '2-digit' }); };
  function api(a, corpo) {
    var opt = { cache: 'no-store', headers: PDADM.headers() };
    if (corpo) { opt.method = 'POST'; opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(corpo); }
    return fetch(PDADM.url('a=' + a), opt).then(function (r) { if (r.status === 401) { PDADM.esci(); throw new Error('accesso'); } return r.json(); });
  }
  var inp = 'background:var(--page);border:1px solid var(--line-2);border-radius:8px;padding:7px;color:inherit';
  $('#tab-google').innerHTML =
    '<div class="card">' +
      '<h3>Indicizzazione su Google · <span id="gg-dom"></span></h3>' +
      '<p class="muted small" style="margin:6px 0 14px">Controlla le pagine della sitemap con Search Console e vi dice quali <b>non</b> sono ancora su Google. ' +
      'Google non permette di chiedere l\'indicizzazione via API: per quelle pagine usate "Apri in Search Console" → <i>Richiedi indicizzazione</i>. ' +
      'Google fa circa 2.000 controlli al giorno: con "Tutte le lingue" si parte dalle pagine mai controllate, italiano per primo; se il limite finisce, si riprende il giorno dopo.</p>' +
      '<div id="gg-kpi" class="mini-kpi" style="grid-template-columns:repeat(5,1fr);margin-bottom:14px"></div>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
        '<label class="small">Lingua <select id="gg-lg" style="' + inp + '"><option value="">Tutte le lingue</option><option value="it">Italiano</option>' +
          'en de fr es pt nl pl cs sk sl hr sr sq ro hu bg el tr ar zh sv da no fi et lt lv'.split(' ').map(function (l) { return '<option value="' + l + '">' + l.toUpperCase() + '</option>'; }).join('') + '</select></label>' +
        '<button id="gg-tutto" class="btn">Controlla le pagine</button>' +
        '<button id="gg-stop" class="ghost" hidden>Ferma</button>' +
        '<button id="gg-sitemap" class="ghost">Reinvia la sitemap a Google</button>' +
        '<button id="gg-agg" class="ghost">Aggiorna</button>' +
      '</div>' +
      '<p id="gg-msg" class="small" style="margin:12px 0 0" hidden></p>' +
      '<h3 class="mt">Ogni mattina in automatico</h3>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span id="gg-auto-t" class="small"></span><button id="gg-auto" class="ghost" hidden></button></div>' +
      '<p id="gg-auto-u" class="small muted" style="margin:6px 0 0"></p>' +
      '<h3 class="mt">Le 11 pagine di oggi <span id="gg-oggi-n" class="muted"></span></h3>' +
      '<p class="muted small" style="margin:6px 0 10px">Per ognuna: Apri in Search Console → <i>Richiedi indicizzazione</i> → segnatela Fatta. Quelle non segnate tornano domani.</p>' +
      '<div id="gg-oggi" class="small"></div>' +
      '<div id="gg-motivi" class="mt"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap" class="mt">' +
        '<h3 style="margin:0">Pagine non ancora su Google</h3>' +
        '<span style="display:flex;gap:8px"><input id="gg-filtro" placeholder="Filtra…" style="' + inp + '"><button id="gg-copia" class="ghost">Copia i link</button></span>' +
      '</div>' +
      '<div id="gg-lista" class="small" style="margin-top:10px;max-height:60vh;overflow:auto"></div>' +
    '</div>';
  var ultimo = null, ferma = false, lavora = false;
  var msg = function (t, male) { var p = $('#gg-msg'); p.hidden = !t; p.textContent = t || ''; p.style.color = male ? 'var(--bad)' : 'var(--good)'; };
  function ispeziona(r, u) { return 'https://search.google.com/search-console/inspect?resource_id=' + encodeURIComponent(r.proprieta) + '&id=' + encodeURIComponent(u); }
  function visibili() { var f = ($('#gg-filtro').value || '').toLowerCase(); return (ultimo ? ultimo.non : []).filter(function (x) { return !f || (x.url + ' ' + x.stato).toLowerCase().indexOf(f) >= 0; }); }
  function lista() {
    var r = ultimo, v = visibili();
    $('#gg-lista').innerHTML = !r ? '' : !v.length ? '<span class="muted">' + (r.controllate ? 'Nessuna: tutte le pagine controllate sono su Google 🎉' : 'Ancora nessun controllo fatto.') + '</span>' :
      '<table style="width:100%;border-collapse:collapse">' + v.map(function (x) {
        return '<tr style="border-top:1px solid var(--line)"><td style="padding:6px 8px 6px 0;word-break:break-all">' + esc(x.url) + '</td>' +
          '<td style="padding:6px 8px" class="muted">' + esc(x.stato || x.verdetto) + '</td>' +
          '<td style="padding:6px 8px;white-space:nowrap" class="muted" title="Ultima scansione di Google">' + dt(x.crawl) + '</td>' +
          '<td style="padding:6px 0;white-space:nowrap"><a class="ghost" target="_blank" rel="noopener" href="' + esc(ispeziona(r, x.url)) + '">Apri in Search Console</a></td></tr>';
      }).join('') + '</table>';
  }
  var autoAcceso = false;
  function mostraAuto(x) {
    var b = $('#gg-auto'); b.hidden = !x; b.disabled = false;
    if (!x) { $('#gg-auto-t').textContent = 'Prima va aggiornata la funzione "pd" su Supabase.'; return; }
    autoAcceso = x.acceso;
    $('#gg-auto-t').innerHTML = (x.acceso ? '<b style="color:var(--good)">Acceso</b>' : '<b>Spento</b>') + ' · ogni giorno dalle 3 alle 7: sitemap a Google, controllo pagine e 11 pagine pronte';
    b.textContent = x.acceso ? 'Spegni' : 'Accendi';
    $('#gg-auto-u').textContent = x.quando ? 'Ultimo: ' + new Date(x.quando * 1000).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' · ' + x.esito : '';
    $('#gg-auto-u').style.color = x.errore ? 'var(--bad)' : '';
  }
  function mostraOggi() {
    var r = ultimo, v = (r && r.oggi) || [];
    $('#gg-oggi-n').textContent = v.length ? '· ' + v.filter(function (x) { return x.fatta; }).length + ' su ' + v.length + ' fatte' : '';
    $('#gg-oggi').innerHTML = !v.length ? '<span class="muted">Nessuna pagina da chiedere: fate prima un controllo con "Controlla le pagine".</span>' :
      '<table style="width:100%;border-collapse:collapse">' + v.map(function (x, i) {
        return '<tr style="border-top:1px solid var(--line)' + (x.fatta ? ';opacity:.5' : '') + '"><td style="padding:8px 8px 8px 0;word-break:break-all">' + esc(x.url) + '<span class="muted" style="display:block">' + esc(x.su_google ? 'Ora è su Google' : x.stato) + '</span></td>' +
          '<td style="padding:8px 0;white-space:nowrap;text-align:right"><a class="ghost" target="_blank" rel="noopener" href="' + esc(ispeziona(r, x.url)) + '">Apri in Search Console</a> ' +
          '<button class="ghost" data-fatta="' + i + '" aria-pressed="' + !!x.fatta + '">' + (x.fatta ? '✓ Fatta' : 'Segna Fatta') + '</button></td></tr>';
      }).join('') + '</table>';
  }
  $('#gg-oggi').addEventListener('click', function (e) {
    var b = e.target.closest('[data-fatta]'); if (!b) return;
    var x = ultimo.oggi[+b.dataset.fatta], nuova = !x.fatta; b.disabled = true;
    api('google_fatta', { url: x.url, fatta: nuova }).then(function (r) { if (!r.ok) throw new Error(r.errore); x.fatta = nuova; ultimo.oggi.forEach(function (y) { if (y.url === x.url) y.fatta = nuova; }); mostraOggi(); })
      .catch(function (er) { b.disabled = false; if (er.message !== 'accesso') msg(er.message, true); });
  });
  $('#gg-auto').addEventListener('click', function () {
    var b = this; b.disabled = true;
    api('google_auto', { acceso: !autoAcceso }).then(function (r) { if (!r.ok) throw new Error(r.errore); mostraAuto(r.auto); msg(r.auto.acceso ? 'Automatico acceso.' : 'Automatico spento.'); })
      .catch(function (e) { b.disabled = false; if (e.message !== 'accesso') msg(e.message, true); });
  });
  function mostra(r) {
    ultimo = r; mostraAuto(r.auto); mostraOggi();
    $('#gg-dom').textContent = r.dominio || '';
    $('#gg-kpi').innerHTML = [
      ['Pagine in sitemap', r.in_sitemap], ['Su Google', r.indicizzate], ['Non su Google', r.non_indicizzate], ['Mai controllate', r.mai], ['Controlli ultime 24 ore', r.controlli_24h]
    ].map(function (k) { return '<div><b>' + NF.format(k[1] || 0) + '</b><span class="muted small" style="display:block">' + k[0] + '</span></div>'; }).join('');
    var m = r.motivi || {};
    $('#gg-motivi').innerHTML = Object.keys(m).length ? '<div class="small">' + Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).map(function (k) { return '<span class="ghost" style="display:inline-block;margin:0 6px 6px 0;cursor:pointer" data-m="' + esc(k) + '">' + esc(k) + ' · <b>' + m[k] + '</b></span>'; }).join('') + '</div>' : '';
    if (!r.configurato) msg('Manca il collegamento con Google: seguite la guida _supabase/GUIDA-SUPABASE.md (segreto GOOGLE_SA_JSON in Supabase).', true);
    lista();
  }
  $('#gg-motivi').addEventListener('click', function (e) { var s = e.target.closest('[data-m]'); if (!s) return; var f = $('#gg-filtro'); f.value = f.value === s.dataset.m ? '' : s.dataset.m; lista(); });
  $('#gg-filtro').addEventListener('input', lista);
  $('#gg-copia').addEventListener('click', function () {
    var t = visibili().map(function (x) { return x.url; }).join('\n'); if (!t) return;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { msg(visibili().length + ' link copiati.'); }, function () { msg('Copia non riuscita: selezionate i link a mano.', true); });
  });
  function carica() {
    return api('google_stato').then(function (r) { if (!r.ok) throw new Error(r.errore); msg(''); mostra(r); }).catch(function (e) { if (e.message !== 'accesso') msg(e.message, true); });
  }
  function finito(fatti, r) {
    var s = $('#gg-lg'), t = fatti ? 'Fatto: ' + fatti + ' pagine controllate.' : 'Niente da controllare: le pagine sono già state controllate di recente.';
    if (!s.value || !r.mai) return t;
    return (fatti ? t + ' ' : '') + 'Le pagine in "' + s.options[s.selectedIndex].text + '" sono tutte controllate. Nelle altre lingue ne restano ' + NF.format(r.mai) + ' mai controllate: scegliete "Tutte le lingue" e ripremete "Controlla le pagine".';
  }
  function giro(fatti) {
    if (ferma) { fine('Fermato: ' + fatti + ' pagine controllate.'); return; }
    api('google_controlla', { quanti: 30, lingua: $('#gg-lg').value }).then(function (r) {
      if (!r.ok) throw new Error(r.errore);
      fatti += r.controllati; mostra(r);
      if (r.fermato) { fine(r.fermato, true); return; }
      if (!r.controllati) { fine(finito(fatti, r)); return; }
      msg('Controllo in corso… ' + fatti + ' pagine controllate (restano ' + r.mai + ' mai controllate).');
      giro(fatti);
    }).catch(function (e) { fine(e.message, true); });
  }
  function fine(t, male) { lavora = false; $('#gg-tutto').disabled = false; $('#gg-stop').hidden = true; msg(t, male); }
  $('#gg-tutto').addEventListener('click', function () {
    if (lavora) return; lavora = true; ferma = false;
    this.disabled = true; $('#gg-stop').hidden = false; msg('Controllo in corso…'); giro(0);
  });
  $('#gg-stop').addEventListener('click', function () { ferma = true; msg('Mi fermo dopo questo blocco…'); });
  $('#gg-agg').addEventListener('click', carica);
  $('#gg-sitemap').addEventListener('click', function () {
    var b = this; b.disabled = true;
    api('google_sitemap', {}).then(function (r) { if (!r.ok) throw new Error(r.errore); mostra(r); msg(r.messaggio); }).catch(function (e) { msg(e.message, true); }).then(function () { b.disabled = false; });
  });
  function apri(t) { if (t === 'google' && !lavora) carica(); }
  document.addEventListener('pd-tab', function (e) { apri(e.detail); });
  var att = $('.tabs button.on'); if (att) apri(att.dataset.tab);
})();
