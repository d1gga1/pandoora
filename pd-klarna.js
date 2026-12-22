/* Pan.door.a — Klarna per le porte per interni (19/12/2026). Lo carica pd-live.js sulle pagine delle porte, nelle lingue dei Paesi dove Klarna accetta pagamenti in euro.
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
  var LG = String(document.documentElement.lang || 'it').slice(0, 2).toLowerCase();
  /* t: frase generica approvata da Klarna (niente rate: servirebbero frase e avvertenza ufficiali) · v: pulsante · i: importo · s: striscia · cc: Paese per il riquadro ufficiale */
  var TX = {
    it: ['Paga con Klarna', 'Vedi le opzioni di Klarna', 'Importo intero: {x}, IVA inclusa', 'Porte per interni: paga con Klarna', 'IT', 'it-IT'],
    en: ['Pay with Klarna', 'See Klarna options', 'Full amount: {x}, VAT included', 'Interior doors: pay with Klarna', 'IE', 'en-IE'],
    de: ['Mit Klarna bezahlen', 'Klarna-Optionen ansehen', 'Voller Betrag: {x}, inkl. MwSt.', 'Innentüren: mit Klarna bezahlen', 'DE', 'de-DE'],
    fr: ['Payez avec Klarna', 'Voir les options de Klarna', 'Montant total : {x} TTC', 'Portes intérieures : payez avec Klarna', 'FR', 'fr-FR'],
    es: ['Paga con Klarna', 'Ver las opciones de Klarna', 'Importe completo: {x}, IVA incluido', 'Puertas de interior: paga con Klarna', 'ES', 'es-ES'],
    nl: ['Betaal met Klarna', 'Bekijk de opties van Klarna', 'Volledig bedrag: {x}, incl. btw', 'Binnendeuren: betaal met Klarna', 'NL', 'nl-NL'],
    pt: ['Pague com Klarna', 'Ver as opções da Klarna', 'Valor total: {x}, com IVA', 'Portas interiores: pague com Klarna', 'PT', 'pt-PT'],
    fi: ['Maksa Klarnalla', 'Katso Klarnan vaihtoehdot', 'Koko summa: {x}, sis. ALV', 'Sisäovet: maksa Klarnalla', 'FI', 'fi-FI'],
    el: ['Πλήρωσε με την Klarna', 'Δείτε τις επιλογές της Klarna', 'Συνολικό ποσό: {x}, με ΦΠΑ', 'Εσωτερικές πόρτες: πλήρωσε με την Klarna', 'GR', 'el-GR']
  }[LG];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var conf = null, attesa = [];
  var eur = function (c) { return new Intl.NumberFormat((TX || [])[5] || 'en-IE', { style: 'currency', currency: 'EUR' }).format(c / 100); };
  var lordo = function (netto) { return Math.round(netto * (100 + IVA) / 100); };

  /* ---------- acceso o spento? (risposta tenuta 30 minuti, per non chiedere a ogni pagina) ---------- */
  function leggi(cb) {
    try { var m = JSON.parse(sessionStorage.getItem('pdKl2') || 'null'); if (m && Date.now() - m.t < 18e5) return cb(m.k, m.p); } catch (e) {}
    fetch(API + '?a=stato', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      var g = (j && j.pag) || {}, z = g.klarna_paesi, k = null, p = !!(j && j.pag);
      if (g.klarna && TX) { // massimo del Paese della lingua; in inglese il più alto, il Paese lo controlla il pagamento
        var mx = z && !z.length ? (LG === 'en' ? Math.max.apply(null, Object.keys(z).map(function (c) { return z[c]; })) : z[TX[4]]) : 4000;
        k = { pk: g.klarna, max: (mx || 4000) * 100 };
      }
      try { sessionStorage.setItem('pdKl2', JSON.stringify({ t: Date.now(), k: k, p: p })); } catch (e) {}
      cb(k, p);
    }).catch(function () { cb(undefined); }); // server non raggiungibile: gli avvisi nelle pagine restano
  }

  /* ---------- riquadro ufficiale Stripe/Klarna ---------- */
  var sjs = null;
  function stripeJs() {
    return sjs || (sjs = new Promise(function (ok, ko) {
      var s = document.createElement('script'); s.src = 'https://js.stripe.com/endive/stripe.js'; s.async = true;
      s.onload = function () { ok(window.Stripe(conf.pk, { locale: LG })); }; s.onerror = function () { sjs = null; ko(); };
      document.head.appendChild(s);
    }));
  }
  // Stripe riceve l'indirizzo IP e può usare cookie: il riquadro si carica solo se lo apre il cliente, o se ha già scelto Klarna
  function monta(slot, cent) {
    return stripeJs().then(function (st) {
      if (slot.__k) { slot.__k.update({ amount: cent }); return; }
      slot.innerHTML = '';
      slot.__k = st.elements({ appearance: { variables: { fontFamily: 'Inter, system-ui, sans-serif', colorText: '#0d1524', fontSizeBase: '14.5px' } } })
        .create('paymentMethodMessaging', { amount: cent, currency: 'EUR', countryCode: TX[4], paymentMethodTypes: ['klarna'] });
      slot.__k.mount(slot);
    }).catch(function () { slot.innerHTML = ''; });
  }
  /* el: contenitore · cent: importo IVA inclusa · subito: il cliente ha già scelto Klarna */
  function riquadro(el, cent, subito, parte) {
    if (!conf || !el) return;
    if (cent > conf.max) { el.hidden = true; return; }
    el.hidden = false; el.classList.add('kl-box');
    if (!el.__s) {
      el.innerHTML = '<p class="kl-t">' + LOGO(30) + '<b>' + TX[0] + '</b><span></span></p><div class="kl-w"></div>';
      el.__s = $('.kl-w', el);
      if (!subito) {
        el.__s.innerHTML = '<button type="button" class="kl-l">' + TX[1] + '</button>';
        $('button', el.__s).onclick = function () { el.__v = 1; monta(el.__s, el.__c); };
      }
    }
    el.__c = cent; $('.kl-t span', el).textContent = parte ? eur(cent) : TX[2].replace('{x}', eur(cent));
    if (subito || el.__v) monta(el.__s, cent);
  }

  /* ---------- avvisi nelle pagine ---------- */
  var LOGO = function (h) { return '<img class="kl-logo" src="/assets/klarna/klarna.svg" onerror="this.onerror=null;this.src=\'https://x.klarnacdn.net/payment-method/assets/badges/generic/klarna.svg\'" alt="Klarna" width="' + Math.round(h * 2.378) + '" height="' + h + '" style="height:' + h + 'px;width:auto">'; };
  function stile() { // di norma è già nell'HTML (_seo-tools/klarna_pagine.py)
    if ($('link[href^="/pd-klarna.css"]')) return;
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/pd-klarna.css?v=4'; document.head.appendChild(l);
  }
  function pagina() {
    stile();
    var page = B.dataset.page, cat = B.dataset.cat;
    if (B.classList.contains('shop')) {
      // striscia che scorre in alto
      var tr = $('.s-promo-track');
      if (tr && (page === 'home' || cat === 'porte-per-interni')) ['', ' aria-hidden="true"'].forEach(function (h, i) {
        var sp = tr.querySelectorAll('span' + (i ? '[aria-hidden]' : ':not([aria-hidden])')), x = document.createElement('span'); if (i) x.setAttribute('aria-hidden', 'true');
        x.innerHTML = '<i></i>' + TX[3]; if (sp.length) sp[sp.length - 1].insertAdjacentElement('afterend', x); // in coda: davanti spostava tutta la scritta mentre si caricava
      });
      if (page === 'product' && cat === 'porte-per-interni') prodotto();
      return;
    }
  }
  function prodotto() {
    var pr = $('.sp-price');
    if (!pr) return;
    var el = document.createElement('div'); pr.insertAdjacentElement('afterend', el);
    var tot = null, t, mm = /\d[\d.,\s]*[.,]\d\d(?!\d)/.exec(pr.textContent);
    var base = mm ? +mm[0].replace(/\D/g, '') : lordo(DA); // prezzo IVA inclusa scritto nella scheda, finché il configuratore non è pronto
    var agg = function () { tot = document.getElementById('s-pm-tot'); var v = tot ? parseFloat(tot.dataset.v) : 0; riquadro(el, v > 0 ? lordo(v * 100) : base); };
    agg();
    // il prezzo segue la configurazione scelta
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { var x = document.getElementById('s-pm-tot'); if (x && x.dataset.v !== el.__u) { el.__u = x.dataset.v; agg(); } }, 400); })
      .observe(document.getElementById('pdp-cfg') || B, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-v'] });
  }
  var MELA = function (h) { // marchi ufficiali; se ne manca uno si leggono i nomi
    var N = ['Apple Pay', 'Google Pay', 'Revolut Pay'];
    return '<span class="kl-m">' + N.map(function (n) { var g = n === 'Google Pay', y = g ? Math.round(h * 1.855) : h; return '<img class="kl-logo" src="/assets/pagamenti/' + n.toLowerCase().replace(' ', '-') + '.svg" onerror="this.outerHTML=\'<b>' + n + '</b>\'" alt="' + n + '" height="' + y + '" style="height:' + y + 'px;width:auto' + (g ? ';margin:-' + Math.round(h * .4275) + 'px -' + Math.round(h * .425) + 'px' : '') + '">'; }).join('') + '</span>';
  };
  window.PDKlarna = { logo: LOGO, apple: MELA, riquadro: function (el, c, s, p) { conf ? riquadro(el, c, s, p) : attesa.push([el, c, s, p]); } };
  leggi(function (k, p) {
    conf = k;
    if (k === undefined) return;
    if (!k) { // Klarna spento: spariscono i suoi avvisi. Pagamenti online spenti del tutto: anche quelli di Apple Pay
      [].forEach.call(document.querySelectorAll(p ? '.kl-k,.kl-li:not(.ap),.kl-chip a:not(.ap)' : '.kl-ban,.kl-li,.kl-chip'), function (x) { x.remove(); }); return;
    }
    stile();
    attesa.forEach(function (a) { riquadro(a[0], a[1], a[2], a[3]); });
    if (NO.test(P)) return;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pagina); else pagina();
  });
})();
