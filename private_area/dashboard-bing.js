/* PAN.DOOR.A — dashboard · scheda Bing (04/12/2026, come su Danova): un pulsante che manda a Bing i prossimi 100 link
   della lista private_area/bing-lista.txt (se manca, della sitemap), saltando quelli già inviati.
   Il lavoro vero lo fa la funzione Supabase "pd" (azioni bing_stato, bing_invia, bing_reinvia, bing_conta, bing_segna, bing_azzera). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NF = new Intl.NumberFormat('it-IT');
  var dt = function (t) { var d = new Date(t * 1000); return d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: '2-digit' }) + ' ' + d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }); };
  function api(a, corpo) {
    var opt = { cache: 'no-store', headers: PDADM.headers() };
    if (corpo) { opt.method = 'POST'; opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(corpo); }
    return fetch(PDADM.url('a=' + a), opt).then(function (r) { if (r.status === 401) { PDADM.esci(); throw new Error('accesso'); } return r.json(); });
  }
  var CAMPO = 'background:var(--page);border:1px solid var(--line-2);border-radius:8px;padding:8px;color:inherit';
  var box = $('#tab-bing');
  box.innerHTML =
    '<div class="card" style="max-width:860px">' +
      '<h3>Invio link a Bing · <span id="bg-dom"></span></h3>' +
      '<p class="muted small" style="margin:6px 0 14px">Mettete i link (uno per riga; vengono usati solo quelli di pandooragroup.it) in <b>private_area/bing-lista.txt</b> e pubblicate il sito. ' +
      'Ogni clic manda a Bing i prossimi link non ancora inviati (fino alla quota del giorno: per Pandoora 10.000, in blocchi da 500). Se il file non c\'è o è vuoto, usa la sitemap del sito (tutte le lingue).</p>' +
      '<div id="bg-kpi" class="mini-kpi" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin-bottom:14px"></div>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
        '<label class="small">Quanti <input id="bg-n" type="number" min="1" max="10000" value="10000" style="width:80px;background:var(--page);border:1px solid var(--line-2);border-radius:8px;padding:7px;color:inherit"></label>' +
        '<button id="bg-invia" class="btn">Invia i prossimi 100 a Bing</button>' +
        '<button id="bg-agg" class="ghost">Aggiorna</button>' +
      '</div>' +
      '<h3 class="mt">Invio automatico</h3>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span id="bg-auto-t" class="small"></span><button id="bg-auto" class="ghost" hidden></button></div>' +
      '<p id="bg-auto-u" class="small muted" style="margin:6px 0 0"></p>' +
      '<h3 class="mt">Reinvia pagine a Bing</h3>' +
      '<p class="muted small" style="margin:6px 0 10px">Rimanda a Bing anche le pagine già inviate, quando volete. Si parte da quelle mandate da più tempo, fino al numero in "Quanti" e alla quota del giorno.</p>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
        '<select id="bg-lingua" aria-label="Lingua" style="' + CAMPO + '"><option value="">Tutte le lingue</option></select>' +
        '<input id="bg-parola" type="text" aria-label="Parola nel link" placeholder="Parola nel link (es. porte-interne)" style="' + CAMPO + ';width:240px">' +
        '<button id="bg-reinvia" class="btn">Reinvia a Bing</button>' +
      '</div>' +
      '<details style="margin-top:10px"><summary class="small muted" style="cursor:pointer">Oppure reinvia solo pagine precise</summary>' +
        '<textarea id="bg-re-t" rows="5" aria-label="Link da reinviare" style="' + CAMPO + ';width:100%;margin-top:8px" placeholder="Un link per riga, es. https://pandooragroup.it/porte/ oppure /porte/"></textarea>' +
        '<button id="bg-re-link" class="ghost" style="margin-top:8px">Reinvia questi link</button>' +
      '</details>' +
      '<p id="bg-msg" class="small" style="margin:12px 0 0" role="status" hidden></p>' +
      '<div id="bg-esito"></div>' +
      '<h3 class="mt">Prossimi in coda</h3><div id="bg-prossimi" class="small muted"></div>' +
      '<h3 class="mt">Invii fatti</h3><div id="bg-storico" class="small"></div>' +
      '<details class="mt"><summary class="small muted" style="cursor:pointer">Segna come già inviati (link mandati a mano su Bing)</summary>' +
        '<textarea id="bg-segna-t" rows="6" style="width:100%;margin-top:8px;background:var(--page);border:1px solid var(--line-2);border-radius:8px;padding:8px;color:inherit" placeholder="Incollate qui i link, uno per riga"></textarea>' +
        '<div style="display:flex;gap:10px;margin-top:8px"><button id="bg-segna" class="ghost">Segna come inviati</button><button id="bg-azzera" class="ghost" style="color:var(--bad)">Azzera lo storico</button></div>' +
      '</details>' +
    '</div>';
  var msg = function (t, male) { var p = $('#bg-msg'); p.hidden = !t; p.textContent = t || ''; p.style.color = male ? 'var(--bad)' : 'var(--good)'; };
  var quotaOggi = 10000;
  function esito(r) {
    msg('Fatto: ' + NF.format(r.inviati.length) + ' link inviati a Bing.' + (r.avviso ? ' Poi: ' + r.avviso : ''), !!r.avviso);
    $('#bg-esito').innerHTML = '<details class="mt"><summary class="small" style="cursor:pointer">Vedi i ' + r.inviati.length + ' link inviati</summary><div class="small muted" style="margin-top:6px">' + r.inviati.map(esc).join('<br>') + '</div></details>';
    mostra(r);
  }
  function reinvia(scelta, b, poi) {
    var testo = b.textContent;
    var blocca = function (si) { ['#bg-invia', '#bg-reinvia', '#bg-re-link'].forEach(function (x) { $(x).disabled = si; }); };
    blocca(true); b.textContent = 'Controllo…'; msg(''); $('#bg-esito').innerHTML = '';
    api('bing_conta', scelta).then(function (c) {
      if (!c.ok) throw new Error(c.errore);
      if (c.trovati === undefined) throw new Error('Prima va aggiornata la funzione "pd" su Supabase (file _supabase/2-edge-function-pd.ts).');
      var max = Math.min(Math.max(1, +$('#bg-n').value || 10000), quotaOggi), n = Math.min(c.trovati, max);
      if (!confirm('Reinviare a Bing ' + NF.format(n) + (n === 1 ? ' pagina?' : ' pagine?') + (n < c.trovati ? ' (su ' + NF.format(c.trovati) + ' trovate)' : ''))) return carica();
      b.textContent = 'Invio in corso…';
      scelta.quanti = n;
      return api('bing_reinvia', scelta).then(function (r) { if (!r.ok) throw new Error(r.errore); esito(r); if (poi) poi(); });
    }).catch(function (e) { if (e.message !== 'accesso') return carica().then(function () { msg(e.message, true); }); })
      .then(function () { if (/…$/.test(b.textContent)) b.textContent = testo; $('#bg-reinvia').disabled = $('#bg-re-link').disabled = quotaOggi < 1; });
  }
  var autoAcceso = false;
  function mostraAuto(x) {
    var b = $('#bg-auto'); b.hidden = !x; b.disabled = false;
    if (!x) { $('#bg-auto-t').textContent = 'Prima va aggiornata la funzione "pd" su Supabase.'; return; }
    autoAcceso = x.acceso;
    $('#bg-auto-t').innerHTML = x.acceso ? '<b style="color:var(--good)">Acceso</b> · ogni giorno alle 6, tutte le pagine' : '<b>Spento</b> · se lo accendete, ogni giorno alle 6 manda tutte le pagine';
    b.textContent = x.acceso ? 'Spegni' : 'Accendi';
    $('#bg-auto-u').textContent = x.quando ? 'Ultimo: ' + dt(x.quando) + ' · ' + x.esito : '';
    $('#bg-auto-u').style.color = x.quando && !x.completo ? 'var(--bad)' : '';
  }
  function mostra(r) {
    mostraAuto(r.auto);
    var q = r.quota;
    $('#bg-dom').textContent = r.dominio || '';
    $('#bg-kpi').innerHTML = [
      ['Link in lista', NF.format(r.in_lista || 0)], ['Già inviati', NF.format(r.gia_inviati || 0)],
      ['Da inviare', NF.format(r.restano || 0)], ['Quota Bing oggi', q ? NF.format(q.giorno) : '?']
    ].map(function (k) { return '<div><b>' + k[1] + '</b><span class="muted small" style="display:block">' + k[0] + '</span></div>'; }).join('');
    $('#bg-prossimi').innerHTML = (r.prossimi || []).length ? r.prossimi.map(esc).join('<br>') + (r.restano > r.prossimi.length ? '<br>…' : '') : 'Nessuno: lista finita.';
    $('#bg-storico').innerHTML = (r.storico || []).length ? r.storico.map(function (s) { return dt(s.inviato) + ' · <b>' + s.n + '</b> link' + (s.tipo === 'auto' ? ' <span class="muted">(automatico)</span>' : s.tipo === 'reinvio' ? ' <span class="muted">(reinvio)</span>' : ''); }).join('<br>') : '<span class="muted">Ancora nessuno.</span>';
    var n = Math.min(+$('#bg-n').value || 10000, r.restano || 0, q ? q.giorno : 10000);
    $('#bg-invia').textContent = n ? 'Invia i prossimi ' + n + ' a Bing' : (r.restano && q && q.giorno < 1 ? 'Quota di oggi finita: riprovate domani' : 'Niente da inviare');
    $('#bg-invia').disabled = !n;
    if (r.lingue) {
      var sel = $('#bg-lingua'), scelta = sel.value;
      sel.innerHTML = '<option value="">Tutte le lingue (' + NF.format(r.in_lista || 0) + ')</option>' + Object.keys(r.lingue).sort(function (x, y) { return x === 'it' ? -1 : y === 'it' ? 1 : x < y ? -1 : 1; })
        .map(function (l) { return '<option value="' + esc(l) + '">' + esc(l.toUpperCase()) + ' (' + NF.format(r.lingue[l]) + ')</option>'; }).join('');
      sel.value = r.lingue[scelta] ? scelta : '';
    }
    quotaOggi = q ? q.giorno : 10000;
    $('#bg-reinvia').disabled = $('#bg-re-link').disabled = quotaOggi < 1;
    $('#bg-reinvia').textContent = quotaOggi < 1 ? 'Quota di oggi finita' : 'Reinvia a Bing';
    if (r.fonte) $('#bg-kpi').title = 'Fonte: ' + r.fonte;
  }
  function carica() {
    msg('');
    return api('bing_stato').then(function (r) { if (!r.ok) throw new Error(r.errore); mostra(r); }).catch(function (e) { if (e.message !== 'accesso') msg(e.message, true); });
  }
  $('#bg-agg').addEventListener('click', carica);
  $('#bg-n').addEventListener('change', carica);
  $('#bg-invia').addEventListener('click', function () {
    var b = this; b.disabled = true; b.textContent = 'Invio in corso…'; $('#bg-esito').innerHTML = '';
    api('bing_invia', { quanti: +$('#bg-n').value || 10000 }).then(function (r) {
      if (!r.ok) throw new Error(r.errore);
      esito(r);
    }).catch(function (e) { if (e.message !== 'accesso') { msg(e.message, true); carica().then(function () { msg(e.message, true); }); } });
  });
  $('#bg-auto').addEventListener('click', function () {
    var b = this; b.disabled = true;
    api('bing_auto', { acceso: !autoAcceso }).then(function (r) { if (!r.ok) throw new Error(r.errore); mostraAuto(r.auto); msg(r.auto.acceso ? 'Invio automatico acceso.' : 'Invio automatico spento.'); })
      .catch(function (e) { b.disabled = false; if (e.message !== 'accesso') msg(e.message, true); });
  });
  $('#bg-reinvia').addEventListener('click', function () { reinvia({ lingua: $('#bg-lingua').value, parola: $('#bg-parola').value }, this); });
  $('#bg-re-link').addEventListener('click', function () {
    var t = $('#bg-re-t').value; if (!t.trim()) { msg('Incollate almeno un link.', true); return; }
    reinvia({ testo: t }, this, function () { $('#bg-re-t').value = ''; });
  });
  $('#bg-segna').addEventListener('click', function () {
    var t = $('#bg-segna-t').value; if (!t.trim()) return;
    api('bing_segna', { testo: t }).then(function (r) { if (!r.ok) throw new Error(r.errore); $('#bg-segna-t').value = ''; carica().then(function () { msg(r.segnati + ' link segnati come già inviati.'); }); }).catch(function (e) { msg(e.message, true); });
  });
  $('#bg-azzera').addEventListener('click', function () {
    if (!confirm('Cancellare lo storico degli invii? Al prossimo clic i link verranno mandati di nuovo dall\'inizio della lista.')) return;
    api('bing_azzera', {}).then(function (r) { if (!r.ok) throw new Error(r.errore); carica(); }).catch(function (e) { msg(e.message, true); });
  });
  /* ---------- Rendimento: occasioni, errori, cali (08/12/2026) ---------- */
  box.insertAdjacentHTML('beforeend',
    '<div class="card mt" style="max-width:860px">' +
      '<h3>Rendimento su Bing</h3>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px"><span id="br-t" class="small"></span><button id="br-auto" class="ghost" hidden></button></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><button id="br-agg" class="btn">Aggiorna i dati</button><button id="br-mail" class="ghost">Mandami l\'email adesso</button></div>' +
      '<p id="br-msg" class="small" style="margin:12px 0 0" role="status" hidden></p>' +
      '<div id="br-dati"></div>' +
    '</div>');
  var rAcceso = false;
  var rMsg = function (t, male) { var p = $('#br-msg'); p.hidden = !t; p.textContent = t || ''; p.style.color = male ? 'var(--bad)' : 'var(--good)'; };
  function rVoce(u, sotto) {
    var nome = esc(u.replace(/^https?:\/\/[^/]+/, '') || '/');
    return '<div style="border-top:1px solid var(--line);padding:8px 0;word-break:break-word">' + (/^https?:\/\//.test(u) ? '<a target="_blank" rel="noopener" style="color:inherit" href="' + esc(u) + '"><b>' + nome + '</b></a>' : nome) + '<span class="muted" style="display:block">' + sotto + '</span></div>';
  }
  function rSez(titolo, voci, vuoto) { return '<h3 class="mt">' + titolo + '</h3><div class="small" style="margin-top:6px;max-height:50vh;overflow:auto">' + (voci.join('') || '<span class="muted">' + vuoto + '</span>') + '</div>'; }
  function rMostra(r) {
    if (!r.rendimento) { $('#br-t').textContent = 'Prima va aggiornata la funzione "pd" su Supabase.'; $('#br-agg').disabled = $('#br-mail').disabled = true; return; }
    rAcceso = r.acceso;
    $('#br-t').innerHTML = (r.acceso ? '<b style="color:var(--good)">Acceso</b>' : '<b>Spento</b>') + ' · controllo ogni giorno alle 7, email a ' + esc(r.email) + ' il lunedì (Google e Bing insieme) e quando spunta un errore nuovo';
    $('#br-auto').hidden = false; $('#br-auto').textContent = r.acceso ? 'Spegni' : 'Accendi';
    rMsg(r.esito || r.messaggio, !!r.esito);
    var d = r.dati; if (!d) { $('#br-dati').innerHTML = '<p class="small muted mt">Nessun dato: premete "Aggiorna i dati".</p>'; return; }
    $('#br-dati').innerHTML = '<p class="small muted" style="margin:12px 0">Letti il ' + dt(r.quando) + '</p>' +
      '<div class="mini-kpi" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">' + [['Clic in 7 giorni', d.adesso.clic, d.prima.clic], ['Visualizzazioni in 7 giorni', d.adesso.viste, d.prima.viste]].map(function (k) {
        return '<div><b>' + NF.format(k[1]) + '</b><span class="muted small" style="display:block">' + k[0] + ' (prima ' + NF.format(k[2]) + ')</span></div>'; }).join('') +
        '<div><b>' + NF.format(d.n_errori) + '</b><span class="muted small" style="display:block">Pagine con errori</span></div></div>' +
      rSez('Pagine da migliorare', d.occasioni.map(function (o) { return rVoce(o.url, 'Posizione ' + NF.format(o.pos) + ' · vista ' + NF.format(o.viste) + ' volte · ' + NF.format(o.clic) + ' clic in 28 giorni<br>' + esc(o.cosa) + (o.ricerche.length ? '<br>Ricerche: ' + esc(o.ricerche.join(', ')) : '')); }), 'Nessuna con abbastanza dati.') +
      rSez('Pagine in calo', d.cali.map(function (c) { return rVoce(c.url, esc(c.testo)); }), 'Nessun calo importante.') +
      rSez('Errori' + (d.n_errori > d.errori.length ? ' (primi ' + d.errori.length + ')' : ''), d.errori.map(function (e) { return rVoce(e.url, esc(e.problema) + (e.in_sitemap ? ' · <b>è nella sitemap</b>' : '')); }), 'Nessun errore.');
  }
  function rApi(a, corpo, b, attesa) {
    var testo = b && b.textContent; if (b) { b.disabled = true; if (attesa) b.textContent = attesa; }
    return api(a, corpo).then(function (r) { if (!r.ok) throw new Error(r.errore); if (b && attesa) b.textContent = testo; if (b) b.disabled = false; rMostra(r); })
      .catch(function (e) { if (b) { b.disabled = false; if (attesa) b.textContent = testo; } if (e.message !== 'accesso') rMsg(e.message, true); });
  }
  $('#br-agg').addEventListener('click', function () { rApi('bing_rend_aggiorna', {}, this, 'Leggo i dati…'); });
  $('#br-mail').addEventListener('click', function () { rApi('bing_rend_email', {}, this, 'Invio…'); });
  $('#br-auto').addEventListener('click', function () { rApi('bing_rend_auto', { acceso: !rAcceso }, this); });
  var fatto = false;
  function apri(t) { if (t !== 'bing') return; fatto = true; carica(); rApi('bing_rendimento'); }
  document.addEventListener('pd-tab', function (e) { apri(e.detail); });
  var att = $('.tabs button.on'); if (att) apri(att.dataset.tab);
})();
