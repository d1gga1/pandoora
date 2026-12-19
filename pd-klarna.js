/* Pan.door.a — Klarna per le porte per interni (19/12/2026). Lo carica pd-live.js sulle pagine italiane delle porte.
   Compare solo se Klarna è acceso: segreto STRIPE_PUBLIC_KEY in Supabase. Per togliere tutto basta cancellare quel segreto.
   Le condizioni (rate, importi, interessi) le scrive il riquadro ufficiale di Stripe/Klarna: NON aggiungere qui frasi come
   "senza interessi" o l'importo delle rate, sono pubblicità di credito e vanno usati solo i testi approvati da Klarna. */
(function () {
  'use strict';
  if (window.PDKlarna) return;
  var API = window.PD_ACC_API || 'https://nvfbnwioyqifmftrpnbx.supabase.co/functions/v1/pd/clienti';
  var DA = 24500, IVA = 22;                       // porta che costa meno, centesimi IVA esclusa (listino: laminata 245 €)
  var SHOP = '/shop/porte-per-interni/', P = location.pathname, B = document.body;
  // pagine per aziende, o di prodotti che nello shop non si pagano online: Klarna è solo per privati
  var NO = /^\/(porte-(blindate|tagliafuoco-rei|per-professionisti|per-hotel|general-contractor|agenzie-immobiliari|arredatori-interior-designer|interne-albania)|agenti-porte|contract-porte|rivenditori-porte|bonus-porte|laccatura-porte|spedizione-porte|shop\/(account|grazie))/;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var conf = null, attesa = [];
  var eur = function (c) { return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(c / 100); };
  var lordo = function (netto) { return Math.round(netto * (100 + IVA) / 100); };

  /* ---------- acceso o spento? (risposta tenuta 30 minuti, per non chiedere a ogni pagina) ---------- */
  function leggi(cb) {
    try { var m = JSON.parse(sessionStorage.getItem('pdKl') || 'null'); if (m && Date.now() - m.t < 18e5) return cb(m.k); } catch (e) {}
    fetch(API + '?a=stato', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      var k = j && j.pag && j.pag.klarna ? { pk: j.pag.klarna, max: (j.pag.klarna_max || 4000) * 100 } : null;
      try { sessionStorage.setItem('pdKl', JSON.stringify({ t: Date.now(), k: k })); } catch (e) {}
      cb(k);
    }).catch(function () { cb(null); });
  }

  /* ---------- riquadro ufficiale Stripe/Klarna ---------- */
  var sjs = null;
  function stripeJs() {
    return sjs || (sjs = new Promise(function (ok, ko) {
      var s = document.createElement('script'); s.src = 'https://js.stripe.com/endive/stripe.js'; s.async = true;
      s.onload = function () { ok(window.Stripe(conf.pk, { locale: 'it' })); }; s.onerror = function () { sjs = null; ko(); };
      document.head.appendChild(s);
    }));
  }
  // Stripe riceve l'indirizzo IP e può usare cookie: il riquadro si carica solo se lo apre il cliente, o se ha già scelto Klarna
  function monta(slot, cent) {
    return stripeJs().then(function (st) {
      if (slot.__k) { slot.__k.update({ amount: cent }); return; }
      slot.innerHTML = '';
      slot.__k = st.elements({ appearance: { variables: { fontFamily: 'Inter, system-ui, sans-serif', colorText: '#0d1524', fontSizeBase: '14.5px' } } })
        .create('paymentMethodMessaging', { amount: cent, currency: 'EUR', countryCode: 'IT', paymentMethodTypes: ['klarna'] });
      slot.__k.mount(slot);
    }).catch(function () { slot.innerHTML = ''; });
  }
  /* el: contenitore · cent: importo IVA inclusa · subito: il cliente ha già scelto Klarna */
  function riquadro(el, cent, subito) {
    if (!conf || !el) return;
    if (cent > conf.max) { el.hidden = true; return; }
    el.hidden = false; el.classList.add('kl-box');
    if (!el.__s) {
      el.innerHTML = '<p class="kl-t"><b>Pagate con Klarna</b><span></span></p><div class="kl-w"></div>';
      el.__s = $('.kl-w', el);
      if (!subito) {
        el.__s.innerHTML = '<button type="button" class="kl-l">Vedi le opzioni di Klarna</button>';
        $('button', el.__s).onclick = function () { el.__v = 1; monta(el.__s, el.__c); };
      }
    }
    el.__c = cent; $('.kl-t span', el).textContent = 'Importo intero: ' + eur(cent) + ', IVA inclusa';
    if (subito || el.__v) monta(el.__s, cent);
  }

  /* ---------- avvisi nelle pagine ---------- */
  function stile() {
    var s = document.createElement('style');
    s.textContent = '.kl-box{background:#ffe9f1;border-radius:14px;padding:13px 16px;margin:14px 0;color:#0d1524;font:500 14.5px/1.45 Inter,Manrope,system-ui,sans-serif}.kl-box[hidden]{display:none}'
      + '.kl-t{margin:0 0 6px!important;display:flex;gap:4px 12px;flex-wrap:wrap;align-items:baseline;color:#0d1524}.kl-t b{font-weight:800;font-size:15.5px}.kl-t span{font-size:13.5px;opacity:.8}'
      + '.kl-l{border:0;background:none;padding:4px 0;font:700 14px/1.4 inherit;font-family:inherit;color:#0d1524;text-decoration:underline;text-underline-offset:3px;cursor:pointer}'
      + '.kl-ban{box-sizing:border-box;background:#ffd3e4;color:#0d1524;font-family:Inter,Manrope,system-ui,sans-serif}.kl-in{box-sizing:border-box;max-width:1240px;margin:0 auto;padding:18px 24px;display:flex;gap:14px 28px;align-items:center;justify-content:space-between;flex-wrap:wrap}'
      + '.kl-in>div{flex:1 1 420px;min-width:0}.kl-h{margin:0 0 4px!important;font-size:21px!important;line-height:1.25!important;font-weight:800!important;color:#0d1524!important;letter-spacing:-.01em}.kl-p{margin:0!important;font-size:15px!important;line-height:1.5!important;color:#0d1524!important}.kl-s{display:block;margin-top:4px;font-size:13px;opacity:.82}'
      + '.kl-cta{flex:none;display:inline-flex;align-items:center;min-height:46px;padding:0 22px;border-radius:100px;background:#0d1524;color:#fff!important;font-weight:700;font-size:15px;text-decoration:none!important}.kl-cta:hover{background:#26324a}.kl-cta:focus-visible,.kl-l:focus-visible{outline:3px solid #0d1524;outline-offset:3px}'
      + '.s-cat-page .kl-ban,.shop .kl-ban{margin:0}.shop main .kl-in{border-radius:0}'
      + '@media(max-width:600px){.kl-in{padding:16px 18px}.kl-h{font-size:19px!important}.kl-in>div{flex-basis:100%}.kl-cta{width:100%;justify-content:center}}';
    document.head.appendChild(s);
  }
  function banner(dopo, prima, cta) {
    if ($('.kl-ban')) return;
    var d = document.createElement('aside'); d.className = 'kl-ban'; d.setAttribute('aria-label', 'Pagamento con Klarna');
    d.innerHTML = '<div class="kl-in"><div><p class="kl-h">Le porte si pagano anche con Klarna</p><p class="kl-p">Configurate la porta online e al pagamento scegliete Klarna: in una volta o a rate, lo decidete voi sulla sua pagina.<span class="kl-s">Serve l\'approvazione di Klarna, che mostra le condizioni prima della conferma. Solo privati, consegna in Italia, fino a ' + eur(conf.max).replace(',00', '') + '.</span></p></div>'
      + (cta ? '<a class="kl-cta" href="' + cta + '">Scegli la porta</a>' : '') + '</div>';
    if (dopo) dopo.insertAdjacentElement('afterend', d); else if (prima) prima.insertBefore(d, prima.firstChild);
  }
  function pagina() {
    stile();
    var page = B.dataset.page, cat = B.dataset.cat;
    if (B.classList.contains('shop')) {
      // striscia che scorre in alto
      var tr = $('.s-promo-track');
      if (tr && (page === 'home' || cat === 'porte-per-interni')) ['', ' aria-hidden="true"'].forEach(function (h, i) {
        var sp = tr.querySelectorAll('span' + (i ? '[aria-hidden]' : ':not([aria-hidden])')), x = document.createElement('span'); if (i) x.setAttribute('aria-hidden', 'true');
        x.innerHTML = '<i></i>Porte per interni: pagate anche con Klarna'; if (sp[0]) tr.insertBefore(x, sp[0]);
      });
      if (page === 'product' && cat === 'porte-per-interni') prodotto();
      else if (page === 'cat' && cat === 'porte-per-interni') banner($('.s-head'), null, '');
      else if (page === 'home') { var m = $('#main'); banner(m && m.firstElementChild, m, SHOP); }
      return;
    }
    var hero = $('#main > .pg-hero') || $('body > section.hero') || $('main > section');
    banner(hero, hero ? null : $('main'), SHOP);
  }
  function prodotto() {
    var pr = $('.sp-price'), li = document.createElement('li'), ul = $('.pdp-trust');
    if (ul) { li.innerHTML = '<svg viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" rx="3"/><path d="M3 13h26M8 20h6"/></svg>Pagate l\'intero importo con Klarna, oppure il 50% di anticipo con carta'; ul.insertBefore(li, ul.firstChild); }
    if (!pr) return;
    var el = document.createElement('div'); pr.insertAdjacentElement('afterend', el);
    var tot = null, t;
    var agg = function () { tot = document.getElementById('s-pm-tot'); var v = tot ? parseFloat(tot.dataset.v) : 0; riquadro(el, lordo(v > 0 ? v * 100 : DA)); };
    agg();
    // il prezzo segue la configurazione scelta
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { var x = document.getElementById('s-pm-tot'); if (x && x.dataset.v !== el.__u) { el.__u = x.dataset.v; agg(); } }, 400); })
      .observe(document.getElementById('pdp-cfg') || B, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-v'] });
  }
  window.PDKlarna = { riquadro: function (el, c, s) { conf ? riquadro(el, c, s) : attesa.push([el, c, s]); } };
  leggi(function (k) {
    conf = k; if (!k) return;
    attesa.forEach(function (a) { riquadro(a[0], a[1], a[2]); });
    if (NO.test(P)) return;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pagina); else pagina();
  });
})();
