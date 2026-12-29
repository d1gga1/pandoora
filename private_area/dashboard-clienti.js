/* PAN.DOOR.A — dashboard: ordini, clienti e iscritti newsletter dello shop */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var EUR = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
  var eur = function (x) { return EUR.format(+x || 0); };
  var NF = new Intl.NumberFormat('it-IT');
  var dt = function (t, conOra) { if (!t) return '—'; var d = new Date(t * 1000); return d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: '2-digit' }) + (conOra ? ' ' + d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : ''); };
  var fa = function (t) { if (!t) return 'mai'; var s = Date.now() / 1000 - t; if (s < 3600) return Math.max(1, Math.round(s / 60)) + ' min fa'; if (s < 86400) return Math.round(s / 3600) + ' ore fa'; if (s < 86400 * 30) return Math.round(s / 86400) + ' giorni fa'; return dt(t); };
  var STATI = { ricevuto: 'Ricevuto', confermato: 'Confermato', produzione: 'In produzione', spedito: 'Spedito', consegnato: 'Consegnato', annullato: 'Annullato' };
  var badge = function (s) { return '<span class="st st-' + esc(s) + '">' + esc(STATI[s] || s) + '</span>'; };
  var tel = function (t) { return String(t || '').replace(/[^\d+]/g, ''); };
  var wa = function (t) { var n = tel(t).replace(/^\+/, ''); if (n.length === 10 && n[0] === '3') n = '39' + n; return 'https://wa.me/' + n; };

  function api(a, q, corpo) {
    var opt = { cache: 'no-store', headers: PDADM.headers() };
    if (corpo) { opt.method = 'POST'; opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(corpo); }
    return fetch(PDADM.url('a=' + a + (q ? '&' + q : '')), opt).then(function (r) { if (r.status === 401) { PDADM.esci(); throw new Error('accesso'); } return r.json(); });
  }
  function qs(o) { return Object.keys(o).filter(function (k) { return o[k] !== '' && o[k] != null; }).map(function (k) { return k + '=' + encodeURIComponent(o[k]); }).join('&'); }
  function modal(html) { $('#modal-body').innerHTML = html; $('#modal').hidden = false; $('#modal .modal-box').scrollTop = 0; return $('#modal-body'); }
  function nonPronto(el, r) {
    el.innerHTML = '<div class="card note"><b>Area clienti non ancora attiva.</b><br>' + esc(r.messaggio || 'Caricate la cartella "clienti" sull\'hosting e inserite la password del database in clienti/config.php.') + '</div>';
  }

  /* prodotti dello shop (nomi e foto per preferiti e carrelli) */
  var PROD = null;
  function prodotti() {
    if (PROD) return Promise.resolve(PROD);
    return fetch('https://pandooragroup.it/shop/data/products.json').then(function (r) { return r.json(); }).then(function (j) { PROD = {}; (j.products || []).forEach(function (p) { PROD[p.id] = p; }); return PROD; }).catch(function () { PROD = {}; return PROD; });
  }
  function img(src) { if (!src) return ''; if (src.indexOf('/') === 0) src = 'https://pandooragroup.it' + src; return '<img class="thumb" src="' + esc(src) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">'; }

  /* ---------------- riepilogo in alto ---------------- */
  function riepilogo(el) {
    return api('c_riepilogo').then(function (r) {
      if (!r.ok) { nonPronto(el, r); return null; }
      if (r.stati_nomi) STATI = r.stati_nomi;
      var da = (r.stati.ricevuto || {}).n || 0;
      segnaNuovi(da + (+r.bozze_aperte || 0));
      el.innerHTML = [
        ['Da gestire', NF.format(da), da ? 'richieste nuove' : 'tutto in ordine', da ? 'hot' : ''],
        ['Ordini 30 giorni', NF.format(r.ordini_30), eur(r.valore_30) + ' indicativi'],
        ['Clienti registrati', NF.format(r.clienti), '+' + r.clienti_30 + ' negli ultimi 30 giorni'],
        ['Iscritti newsletter', NF.format(r.iscritti), '+' + r.iscritti_30 + ' negli ultimi 30 giorni'],
        ['Ordini non completati', NF.format(r.bozze_aperte || 0), (r.bozze_aperte ? 'da ricontattare · ' : '') + NF.format(r.carrelli_aperti) + ' carrelli aperti', r.bozze_aperte ? 'hot' : '']
      ].map(function (k) { return '<div class="kpi ' + (k[3] || '') + '"><span>' + k[0] + '</span><b>' + k[1] + '</b><em>' + k[2] + '</em></div>'; }).join('');
      return r;
    });
  }

  /* ---------------- STATO EMAIL (09/12/2026): se Aruba rifiuta, le mail restano in coda e si ritentano da sole ---------------- */
  function dataOra(ts) { return ts ? new Date(ts * 1000).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'; }
  function mailStato(az) {
    var box = $('#mail-st'); if (!box) return;
    if (az) box.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    api(az || 'mail_stato').then(function (r) {
      if (!r || !r.mail) { box.innerHTML = '<small class="muted">Stato email non disponibile: aggiornate la Edge Function "pd" in Supabase.</small>'; return; }
      var ferma = r.ferme.length > 0 || (r.ultimo_errore && r.ultimo_errore > r.ultimo_ok);
      var h = '<div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;justify-content:space-between"><div style="flex:1;min-width:260px">';
      h += ferma ? '<b style="color:#ff7a6b">⚠ Email non inviate</b> · Aruba rifiuta gli invii di ' + esc(r.casella) + ' dal ' + dataOra(r.ultimo_errore === r.ultimo_ok ? 0 : (r.ferme.length ? r.ferme[r.ferme.length - 1].creato : r.ultimo_errore)) + '<br><small>Motivo dato da Aruba: <code>' + esc(r.errore || '—') + '</code></small><br><small class="muted">Le ' + r.ferme.length + ' email qui sotto sono salvate' + (r.giorni ? ' per ' + r.giorni + ' giorni' : '') + ' e ripartono da sole appena Aruba torna a funzionare' + (r.pausa ? '' : r.giorni ? ' (nuovo tentativo entro 30 minuti)' : r.auto ? ' (nuovo tentativo ogni 5 minuti)' : ' (nuovo tentativo a ogni apertura dell\'area privata)') + '. Gli ordini restano comunque qui nell\'elenco.</small>'
        + (r.pausa ? '<br><small><b>' + (r.pausa_password ? 'Aruba non accetta la password usata dal sito.' : 'Aruba ha sospeso gli invii del sito da questa casella.') + '</b> Per non peggiorare il blocco il sito aspetta e riprova da solo il ' + dataOra(r.pausa) + '. Per ripartire subito: ' + (r.pausa_password ? '' : 'cambiate la password della casella su Aruba, poi ') + 'scrivete quella giusta in Supabase (SMTP_PASS) e premete <b>Riprova ora</b>.</small>' : '')
        : '<b style="color:#3ddc97">● Email attive</b> <small class="muted">· ultima inviata ' + dataOra(r.ultimo_ok) + ' · avvisi a ' + esc(r.destinatario) + '</small>';
      if (r.messaggio) h += '<div style="margin-top:6px"><small><b>' + esc(r.messaggio) + '</b></small></div>';
      h += '</div><div class="sel"><button class="ghost" data-m="mail_prova">Prova invio</button>' + (r.ferme.length ? '<button class="ghost" data-m="mail_riprova">Riprova ora</button>' : '') + '</div></div>';
      if (r.ferme.length) h += '<div class="table-wrap" style="margin-top:10px"><table class="tbl"><thead><tr><th>Quando</th><th>A chi</th><th>Oggetto</th><th>Tentativi</th></tr></thead><tbody>' + r.ferme.map(function (m) { return '<tr><td>' + dataOra(m.creato) + '</td><td>' + esc(m.a) + '</td><td>' + esc(m.oggetto) + '</td><td>' + m.tentativi + '</td></tr>'; }).join('') + '</tbody></table></div>';
      box.innerHTML = h;
      box.style.borderColor = ferma ? '#ff7a6b' : '';
      box.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { mailStato(b.dataset.m); }; });
    }).catch(function () { box.innerHTML = '<small class="muted">Stato email non disponibile.</small>'; });
  }

  /* ---------------- ORDINI ---------------- */
  var FO = { stato: '', q: '', pag: '' };
  function initOrdini() {
    var s = $('#tab-ordini');
    s.innerHTML = '<div class="kpis k5" id="o-kpi"></div><div class="card filters"><div class="seg" id="o-stati"></div><div class="sel"><input type="search" id="o-q" placeholder="Cerca numero, nome, email, prodotto…"><a class="ghost" href="' + PDADM.link('a=c_csv&tipo=ordini') + '">Scarica CSV</a></div></div>'
      + '<div class="card" id="o-pag" hidden></div>'
      + '<div class="card" id="mail-st" style="padding:14px 18px"></div>'
      + '<div class="card bz-card"><div class="bz-head"><div><h3>🧾 Ordini non completati</h3><small class="muted">Hanno aperto la richiesta d\'ordine e lasciato i contatti (con consenso), ma non l\'hanno inviata. Chiamateli o scriveteli finché sono interessati.</small></div>'
      + '<div class="sel"><input type="search" id="rif-q" placeholder="Codice Rif. da WhatsApp, es. 3FA9C1" maxlength="12"><button class="ghost" id="rif-go">Trova chi è</button></div></div>'
      + '<div id="rif-out"></div><div class="seg" id="b-st" style="margin:10px 0"></div><div class="table-wrap"><table class="tbl" id="b-tab"></table></div></div>'
      + '<div class="card"><div class="table-wrap tall"><table class="tbl" id="o-tab"></table></div></div>';
    $('#rif-go').onclick = cercaRif; $('#rif-q').addEventListener('keydown', function (e) { if (e.key === 'Enter') cercaRif(); });
    var t; $('#o-q').addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { FO.q = e.target.value.trim(); caricaOrdini(); }, 300); });
    caricaOrdini();
  }
  /* ---------------- ORDINI NON COMPLETATI (bozze) ---------------- */
  var FB = { stato: 'attive' };
  var BST = { aperta: 'Da contattare', contattato: 'Contattato', completata: 'Ordine inviato', chiusa: 'Chiusa' };
  var BCL = { aperta: 'ricevuto', contattato: 'produzione', completata: 'consegnato', chiusa: 'annullato' };
  var MSG = {
    it: function (n, p) { return 'Buongiorno' + (n ? ' ' + n : '') + ', sono di Pan.door.a. Ho visto che stava preparando un ordine sul nostro shop (' + p + '). Posso aiutarla con misure, finitura, consegna o prezzo?'; },
    de: function (n, p) { return 'Guten Tag' + (n ? ' ' + n : '') + ', hier ist Pan.door.a. Sie hatten in unserem Shop eine Bestellung vorbereitet (' + p + '). Kann ich Ihnen bei Maßen, Ausführung, Lieferung oder Preis helfen?'; },
    fr: function (n, p) { return 'Bonjour' + (n ? ' ' + n : '') + ', ici Pan.door.a. Vous prépariez une commande sur notre boutique (' + p + '). Puis-je vous aider pour les mesures, la finition, la livraison ou le prix ?'; },
    es: function (n, p) { return 'Hola' + (n ? ' ' + n : '') + ', le escribo de Pan.door.a. Vi que estaba preparando un pedido en nuestra tienda (' + p + '). ¿Le ayudo con medidas, acabado, entrega o precio?'; },
    en: function (n, p) { return 'Hello' + (n ? ' ' + n : '') + ', this is Pan.door.a. I saw you were preparing an order on our shop (' + p + '). Can I help you with sizes, finish, delivery or price?'; }
  };
  function caricaBozze() {
    var tb = $('#b-tab'); if (!tb) return;
    api('c_bozze', qs(FB)).then(function (d) {
      if (!d.ok) { tb.innerHTML = '<tbody><tr><td class="empty">Non disponibile: aggiornate la funzione pd su Supabase.</td></tr></tbody>'; return; }
      var c = d.conta || {}, att = (c.aperta || 0) + (c.contattato || 0);
      $('#b-st').innerHTML = [['attive', 'Da seguire', att], ['aperta', BST.aperta, c.aperta || 0], ['contattato', BST.contattato, c.contattato || 0], ['completata', BST.completata, c.completata || 0], ['chiusa', BST.chiusa, c.chiusa || 0], ['tutte', 'Tutte', '']]
        .map(function (x) { return '<button data-s="' + x[0] + '"' + (FB.stato === x[0] ? ' class="on"' : '') + '>' + x[1] + (x[2] !== '' ? ' <i>' + x[2] + '</i>' : '') + '</button>'; }).join('');
      $$('#b-st button').forEach(function (b) { b.onclick = function () { FB.stato = b.dataset.s; caricaBozze(); }; });
      tb.innerHTML = '<thead><tr><th>Quando</th><th>Chi</th><th>Prodotti</th><th class="num">Totale</th><th>Contatta</th><th>Stato</th></tr></thead><tbody>'
        + (d.bozze.length ? d.bozze.map(function (b, i) {
          var prod = (b.righe || []).map(function (l) { return l.qty + '× ' + l.name; }).join(', ');
          var nome1 = String(b.nome || '').split(' ')[0];
          var txt = (MSG[b.lingua] || (b.lingua && b.lingua !== 'it' ? MSG.en : MSG.it))(nome1, (b.righe || []).map(function (l) { return l.name; }).slice(0, 2).join(', ') + ((b.righe || []).length > 2 ? '…' : ''));
          return '<tr data-i="' + i + '"><td>' + dt(b.aggiornato, true) + '<br><small class="muted">' + fa(b.aggiornato) + '</small></td>'
            + '<td><b>' + esc(b.nome || '—') + '</b>' + (b.cliente_id ? ' <span class="st st-confermato">cliente</span>' : '') + '<br><small>' + esc(b.email) + '<br>' + esc(b.telefono || '') + '</small>'
            + '<br><small class="muted">' + [b.lingua ? 'lingua ' + esc(String(b.lingua).toUpperCase()) : '', b.rif ? 'Rif. ' + esc(b.rif) : ''].filter(Boolean).join(' · ') + '</small></td>'
            + '<td class="wrap" title="' + esc(prod) + '">' + esc(prod) + '</td><td class="num"><b>' + eur(b.totale) + '</b></td>'
            + '<td><div class="acts">' + (b.telefono ? '<a class="ghost" href="tel:' + esc(tel(b.telefono)) + '">📞 Chiama</a><a class="ghost" target="_blank" rel="noopener" href="' + wa(b.telefono) + '?text=' + encodeURIComponent(txt) + '">💬 WhatsApp</a>' : '')
            + '<a class="ghost" href="mailto:' + esc(b.email) + '?subject=' + encodeURIComponent('Pan.door.a — il suo ordine') + '&body=' + encodeURIComponent(txt) + '">✉️</a>'
            + (b.visitatore && window.PDPersona ? '<button class="ghost" data-pp="' + esc(b.visitatore) + '">👤 Cosa ha guardato</button>' : '') + '</div></td>'
            + '<td>' + (b.stato === 'completata' ? '<span class="st st-consegnato">Ordine ' + esc(b.numero || 'inviato') + '</span>'
              : '<select data-b="' + b.id + '">' + ['aperta', 'contattato', 'chiusa'].map(function (k) { return '<option value="' + k + '"' + (b.stato === k ? ' selected' : '') + '>' + BST[k] + '</option>'; }).join('') + '</select>')
            + (b.note_admin ? '<br><small class="muted">' + esc(b.note_admin) + '</small>' : '') + '</td></tr>';
        }).join('') : '<tr><td colspan="6" class="empty">' + (FB.stato === 'attive' ? 'Nessun ordine lasciato a metà da seguire. Compariranno qui appena qualcuno apre la richiesta d\'ordine e lascia i contatti.' : 'Nessuno.') + '</td></tr>') + '</tbody>';
      $$('select[data-b]', tb).forEach(function (sel) {
        sel.onchange = function () {
          var b = d.bozze[+sel.closest('tr').dataset.i];
          var nota = sel.value === 'contattato' ? (prompt('Nota (facoltativa): com\'è andata?', b.note_admin || '') || b.note_admin || '') : (b.note_admin || '');
          api('c_bozza_salva', 'id=' + b.id, { stato: sel.value, note_admin: nota }).then(function () { caricaBozze(); riepilogo($('#o-kpi')); });
        };
      });
      $$('[data-pp]', tb).forEach(function (x) { x.onclick = function () { window.PDPersona.apri(x.dataset.pp); }; });
    }).catch(function () {});
  }
  function cercaRif() {
    var v = $('#rif-q').value.replace(/^\s*(rif|ref)\.?\s*/i, '').trim(), out = $('#rif-out');
    if (!v) return;
    out.innerHTML = '<p class="muted small">Cerco…</p>';
    api('c_rif', 'rif=' + encodeURIComponent(v)).then(function (r) {
      if (!r.ok) { out.innerHTML = '<p class="muted small">Codice non valido: sono 6 lettere o numeri, es. 3FA9C1.</p>'; return; }
      if (!r.pid) { out.innerHTML = '<p class="muted small">Nessun visitatore con il codice Rif. ' + esc(r.rif) + '. I codici compaiono solo nei messaggi partiti dal sito dopo questo aggiornamento.</p>'; return; }
      var chi = r.chi || {};
      out.innerHTML = '<div class="rif-hit"><span>Rif. <b>' + esc(r.rif) + '</b> → ' + esc(chi.nome || chi.email || 'visitatore anonimo') + (chi.telefono ? ' · ' + esc(chi.telefono) : '')
        + (r.evento ? ' · ha aperto WhatsApp ' + fa(r.evento.ts) + ' dalla pagina <i>' + esc(r.evento.titolo || r.evento.percorso || '') + '</i>' : '') + '</span>'
        + (window.PDPersona ? '<button class="ghost" id="rif-pp">👤 Apri il profilo completo</button>' : '') + '</div>';
      var bt = $('#rif-pp'); if (bt) bt.onclick = function () { window.PDPersona.apri(r.pid); };
    });
  }
  var PAGC = { in_attesa: 'ricevuto', elaborazione: 'spedito', pagato: 'consegnato', scaduto: 'produzione', fallito: 'produzione', rimborsato: 'annullato', rimborsato_parte: 'annullato' };
  var pagTutto = function (o) { return +o.pag_totale > 0 && +o.pag_importo >= +o.pag_totale; };
  var SALDO = { in_attesa: 'sta pagando online', elaborazione: 'in elaborazione in banca', pagato: 'pagato online', fallito: 'pagamento online non riuscito', rimborsato: 'rimborsato', rimborsato_parte: 'rimborsato in parte' };
  var pagBadge = function (o) {
    if (!o.pag_stato) return '<span class="muted">—</span>';
    var tutto = pagTutto(o), pg = o.pag_stato === 'pagato';
    return '<span class="st st-' + PAGC[o.pag_stato] + '">' + (pg && (tutto || o.saldo_stato === 'pagato') ? 'Pagato tutto' : PAG[o.pag_stato]) + '</span><br><small>' + (o.pag_modo === 'klarna' ? 'Klarna · ' : '')
      + eur(/^rimborsato/.test(o.pag_stato) ? o.pag_rimborsato : pg && o.saldo_stato === 'pagato' ? o.pag_totale : o.pag_importo) + (pg && !tutto && o.saldo_stato !== 'pagato' ? ' · saldo ' + eur(o.pag_totale - o.pag_importo) + (+o.pag_fuori ? ' ricevuto' : '') : '') + '</small>';
  };
  function riquadroPag(p) {
    var el = $('#o-pag'), c = p && p.conta || {}, k = function (a) { return a.reduce(function (s, x) { return s + (c[x] || 0); }, 0); };
    el.hidden = !p || (!p.attivo && !Object.keys(c).length); if (el.hidden) { FO.pag = ''; return; }
    var dc = p.da_completare || {};
    el.innerHTML = '<h3>💳 Pagamenti online <span class="muted small">— porte con montaggio: anticipo del 50% o tutto; senza montaggio: tutto. IVA compresa</span></h3><div class="mini-kpi">'
      + [[eur(p.incassato), 'Incassati in 30 giorni · ' + NF.format(p.n) + (p.n === 1 ? ' pagamento' : ' pagamenti')], [eur(p.saldi), 'Saldi da chiedere, su ordini non ancora consegnati'], [NF.format(dc.n || 0), 'Pagamenti da completare · ' + eur(dc.v)], [eur(p.rimborsato), 'Rimborsati, su pagamenti di 30 giorni']].map(function (x) { return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('')
      + '</div><div class="seg">' + [['', 'Tutti gli ordini', ''], ['pagato', 'Pagati', k(['pagato'])], ['attesa', 'In attesa', k(['in_attesa', 'elaborazione'])], ['sospeso', 'Non completati', k(['scaduto', 'fallito'])], ['rimborsato', 'Rimborsati', k(['rimborsato', 'rimborsato_parte'])], ['senza', 'Senza pagamento online', '']]
        .map(function (x) { return '<button data-pg="' + x[0] + '"' + (FO.pag === x[0] ? ' class="on"' : '') + '>' + x[1] + (x[2] !== '' ? ' <i>' + x[2] + '</i>' : '') + '</button>'; }).join('') + '</div>';
    $$('[data-pg]', el).forEach(function (b) { b.onclick = function () { FO.pag = b.dataset.pg; caricaOrdini(); }; });
  }
  function caricaOrdini() {
    caricaBozze();
    mailStato();
    riepilogo($('#o-kpi')).then(function (r) {
      if (!r) { $('#o-tab').innerHTML = ''; return; }
      riquadroPag(r.pag);
      var tot = Object.keys(r.stati).reduce(function (a, k) { return a + r.stati[k].n; }, 0);
      $('#o-stati').innerHTML = '<button data-s=""' + (FO.stato === '' ? ' class="on"' : '') + '>Tutti <i>' + tot + '</i></button>' + Object.keys(STATI).map(function (k) {
        return '<button data-s="' + k + '"' + (FO.stato === k ? ' class="on"' : '') + '>' + esc(STATI[k]) + ' <i>' + ((r.stati[k] || {}).n || 0) + '</i></button>'; }).join('');
      $$('#o-stati button').forEach(function (b) { b.onclick = function () { FO.stato = b.dataset.s; caricaOrdini(); }; });
      return api('c_ordini', qs(FO)).then(function (d) {
        var tb = $('#o-tab');
        tb.innerHTML = '<thead><tr><th>Ordine</th><th>Data</th><th>Cliente</th><th>Consegna</th><th>Prodotti</th><th class="num">Totale</th><th>Pagamento online</th><th>Stato</th></tr></thead><tbody>'
          + (d.ordini.length ? d.ordini.map(function (o, i) {
            return '<tr data-i="' + i + '"><td><b>' + esc(o.numero) + '</b></td><td>' + dt(o.creato, true) + '</td><td><b>' + esc(o.nome + ' ' + o.cognome) + '</b>' + (o.azienda ? '<br><small>' + esc(o.azienda) + '</small>' : '') + '<br><small class="muted">' + esc(o.email) + (o.cliente_id ? '' : ' · ospite') + '</small></td>'
              + '<td>' + esc(o.luogo || '—') + '</td><td class="wrap" title="' + esc(o.prodotti) + '">' + esc(o.prodotti) + '</td><td class="num"><b>' + eur(o.totale) + '</b>' + '</td><td>' + pagBadge(o) + '</td><td>' + badge(o.stato) + '</td></tr>';
          }).join('') : '<tr><td colspan="8" class="empty">Nessun ordine' + (FO.stato || FO.q || FO.pag ? ' con questi filtri' : ' per ora: arriveranno qui le richieste inviate dal carrello dello shop') + '.</td></tr>') + '</tbody>';
        $$('tbody tr[data-i]', tb).forEach(function (tr) { tr.onclick = function () { apriOrdine(d.ordini[+tr.dataset.i].id); }; });
      });
    });
  }
  var PAG = { in_attesa: 'In attesa di pagamento', elaborazione: 'Pagamento in elaborazione', pagato: 'Anticipo pagato', scaduto: 'Non pagato', fallito: 'Pagamento non riuscito', rimborsato: 'Rimborsato', rimborsato_parte: 'Rimborsato in parte' };
  function pagDettaglio(o) { // pagamento delle porte: online, più tardi dal link, o ricevuto fuori dal sito
    if (!(+o.pag_totale > 0)) return '';
    var tutto = pagTutto(o), rim = /^rimborsato/.test(o.pag_stato), pg = o.pag_stato === 'pagato', fuori = !!+o.pag_fuori, link = o.pag_link || o.saldo_link, saldo = !o.pag_link && !!o.saldo_link;
    var stripe = function (x) { return x ? ' <a target="_blank" rel="noopener" href="https://dashboard.stripe.com/payments/' + encodeURIComponent(x) + '">Apri su Stripe</a>' : ''; };
    var testo = !o.pag_stato ? (fuori ? 'Pagamento ricevuto fuori dal sito' : 'Non ha ancora pagato online') + '</b>' : (rim ? 'Pagamento rimborsato' : pg && tutto ? 'Pagato tutto' : PAG[o.pag_stato]) + (o.pag_modo === 'klarna' ? ' (Klarna)' : '') + ': ' + eur(o.pag_importo) + '</b>' + (o.pag_data ? (pg ? ' il ' : ' · pagato il ') + dt(o.pag_data, true) : '') + stripe(o.pag_intent);
    var s = '<h3>Pagamento delle porte</h3><p><b' + (pg || fuori ? ' style="color:#1e8e4e"' : '') + '>' + testo + '<br>Totale porte con IVA 22%: ' + eur(o.pag_totale) + (+o.minimo < +o.pag_totale ? ' · minimo con l\'ordine: ' + eur(o.minimo) : ' · si paga tutto con l\'ordine') + (+o.pag_rimborsato ? '<br>Rimborsati: ' + eur(o.pag_rimborsato) : '')
      + (pg && !tutto ? '<br>Saldo di ' + eur(o.saldo_da) + ': <b>' + (SALDO[o.saldo_stato] || (fuori ? 'ricevuto fuori dal sito' : 'da ricevere')) + '</b>' + (o.saldo_data ? ' il ' + dt(o.saldo_data, true) : '') + stripe(o.saldo_intent) + (+o.saldo_rimborsato ? ' · rimborsati ' + eur(o.saldo_rimborsato) : '') : '') + (rim ? '' : '<br>Spedizione da calcolare a parte.') + '</p>';
    var msg = 'Buongiorno ' + (o.nome || '') + ', sono di Pan.door.a. ' + (saldo ? 'Per il saldo dell\'ordine ' + o.numero + ' (' + eur(o.saldo_da) + ') può pagare online da qui: ' : 'Per confermare l\'ordine ' + o.numero + ' può completare il pagamento da qui: ') + link;
    var bot = (link ? '<button type="button" class="ghost" id="o-link">Copia link ' + (saldo ? 'per il saldo' : 'di pagamento') + '</button>' + (o.telefono ? '<a class="ghost" target="_blank" rel="noopener" href="' + wa(o.telefono) + '?text=' + encodeURIComponent(msg) + '">💬 Mandalo su WhatsApp</a>' : '') : '')
      + (link || fuori ? '<button type="button" class="ghost" id="o-fuori">' + (fuori ? 'Riapri il pagamento online' : saldo ? 'Saldo ricevuto in altro modo' : 'Pagato in altro modo') + '</button>' : '');
    return s + (bot ? '<div class="acts">' + bot + '<span class="muted small" id="o-fuori-msg"></span></div>' : '');
  }
  function apriOrdine(id) { // id numerico, oppure numero d'ordine (PD-26-00001)
    var b = modal('<p class="muted">Caricamento…</p>');
    api('c_ordine', (/^PD-/.test(id) ? 'numero=' : 'id=') + encodeURIComponent(id)).then(function (r) {
      if (!r.ok) { b.innerHTML = '<p class="muted">Ordine non trovato.</p>'; return; }
      var o = r.ordine, i = o.indirizzo;
      b.innerHTML = '<div class="m-head"><h2>' + esc(o.numero) + '</h2>' + badge(o.stato) + '</div><div class="muted small">Ricevuto il ' + dt(o.creato, true) + (o.pagina ? ' · dalla pagina ' + esc(o.pagina) : '') + '</div>'
        + '<div class="m-grid"><div><h3>Cliente ' + (o.cliente_id ? '<button class="link" data-cli="' + o.cliente_id + '">apri scheda</button>' : '<span class="muted">(ospite)</span>') + '</h3><p><b>' + esc(o.nome + ' ' + o.cognome) + '</b>' + (o.azienda ? '<br>' + esc(o.azienda) : '')
        + (o.piva ? '<br>P.IVA ' + esc(o.piva) : '') + (o.cf ? '<br>C.F. ' + esc(o.cf) : '') + (o.sdi ? '<br>SDI ' + esc(o.sdi) : '') + (o.pec ? '<br>PEC ' + esc(o.pec) : '') + '</p>'
        + '<div class="acts"><a class="ghost" href="mailto:' + esc(o.email) + '?subject=' + encodeURIComponent('Ordine ' + o.numero) + '">' + esc(o.email) + '</a>' + (o.telefono ? '<a class="ghost" href="tel:' + esc(tel(o.telefono)) + '">' + esc(o.telefono) + '</a><a class="ghost" target="_blank" rel="noopener" href="' + wa(o.telefono) + '">WhatsApp</a>' : '') + '</div>'
        + (r.altri ? '<p class="muted small">Altri ' + r.altri + ' ordini con questa email.</p>' : '') + '</div>'
        + '<div><h3>Consegna</h3><p>' + (i ? esc(i.nome || '') + (i.azienda ? '<br>' + esc(i.azienda) : '') + '<br>' + esc(i.via || '') + '<br>' + esc((i.cap || '') + ' ' + (i.citta || '')) + (i.provincia ? ' (' + esc(i.provincia) + ')' : '') + '<br>' + esc(i.paese || '') + (i.telefono ? '<br>Tel. ' + esc(i.telefono) : '') + (i.note ? '<br><i>' + esc(i.note) + '</i>' : '') : '<span class="muted">Non indicata</span>') + '</p></div></div>'
        + '<h3>Prodotti</h3><div class="lines">' + o.righe.map(function (l) { return '<div class="line">' + img(l.img && l.img.indexOf('data:') !== 0 ? l.img : l.remote || l.img) + '<div><b>' + l.qty + ' × ' + esc(l.name) + '</b><small>' + esc(l.sum) + (l.perc ? ' · −' + l.perc + '% ' + esc(l.why) : '') + (l.iva === 'escl' ? ' · IVA esclusa' : '') + ' · ' + eur(l.unit) + ' cad.</small></div><b>' + eur(l.gross - l.amount) + '</b></div>'; }).join('') + '</div>'
        + '<div class="tots"><span>Subtotale ' + eur(o.subtotale) + '</span>' + (+o.sconto ? '<span>Sconti −' + eur(o.sconto) + (o.codice ? ' (' + esc(o.codice) + ')' : '') + '</span>' : '') + '<b>Totale indicativo ' + eur(o.totale) + '</b></div>'
        + pagDettaglio(o)
        + (o.note ? '<h3>Note del cliente</h3><p class="quote">' + esc(o.note) + '</p>' : '')
        + '<h3>Storico</h3><ul class="hist">' + r.storia.map(function (s) { return '<li><span class="muted">' + dt(s.ts, true) + '</span> ' + badge(s.stato) + (s.chi === 'interno' ? ' <span class="muted">(nota interna)</span>' : '') + (s.nota ? '<br>' + esc(s.nota) : '') + '</li>'; }).join('') + '</ul>'
        + '<form class="card m-form" id="o-form"><h3>Aggiorna</h3><label>Stato <select name="stato">' + Object.keys(STATI).map(function (k) { return '<option value="' + k + '"' + (k === o.stato ? ' selected' : '') + '>' + esc(STATI[k]) + '</option>'; }).join('') + '</select></label>'
        + '<label>Messaggio per il cliente (facoltativo)<textarea name="nota" rows="2" placeholder="es. Consegna prevista per martedì 20 ottobre"></textarea></label>'
        + '<label class="chk"><input type="checkbox" name="avvisa" checked> Avvisa il cliente via email</label><label class="chk"><input type="checkbox" name="interna"> È una nota interna: il cliente non la vede</label>'
        + '<label>Note interne<textarea name="note_admin" rows="2">' + esc(o.note_admin || '') + '</textarea></label><div class="acts"><button class="btn" type="submit">Salva</button><span id="o-msg" class="muted small"></span></div></form>';
      var url = o.pag_link || o.saldo_link, lk = $('#o-link', b); if (lk) lk.onclick = function () { navigator.clipboard.writeText(url).then(function () { lk.textContent = 'Copiato ✓'; }, function () { prompt('Copiate il link:', url); }); };
      var fu = $('#o-fuori', b); if (fu) fu.onclick = function () {
        fu.disabled = true;
        api('c_ordine_fuori', 'id=' + o.id, { si: !+o.pag_fuori }).then(function (x) { if (x.ok) { caricaOrdini(); apriOrdine(o.id); } else { fu.disabled = false; $('#o-fuori-msg', b).textContent = x.errore || 'Errore'; } });
      };
      var cb = $('[data-cli]', b); if (cb) cb.onclick = function () { apriCliente(+cb.dataset.cli); };
      var f = $('#o-form', b), int = f.interna, av = f.avvisa;
      int.onchange = function () { if (int.checked) av.checked = false; av.disabled = int.checked; };
      f.onsubmit = function (e) {
        e.preventDefault(); var bt = $('button', f); bt.disabled = true;
        api('c_ordine_salva', 'id=' + o.id, { stato: f.stato.value, nota: f.nota.value.trim(), avvisa: av.checked, interna: int.checked, note_admin: f.note_admin.value }).then(function (x) {
          bt.disabled = false; $('#o-msg').textContent = x.ok ? 'Salvato ✓' + (x.mail ? ' · email inviata al cliente' : '') : 'Errore';
          if (x.ok) { caricaOrdini(); setTimeout(function () { apriOrdine(o.id); }, 600); }
        });
      };
    });
  }

  window.PDOrdine = { apri: apriOrdine };

  /* ---------------- CLIENTI ---------------- */
  var FC = { q: '', tipo: '', con_ordini: '', carrello: '', newsletter: '' };
  function initClienti() {
    var s = $('#tab-clienti');
    s.innerHTML = '<div class="kpis k5" id="c-kpi"></div><div class="card filters"><div class="sel" style="margin-left:0"><input type="search" id="c-q" placeholder="Cerca nome, email, azienda, telefono, zona, P.IVA…">'
      + '<select id="c-tipo"><option value="">Tutti i tipi</option><option value="privato">Privati</option><option value="azienda">Aziende</option><option value="professionista">Professionisti</option></select>'
      + '<label class="chk"><input type="checkbox" id="c-ord"> Con ordini</label><label class="chk"><input type="checkbox" id="c-car"> Con carrello pieno</label><label class="chk"><input type="checkbox" id="c-nl"> Iscritti newsletter</label>'
      + '<a class="ghost" href="' + PDADM.link('a=c_csv&tipo=clienti') + '">Scarica CSV</a></div></div><div class="card"><div class="table-wrap tall"><table class="tbl" id="c-tab"></table></div></div>';
    var t; $('#c-q').addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { FC.q = e.target.value.trim(); caricaClienti(); }, 300); });
    $('#c-tipo').onchange = function (e) { FC.tipo = e.target.value; caricaClienti(); };
    [['#c-ord', 'con_ordini'], ['#c-car', 'carrello'], ['#c-nl', 'newsletter']].forEach(function (x) { $(x[0]).onchange = function (e) { FC[x[1]] = e.target.checked ? '1' : ''; caricaClienti(); }; });
    caricaClienti();
  }
  function caricaClienti() {
    riepilogo($('#c-kpi')).then(function (r) {
      if (!r) return;
      return api('c_clienti', qs(FC)).then(function (d) {
        var tb = $('#c-tab');
        tb.innerHTML = '<thead><tr><th>Cliente</th><th>Contatti</th><th>Tipo</th><th>Registrato</th><th>Ultimo accesso</th><th class="num">Ordini</th><th class="num">Valore</th><th class="num">Carrello</th><th class="num">Preferiti</th><th>News</th></tr></thead><tbody>'
          + (d.clienti.length ? d.clienti.map(function (c, i) {
            return '<tr data-i="' + i + '"><td><b>' + esc(c.nome + ' ' + c.cognome) + '</b>' + (c.azienda ? '<br><small>' + esc(c.azienda) + '</small>' : '') + (c.stato === 'bloccato' ? ' <span class="st st-annullato">Sospeso</span>' : '') + '</td>'
              + '<td><small>' + esc(c.email) + (+c.verificato ? ' ✓' : '') + '<br>' + esc(c.telefono || '') + (c.zona ? '<br>📍 ' + esc(c.zona) : '') + '</small></td><td>' + esc(c.tipo || '') + '</td><td>' + dt(c.creato) + '</td><td>' + fa(c.ultimo_accesso) + '</td>'
              + '<td class="num">' + c.n_ordini + '</td><td class="num">' + (+c.valore ? eur(c.valore) : '—') + '</td><td class="num">' + (c.n_carrello ? '<b class="hot-t">' + c.n_carrello + '</b>' : '—') + '</td><td class="num">' + (c.n_preferiti || '—') + '</td><td>' + (+c.newsletter ? '✓' : '') + '</td></tr>';
          }).join('') : '<tr><td colspan="10" class="empty">Nessun cliente' + (FC.q ? ' trovato' : ' registrato per ora') + '.</td></tr>') + '</tbody>';
        $$('tbody tr[data-i]', tb).forEach(function (tr) { tr.onclick = function () { apriCliente(+d.clienti[+tr.dataset.i].id); }; });
      });
    });
  }
  function apriCliente(id) {
    var b = modal('<p class="muted">Caricamento…</p>');
    Promise.all([api('c_cliente', 'id=' + id), prodotti()]).then(function (x) {
      var r = x[0], P = x[1], c = r.cliente;
      var car = r.carrello || [], totCar = car.reduce(function (a, l) { return a + l.unit * l.qty; }, 0);
      b.innerHTML = '<div class="m-head"><h2>' + esc(c.nome + ' ' + c.cognome) + '</h2>' + (c.stato === 'bloccato' ? '<span class="st st-annullato">Sospeso</span>' : '') + '</div>'
        + (c.zona ? '<div class="small" style="margin:4px 0">📍 Zona: <b>' + esc(c.zona) + '</b></div>' : '') + '<div class="muted small">Cliente dal ' + dt(c.creato, true) + ' · ultimo accesso ' + fa(c.ultimo_accesso) + ' · ' + (c.accessi || 0) + ' accessi · email ' + (+c.verificato ? 'confermata' : 'non ancora confermata') + '</div>'
        + '<div class="acts" style="margin-top:12px"><a class="ghost" href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a>' + (c.telefono ? '<a class="ghost" href="tel:' + esc(tel(c.telefono)) + '">' + esc(c.telefono) + '</a><a class="ghost" target="_blank" rel="noopener" href="' + wa(c.telefono) + '">WhatsApp</a>' : '') + '</div>'
        + '<div class="m-grid"><div><h3>Dati</h3><dl class="dl">' + [['Tipo', c.tipo], ['Azienda', c.azienda], ['P.IVA', c.piva], ['Codice fiscale', c.cf], ['SDI', c.sdi], ['PEC', c.pec], ['Privacy', c.privacy], ['Newsletter', +c.newsletter ? 'iscritto' + (r.iscritto ? ' dal ' + dt(r.iscritto.creato) : '') : 'no']]
          .filter(function (k) { return k[1]; }).map(function (k) { return '<dt>' + k[0] + '</dt><dd>' + esc(k[1]) + '</dd>'; }).join('') + '</dl></div>'
        + '<div><h3>Indirizzi</h3>' + (r.indirizzi.length ? r.indirizzi.map(function (i) { return '<p class="small">' + (i.predefinito ? '<b>Predefinito</b> · ' : '') + esc(i.etichetta || '') + '<br>' + esc(i.nome) + ', ' + esc(i.via) + ', ' + esc(i.cap + ' ' + i.citta) + (i.provincia ? ' (' + esc(i.provincia) + ')' : '') + ' — ' + esc(i.paese) + '</p>'; }).join('') : '<p class="muted small">Nessuno</p>') + '</div></div>'
        + '<h3>Carrello ' + (car.length ? '<span class="muted">· ' + car.reduce(function (a, l) { return a + l.qty; }, 0) + ' pezzi · ' + eur(totCar) + ' · aggiornato ' + fa(r.carrello_agg) + '</span>' : '') + '</h3>'
        + (car.length ? '<div class="lines">' + car.map(function (l) { return '<div class="line">' + img(l.img && l.img.indexOf('data:') !== 0 ? l.img : l.remote || l.img) + '<div><b>' + l.qty + ' × ' + esc(l.name) + '</b><small>' + esc(l.sum) + '</small></div><b>' + eur(l.unit * l.qty) + '</b></div>'; }).join('') + '</div>' : '<p class="muted small">Vuoto</p>')
        + '<h3>Preferiti</h3>' + (r.preferiti.length ? '<div class="favs">' + r.preferiti.map(function (f) { var p = P[f.prodotto]; return '<a class="fav" target="_blank" rel="noopener" href="https://pandooragroup.it/shop/' + esc(p ? p.cat + '/' + p.id : '') + '/">' + img(p && p.img) + '<span>' + esc(p ? p.name : f.prodotto) + '</span></a>'; }).join('') + '</div>' : '<p class="muted small">Nessuno</p>')
        + '<h3>Ordini</h3>' + (r.ordini.length ? '<table class="tbl"><tbody>' + r.ordini.map(function (o) { return '<tr data-o="' + o.id + '"><td><b>' + esc(o.numero) + '</b></td><td>' + dt(o.creato, true) + '</td><td>' + o.n_pezzi + (o.n_pezzi == 1 ? ' pezzo' : ' pezzi') + '</td><td class="num">' + eur(o.totale) + '</td><td>' + badge(o.stato) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="muted small">Nessuno</p>')
        + '<form class="card m-form" id="c-form"><h3>Gestione</h3><label>Note interne (le vedete solo voi)<textarea name="note_admin" rows="3">' + esc(c.note_admin || '') + '</textarea></label>'
        + '<label class="chk"><input type="checkbox" name="bloccato"' + (c.stato === 'bloccato' ? ' checked' : '') + '> Sospendi l\'account (non può più accedere)</label><div class="acts"><button class="btn" type="submit">Salva</button><span id="c-msg" class="muted small"></span></div></form>';
      $$('tr[data-o]', b).forEach(function (tr) { tr.onclick = function () { apriOrdine(+tr.dataset.o); }; });
      var f = $('#c-form', b);
      f.onsubmit = function (e) { e.preventDefault(); api('c_cliente_salva', 'id=' + c.id, { note_admin: f.note_admin.value, stato: f.bloccato.checked ? 'bloccato' : 'attivo' }).then(function (x) { $('#c-msg').textContent = x.ok ? 'Salvato ✓' : 'Errore'; caricaClienti(); }); };
    });
  }

  /* ---------------- NEWSLETTER ---------------- */
  var FN = { q: '', stato: 'attivi' };
  function initNewsletter() {
    var s = $('#tab-newsletter');
    s.innerHTML = '<div class="kpis k5" id="n-kpi"></div><div class="card filters"><div class="seg" id="n-st"><button data-s="attivi" class="on">Iscritti</button><button data-s="disiscritti">Disiscritti</button><button data-s="">Tutti</button></div>'
      + '<div class="sel"><input type="search" id="n-q" placeholder="Cerca nome, email, telefono, provincia…"><button class="ghost" id="n-imp" hidden>Importa iscritti dal vecchio file</button><a class="ghost" href="' + PDADM.link('a=c_csv&tipo=iscritti') + '">Scarica CSV</a></div></div>'
      + '<div class="card"><div class="table-wrap tall"><table class="tbl" id="n-tab"></table></div></div>';
    $$('#n-st button').forEach(function (b) { b.onclick = function () { FN.stato = b.dataset.s; $$('#n-st button').forEach(function (x) { x.classList.toggle('on', x === b); }); caricaNewsletter(); }; });
    var t; $('#n-q').addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { FN.q = e.target.value.trim(); caricaNewsletter(); }, 300); });
    $('#n-imp').onclick = function () { var b = this; b.disabled = true; api('c_importa_newsletter').then(function (r) { b.textContent = r.ok ? 'Importati ' + r.importati + ' iscritti ✓' : (r.errore || 'Errore'); caricaNewsletter(); }); };
    caricaNewsletter();
  }
  function caricaNewsletter() {
    riepilogo($('#n-kpi')).then(function (r) {
      if (!r) return;
      $('#n-imp').hidden = !r.csv_newsletter;
      return api('c_iscritti', qs(FN)).then(function (d) {
        var tb = $('#n-tab');
        tb.innerHTML = '<thead><tr><th>Iscritto il</th><th>Nome</th><th>Email</th><th>Telefono</th><th>Dove</th><th>Da</th><th>Stato</th></tr></thead><tbody>'
          + (d.iscritti.length ? d.iscritti.map(function (x) {
            return '<tr' + (x.cliente_id ? ' data-c="' + x.cliente_id + '"' : '') + '><td>' + dt(x.creato, true) + '</td><td><b>' + esc((x.nome || '') + ' ' + (x.cognome || '')) + '</b>' + (x.cliente_id ? ' <span class="st st-confermato">cliente</span>' : '') + '</td><td>' + esc(x.email) + '</td><td>' + esc(x.telefono || '') + '</td>'
              + '<td>' + esc([x.provincia, x.paese].filter(Boolean).join(', ')) + '</td><td class="wrap"><small>' + esc(x.origine || '') + (x.pagina ? ' · ' + esc(x.pagina) : '') + '</small></td><td>' + (+x.iscritto ? '<span class="st st-consegnato">Iscritto</span>' : '<span class="st st-annullato">Disiscritto ' + dt(x.disiscritto) + '</span>') + '</td></tr>';
          }).join('') : '<tr><td colspan="7" class="empty">Nessun iscritto' + (FN.q ? ' trovato' : '') + '.</td></tr>') + '</tbody>';
        $$('tbody tr[data-c]', tb).forEach(function (tr) { tr.onclick = function () { apriCliente(+tr.dataset.c); }; });
      });
    });
  }

  /* ---------------- avvio: carica la scheda quando viene aperta ---------------- */
  var fatto = {};
  function apri(t) {
    if (t === 'ordini') { if (!fatto.o) { fatto.o = 1; initOrdini(); } else caricaOrdini(); }
    if (t === 'clienti') { if (!fatto.c) { fatto.c = 1; initClienti(); } else caricaClienti(); }
    if (t === 'newsletter') { if (!fatto.n) { fatto.n = 1; initNewsletter(); } else caricaNewsletter(); }
  }
  document.addEventListener('pd-tab', function (e) { apri(e.detail); });
  var att = $('.tabs button.on'); if (att) apri(att.dataset.tab);
  // nuove richieste: il numero sulla scheda Ordini si aggiorna ogni minuto
  function segnaNuovi(n) {
    var b = $('.tabs [data-tab=ordini]'); if (!b) return;
    var i = $('i', b);
    if (!i) { i = document.createElement('i'); i.className = 'cnt'; b.appendChild(i); }
    i.textContent = n; i.hidden = !n;
  }
  var ultimoN = null;
  function contatore() { api('c_riepilogo').then(function (r) { if (!r.ok) return; var nn = ((r.stati.ricevuto || {}).n || 0) + (+r.bozze_aperte || 0); segnaNuovi(nn);
    var so = $('#tab-ordini'); if (ultimoN !== null && nn !== ultimoN && fatto.o && so && so.classList.contains('on') && $('#modal').hidden) caricaOrdini();   // nuova richiesta con la scheda aperta (21/12/2026)
    ultimoN = nn; }).catch(function () {}); }
  contatore(); setInterval(function () { if (!document.hidden) contatore(); }, 60000);
})();
