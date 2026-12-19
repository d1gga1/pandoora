/* PAN.DOOR.A — invio dei moduli (preventivi, B2B, agenti, candidature), 08/12/2026.
   Prima passavano da FormSubmit (servizio esterno, spesso fermo): ora vanno alla Edge Function "pd/modulo" su Supabase,
   che li salva nel database e li spedisce da/a ordini@pandooragroup.it. La pagina di ringraziamento compare SOLO se la
   richiesta è arrivata davvero; altrimenti i dati restano nel modulo e si propone WhatsApp o email già compilati. */
(function () {
  var API = window.PD_MOD_API || 'https://nvfbnwioyqifmftrpnbx.supabase.co/functions/v1/pd/modulo';
  var TX = {
    it: 'Invio non riuscito. I vostri dati sono ancora qui: riprovate, oppure inviateci la richiesta già compilata con:',
    en: 'Your request could not be sent. Your details are still here: try again, or send us the pre-filled request via:',
    fr: 'L’envoi n’a pas abouti. Vos données sont toujours là : réessayez ou envoyez-nous la demande préremplie par :',
    de: 'Die Anfrage konnte nicht gesendet werden. Ihre Angaben sind noch da: Versuchen Sie es erneut oder senden Sie uns die ausgefüllte Anfrage per:',
    es: 'No se ha podido enviar. Sus datos siguen aquí: inténtelo de nuevo o envíenos la solicitud ya rellenada por:',
    pt: 'Não foi possível enviar. Os seus dados continuam aqui: tente novamente ou envie-nos o pedido já preenchido por:',
    nl: 'Verzenden is niet gelukt. Uw gegevens staan er nog: probeer het opnieuw of stuur ons de ingevulde aanvraag via:',
    da: 'Forespørgslen kunne ikke sendes. Dine oplysninger er her stadig: prøv igen, eller send os den udfyldte forespørgsel via:',
    sv: 'Förfrågan kunde inte skickas. Dina uppgifter finns kvar: försök igen eller skicka den ifyllda förfrågan via:',
    no: 'Forespørselen kunne ikke sendes. Opplysningene dine er fortsatt her: prøv igjen, eller send oss den utfylte forespørselen via:',
    fi: 'Lähetys ei onnistunut. Tietosi ovat yhä tässä: yritä uudelleen tai lähetä valmiiksi täytetty pyyntö:',
    et: 'Saatmine ebaõnnestus. Teie andmed on alles: proovige uuesti või saatke eeltäidetud päring:',
    lv: 'Nosūtīt neizdevās. Jūsu dati joprojām ir šeit: mēģiniet vēlreiz vai nosūtiet aizpildīto pieprasījumu, izmantojot:',
    lt: 'Išsiųsti nepavyko. Jūsų duomenys išliko: bandykite dar kartą arba atsiųskite užpildytą užklausą per:',
    pl: 'Nie udało się wysłać. Dane nadal są w formularzu: proszę spróbować ponownie lub wysłać wypełnione zapytanie przez:',
    cs: 'Odeslání se nezdařilo. Vaše údaje zůstaly vyplněné: zkuste to znovu nebo nám pošlete předvyplněnou poptávku přes:',
    sk: 'Odoslanie sa nepodarilo. Vaše údaje zostali vyplnené: skúste to znova alebo nám pošlite predvyplnený dopyt cez:',
    sl: 'Pošiljanje ni uspelo. Vaši podatki so še tukaj: poskusite znova ali nam pošljite izpolnjeno povpraševanje prek:',
    hr: 'Slanje nije uspjelo. Vaši su podaci još ovdje: pokušajte ponovno ili nam pošaljite ispunjeni upit putem:',
    sr: 'Slanje nije uspelo. Vaši podaci su još ovde: pokušajte ponovo ili nam pošaljite popunjen upit putem:',
    hu: 'A küldés nem sikerült. Adatai megmaradtak: próbálja újra, vagy küldje el a kitöltött ajánlatkérést:',
    ro: 'Trimiterea nu a reușit. Datele dvs. sunt încă aici: încercați din nou sau trimiteți-ne cererea completată prin:',
    bg: 'Изпращането не беше успешно. Данните ви са запазени тук: опитайте отново или ни изпратете попълненото запитване чрез:',
    el: 'Η αποστολή απέτυχε. Τα στοιχεία σας παραμένουν εδώ: δοκιμάστε ξανά ή στείλτε μας το συμπληρωμένο αίτημα μέσω:',
    sq: 'Dërgimi nuk u krye. Të dhënat tuaja janë ende këtu: provoni përsëri ose na dërgoni kërkesën e plotësuar me:',
    tr: 'Gönderilemedi. Bilgileriniz hâlâ burada: tekrar deneyin veya doldurulmuş talebinizi şuradan gönderin:'
  };
  var LG = (document.documentElement.lang || 'it').slice(0, 2).toLowerCase(); if (LG === 'nb') LG = 'no';
  var forms = [].filter.call(document.querySelectorAll('form[action]'), function (f) { return /\/pd\/modulo$/.test(f.getAttribute('action')) && !f.classList.contains('rc-f'); });

  /* telefoni piccoli: i campi non escono mai dal bordo dello schermo */
  if (forms.length) { var css = document.createElement('style'); css.textContent = 'form[action$="/pd/modulo"] :is(div,label,input:not(.hp):not([name=_honey]),select,textarea){min-width:0;max-width:100%;box-sizing:border-box}'; document.head.appendChild(css); }

  function riassunto(f) {
    var r = [];
    new FormData(f).forEach(function (v, k) {
      if (k.charAt(0) === '_' || k === 'Privacy' || typeof v !== 'string' || !v.trim()) return;
      r.push(k + ': ' + v.trim());
    });
    return r.join('\n').slice(0, 1500);
  }
  function avviso(f) {
    var d = f.querySelector('.pd-mod-err');
    if (!d) {
      d = document.createElement('div'); d.className = 'pd-mod-err'; d.setAttribute('role', 'alert');
      d.style.cssText = 'grid-column:1/-1;margin:14px 0;padding:16px 18px;border:2px solid #c0392b;border-radius:14px;background:#fff;color:#0d1524;font:600 15px/1.5 Manrope,system-ui,sans-serif';
      f.appendChild(d);
    }
    d.textContent = TX[LG] || TX.en;
    var riga = document.createElement('div'), tx = riassunto(f);
    riga.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;margin-top:12px';
    [['WhatsApp', 'https://wa.me/393884706887?text=' + encodeURIComponent(tx), '#128c4b'],
     ['Email', 'mailto:ordini@pandooragroup.it?subject=' + encodeURIComponent((f.querySelector('[name="_subject"]') || {}).value || 'pandooragroup.it') + '&body=' + encodeURIComponent(tx), '#0d1524']].forEach(function (x) {
      var a = document.createElement('a'); a.href = x[1]; a.textContent = x[0];
      if (x[0] === 'WhatsApp') { a.target = '_blank'; a.rel = 'noopener'; }
      a.style.cssText = 'padding:11px 22px;border-radius:100px;color:#fff;text-decoration:none;font-weight:800;background:' + x[2];
      riga.appendChild(a);
    });
    d.appendChild(riga); d.hidden = false;
    d.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function evento(x) { if (window.pdEvento) window.pdEvento('preventivo', x); }

  /* 11/12/2026: BOZZA. Chi esce dalla pagina a metà (per guardare un prodotto, o la ricarica) ritrova quello che aveva scritto.
     Resta solo in questo browser, per 7 giorni, e si cancella appena la richiesta arriva. Gli allegati non si possono conservare. */
  var GIORNI = 7;
  function chiave(f, n) { return 'pdbozza:' + location.pathname + ':' + (f.id || n); }
  function campiBozza(f) {
    return [].filter.call(f.elements, function (el) {
      return el.name && el.name.charAt(0) !== '_' && el.name !== 'Privacy' && !/hp/.test(el.className || '') &&
        !/^(file|hidden|password|submit|button)$/i.test(el.type || '') && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
    });
  }
  function salvaBozza(f, k) {
    try {
      var d = {}, pieno = false;
      campiBozza(f).forEach(function (el) {
        var v = /^(checkbox|radio)$/i.test(el.type) ? (el.checked ? el.value || '1' : '') : el.value;
        if (v && String(v).trim()) { d[el.name + (el.type === 'radio' ? '=' + el.value : '')] = v; pieno = true; }
      });
      if (pieno) localStorage.setItem(k, JSON.stringify({ t: Date.now(), d: d })); else localStorage.removeItem(k);
    } catch (e) {}
  }
  function riprendiBozza(f, k) {
    try {
      var x = JSON.parse(localStorage.getItem(k) || 'null'); if (!x || !x.d) return;
      if (Date.now() - x.t > GIORNI * 864e5) { localStorage.removeItem(k); return; }
      campiBozza(f).forEach(function (el) {
        if (/^(checkbox|radio)$/i.test(el.type)) { var kk = el.name + (el.type === 'radio' ? '=' + el.value : ''); if (x.d[kk] && !el.checked) el.checked = true; return; }
        if (x.d[el.name] && !String(el.value || '').trim()) { el.value = x.d[el.name]; el.dispatchEvent(new Event('change', { bubbles: true })); }
      });
    } catch (e) {}
  }
  /* un campo corretto torna normale subito, senza aspettare un nuovo invio */
  function pulisciErrore(f, el) {
    var c = el.closest && el.closest('.err'); if (c && f.contains(c) && (!el.checkValidity || el.checkValidity())) c.classList.remove('err');
    if (!f.querySelector('.err')) { var b = document.getElementById('qErr'); if (b) b.classList.remove('show'); }
  }

  forms.forEach(function (f, n) {
    var kb = chiave(f, n), tmb = null;
    riprendiBozza(f, kb);
    var segue = function (e) { pulisciErrore(f, e.target); clearTimeout(tmb); tmb = setTimeout(function () { salvaBozza(f, kb); }, 400); };
    f.addEventListener('input', segue); f.addEventListener('change', segue);
    addEventListener('pagehide', function () { salvaBozza(f, kb); });
    var b = f.querySelector('[type=submit]'), testo = b ? b.innerHTML : '', occupato = false;
    var ripristina = function () { occupato = false; delete f.dataset.sent; if (b) { b.disabled = false; b.style.opacity = ''; b.innerHTML = testo; } };
    /* su window: dopo i controlli della pagina sui campi. Se hanno già bloccato l'invio non facciamo niente */
    window.addEventListener('submit', function (e) {
      if (e.target !== f || e.defaultPrevented) return;
      e.preventDefault();
      if (occupato) return;
      occupato = true;
      var vecchio = f.querySelector('.pd-mod-err'); if (vecchio) vecchio.hidden = true;
      if (b) setTimeout(function () { if (occupato) { b.disabled = true; b.style.opacity = '.6'; } }, 0);
      var dati = new FormData(f), next = (f.querySelector('[name="_next"]') || {}).value || '/';
      dati.set('_lingua', LG); dati.set('_pagina', location.pathname);
      if (window.pdVisitatore) dati.set('_pdv', window.pdVisitatore() || '');
      var ctl = window.AbortController ? new AbortController() : null;
      var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 60000);
      fetch(API, { method: 'POST', body: dati, headers: { Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || !j.ok || j.modulo !== 1) throw new Error('non arrivato');
          clearTimeout(tm);   // l'arrivo lo segna il server nelle "Ultime azioni"
          try { localStorage.removeItem(kb); } catch (e) {}
          location.href = next;
        })
        .catch(function () { clearTimeout(tm); ripristina(); evento('INVIO NON RIUSCITO: ' + location.pathname); avviso(f); });
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) ripristina(); });
  });
})();
