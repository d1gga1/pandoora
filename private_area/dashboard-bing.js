/* PAN.DOOR.A — dashboard · scheda Bing (04/12/2026, come su Danova): un pulsante che manda a Bing i prossimi 100 link
   della lista private_area/bing-lista.txt (se manca, della sitemap), saltando quelli già inviati.
   Il lavoro vero lo fa la funzione Supabase "pd" (azioni bing_stato, bing_invia, bing_segna, bing_azzera). */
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
  var box = $('#tab-bing');
  box.innerHTML =
    '<div class="card" style="max-width:860px">' +
      '<h3>Invio link a Bing · <span id="bg-dom"></span></h3>' +
      '<p class="muted small" style="margin:6px 0 14px">Mettete i link (uno per riga; vengono usati solo quelli di pandooragroup.it) in <b>private_area/bing-lista.txt</b> e pubblicate il sito. ' +
      'Ogni clic manda a Bing i prossimi link non ancora inviati (fino alla quota del giorno: per Pandoora 10.000, in blocchi da 500). Se il file non c\'è o è vuoto, usa la sitemap del sito (tutte le lingue).</p>' +
      '<div id="bg-kpi" class="mini-kpi" style="grid-template-columns:repeat(4,1fr);margin-bottom:14px"></div>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
        '<label class="small">Quanti <input id="bg-n" type="number" min="1" max="10000" value="10000" style="width:80px;background:var(--page);border:1px solid var(--line-2);border-radius:8px;padding:7px;color:inherit"></label>' +
        '<button id="bg-invia" class="btn">Invia i prossimi 100 a Bing</button>' +
        '<button id="bg-agg" class="ghost">Aggiorna</button>' +
      '</div>' +
      '<p id="bg-msg" class="small" style="margin:12px 0 0" hidden></p>' +
      '<div id="bg-esito"></div>' +
      '<h3 class="mt">Prossimi in coda</h3><div id="bg-prossimi" class="small muted"></div>' +
      '<h3 class="mt">Invii fatti</h3><div id="bg-storico" class="small"></div>' +
      '<details class="mt"><summary class="small muted" style="cursor:pointer">Segna come già inviati (link mandati a mano su Bing)</summary>' +
        '<textarea id="bg-segna-t" rows="6" style="width:100%;margin-top:8px;background:var(--page);border:1px solid var(--line-2);border-radius:8px;padding:8px;color:inherit" placeholder="Incollate qui i link, uno per riga"></textarea>' +
        '<div style="display:flex;gap:10px;margin-top:8px"><button id="bg-segna" class="ghost">Segna come inviati</button><button id="bg-azzera" class="ghost" style="color:var(--bad)">Azzera lo storico</button></div>' +
      '</details>' +
    '</div>';
  var msg = function (t, male) { var p = $('#bg-msg'); p.hidden = !t; p.textContent = t || ''; p.style.color = male ? 'var(--bad)' : 'var(--good)'; };
  function mostra(r) {
    var q = r.quota;
    $('#bg-dom').textContent = r.dominio || '';
    $('#bg-kpi').innerHTML = [
      ['Link in lista', NF.format(r.in_lista || 0)], ['Già inviati', NF.format(r.gia_inviati || 0)],
      ['Da inviare', NF.format(r.restano || 0)], ['Quota Bing oggi', q ? NF.format(q.giorno) : '?']
    ].map(function (k) { return '<div><b>' + k[1] + '</b><span class="muted small" style="display:block">' + k[0] + '</span></div>'; }).join('');
    $('#bg-prossimi').innerHTML = (r.prossimi || []).length ? r.prossimi.map(esc).join('<br>') + (r.restano > r.prossimi.length ? '<br>…' : '') : 'Nessuno: lista finita.';
    $('#bg-storico').innerHTML = (r.storico || []).length ? r.storico.map(function (s) { return dt(s.inviato) + ' · <b>' + s.n + '</b> link'; }).join('<br>') : '<span class="muted">Ancora nessuno.</span>';
    var n = Math.min(+$('#bg-n').value || 10000, r.restano || 0, q ? q.giorno : 10000);
    $('#bg-invia').textContent = n ? 'Invia i prossimi ' + n + ' a Bing' : (r.restano && q && q.giorno < 1 ? 'Quota di oggi finita: riprovate domani' : 'Niente da inviare');
    $('#bg-invia').disabled = !n;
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
      msg('Fatto: ' + NF.format(r.inviati.length) + ' link inviati a Bing.' + (r.avviso ? ' Poi: ' + r.avviso : ''), !!r.avviso);
      $('#bg-esito').innerHTML = '<details class="mt"><summary class="small" style="cursor:pointer">Vedi i ' + r.inviati.length + ' link inviati</summary><div class="small muted" style="margin-top:6px">' + r.inviati.map(esc).join('<br>') + '</div></details>';
      mostra(r);
    }).catch(function (e) { if (e.message !== 'accesso') { msg(e.message, true); carica().then(function () { msg(e.message, true); }); } });
  });
  $('#bg-segna').addEventListener('click', function () {
    var t = $('#bg-segna-t').value; if (!t.trim()) return;
    api('bing_segna', { testo: t }).then(function (r) { if (!r.ok) throw new Error(r.errore); $('#bg-segna-t').value = ''; carica().then(function () { msg(r.segnati + ' link segnati come già inviati.'); }); }).catch(function (e) { msg(e.message, true); });
  });
  $('#bg-azzera').addEventListener('click', function () {
    if (!confirm('Cancellare lo storico degli invii? Al prossimo clic i link verranno mandati di nuovo dall\'inizio della lista.')) return;
    api('bing_azzera', {}).then(function (r) { if (!r.ok) throw new Error(r.errore); carica(); }).catch(function (e) { msg(e.message, true); });
  });
  var fatto = false;
  function apri(t) { if (t !== 'bing') return; fatto = true; carica(); }
  document.addEventListener('pd-tab', function (e) { apri(e.detail); });
  var att = $('.tabs button.on'); if (att) apri(att.dataset.tab);
})();
