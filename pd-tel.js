/* PAN.DOOR.A — telefono obbligatorio e controllato in tutti i moduli, 08/12/2026.
   Accanto al campo c'è il prefisso del Paese; le cifre si controllano con le regole di ogni Paese (libphonenumber, in /assets/js/).
   All'invio il numero viene scritto completo di prefisso (+39 …), così arriva già pronto per chiamare o scrivere su WhatsApp. */
(function () {
  if (window.__pdTel || /^\/private_area/.test(location.pathname)) return; window.__pdTel = 1;
  /* [manca / non valido, troppo corto, troppo lungo] */
  var TX = {
    it: ['Inserite un numero di telefono valido: controllate prefisso e cifre.', 'Numero di telefono incompleto: mancano delle cifre.', 'Numero di telefono errato: ci sono troppe cifre.'],
    en: ['Enter a valid phone number: check the prefix and digits.', 'Incomplete phone number: some digits are missing.', 'Incorrect phone number: there are too many digits.'],
    fr: ['Saisissez un numéro de téléphone valide : vérifiez l’indicatif et les chiffres.', 'Numéro de téléphone incomplet : il manque des chiffres.', 'Numéro de téléphone incorrect : il y a trop de chiffres.'],
    de: ['Geben Sie eine gültige Telefonnummer ein: Prüfen Sie Vorwahl und Ziffern.', 'Telefonnummer unvollständig: Es fehlen Ziffern.', 'Telefonnummer falsch: Es sind zu viele Ziffern.'],
    es: ['Introduzca un teléfono válido: compruebe el prefijo y las cifras.', 'Teléfono incompleto: faltan cifras.', 'Teléfono incorrecto: sobran cifras.'],
    pt: ['Introduza um número de telefone válido: verifique o indicativo e os dígitos.', 'Número de telefone incompleto: faltam dígitos.', 'Número de telefone incorreto: há dígitos a mais.'],
    nl: ['Vul een geldig telefoonnummer in: controleer landnummer en cijfers.', 'Telefoonnummer onvolledig: er ontbreken cijfers.', 'Telefoonnummer onjuist: er zijn te veel cijfers.'],
    da: ['Indtast et gyldigt telefonnummer: kontrollér landekode og cifre.', 'Telefonnummeret er ufuldstændigt: der mangler cifre.', 'Telefonnummeret er forkert: der er for mange cifre.'],
    sv: ['Ange ett giltigt telefonnummer: kontrollera landskod och siffror.', 'Ofullständigt telefonnummer: siffror saknas.', 'Felaktigt telefonnummer: för många siffror.'],
    no: ['Skriv inn et gyldig telefonnummer: kontroller landkode og sifre.', 'Ufullstendig telefonnummer: det mangler sifre.', 'Feil telefonnummer: det er for mange sifre.'],
    fi: ['Anna kelvollinen puhelinnumero: tarkista maatunnus ja numerot.', 'Puhelinnumero on vajaa: numeroita puuttuu.', 'Puhelinnumero on virheellinen: numeroita on liikaa.'],
    et: ['Sisestage kehtiv telefoninumber: kontrollige suunakoodi ja numbreid.', 'Telefoninumber on puudulik: mõni number on puudu.', 'Telefoninumber on vale: numbreid on liiga palju.'],
    lv: ['Ievadiet derīgu tālruņa numuru: pārbaudiet valsts kodu un ciparus.', 'Tālruņa numurs nav pilnīgs: trūkst ciparu.', 'Nepareizs tālruņa numurs: pārāk daudz ciparu.'],
    lt: ['Įveskite galiojantį telefono numerį: patikrinkite šalies kodą ir skaitmenis.', 'Telefono numeris neišsamus: trūksta skaitmenų.', 'Neteisingas telefono numeris: per daug skaitmenų.'],
    pl: ['Proszę podać prawidłowy numer telefonu: sprawdź prefiks i cyfry.', 'Niepełny numer telefonu: brakuje cyfr.', 'Nieprawidłowy numer telefonu: za dużo cyfr.'],
    cs: ['Zadejte platné telefonní číslo: zkontrolujte předvolbu a číslice.', 'Neúplné telefonní číslo: chybí číslice.', 'Chybné telefonní číslo: příliš mnoho číslic.'],
    sk: ['Zadajte platné telefónne číslo: skontrolujte predvoľbu a číslice.', 'Neúplné telefónne číslo: chýbajú číslice.', 'Nesprávne telefónne číslo: priveľa číslic.'],
    sl: ['Vnesite veljavno telefonsko številko: preverite klicno kodo in števke.', 'Nepopolna telefonska številka: manjkajo števke.', 'Napačna telefonska številka: preveč števk.'],
    hr: ['Unesite ispravan broj telefona: provjerite pozivni broj i znamenke.', 'Nepotpun broj telefona: nedostaju znamenke.', 'Neispravan broj telefona: previše znamenki.'],
    sr: ['Unesite ispravan broj telefona: proverite pozivni broj i cifre.', 'Nepotpun broj telefona: nedostaju cifre.', 'Neispravan broj telefona: previše cifara.'],
    hu: ['Adjon meg érvényes telefonszámot: ellenőrizze az előhívót és a számjegyeket.', 'Hiányos telefonszám: hiányoznak számjegyek.', 'Hibás telefonszám: túl sok a számjegy.'],
    ro: ['Introduceți un număr de telefon valid: verificați prefixul și cifrele.', 'Număr de telefon incomplet: lipsesc cifre.', 'Număr de telefon greșit: sunt prea multe cifre.'],
    bg: ['Въведете валиден телефонен номер: проверете кода и цифрите.', 'Непълен телефонен номер: липсват цифри.', 'Грешен телефонен номер: има твърде много цифри.'],
    el: ['Εισαγάγετε έγκυρο τηλέφωνο: ελέγξτε τον κωδικό χώρας και τα ψηφία.', 'Ελλιπές τηλέφωνο: λείπουν ψηφία.', 'Λάθος τηλέφωνο: υπάρχουν περισσότερα ψηφία.'],
    sq: ['Vendosni një numër telefoni të vlefshëm: kontrolloni prefiksin dhe shifrat.', 'Numër telefoni i paplotë: mungojnë shifra.', 'Numër telefoni i gabuar: ka shumë shifra.'],
    tr: ['Geçerli bir telefon numarası girin: ülke kodunu ve rakamları kontrol edin.', 'Eksik telefon numarası: bazı rakamlar eksik.', 'Hatalı telefon numarası: fazla rakam var.'],
    ar: ['أدخلوا رقم هاتف صحيحًا: تحققوا من رمز الدولة والأرقام.', 'رقم الهاتف غير مكتمل: تنقصه أرقام.', 'رقم الهاتف غير صحيح: عدد الأرقام زائد.'],
    zh: ['请输入有效的电话号码：请检查国家代码和数字。', '电话号码不完整：缺少数字。', '电话号码有误：数字过多。']
  };
  var LG = (document.documentElement.lang || 'it').slice(0, 2).toLowerCase(); if (LG === 'nb') LG = 'no';
  var T = TX[LG] || TX.en, SEL = 'input[type=tel]', LIB = null, PAESI = null;

  /* Paese proposto: fuso orario del visitatore, altrimenti lingua della pagina */
  var FUSI = { Rome: 'IT', Paris: 'FR', Berlin: 'DE', Busingen: 'DE', Vienna: 'AT', Zurich: 'CH', Madrid: 'ES', Lisbon: 'PT', London: 'GB', Dublin: 'IE', Brussels: 'BE', Amsterdam: 'NL', Luxembourg: 'LU', Monaco: 'MC', Copenhagen: 'DK', Stockholm: 'SE', Oslo: 'NO', Helsinki: 'FI', Tallinn: 'EE', Riga: 'LV', Vilnius: 'LT', Warsaw: 'PL', Prague: 'CZ', Bratislava: 'SK', Ljubljana: 'SI', Zagreb: 'HR', Belgrade: 'RS', Budapest: 'HU', Bucharest: 'RO', Sofia: 'BG', Athens: 'GR', Nicosia: 'CY', Tirane: 'AL', Istanbul: 'TR', Malta: 'MT', San_Marino: 'SM', Dubai: 'AE', Riyadh: 'SA', Qatar: 'QA', Shanghai: 'CN', New_York: 'US', Chicago: 'US', Los_Angeles: 'US' };
  var LINGUE = { it: 'IT', en: 'GB', fr: 'FR', de: 'DE', es: 'ES', pt: 'PT', nl: 'NL', da: 'DK', sv: 'SE', no: 'NO', fi: 'FI', et: 'EE', lv: 'LV', lt: 'LT', pl: 'PL', cs: 'CZ', sk: 'SK', sl: 'SI', hr: 'HR', sr: 'RS', hu: 'HU', ro: 'RO', bg: 'BG', el: 'GR', sq: 'AL', tr: 'TR', ar: 'AE', zh: 'CN' };
  var CASA = (function () { var z = ''; try { z = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').split('/').pop(); } catch (e) {} return FUSI[z] || LINGUE[LG] || 'IT'; })();

  function visibile(i) { return !i.disabled && i.getClientRects().length > 0; }
  /* popup sconto: hanno già il prefisso scritto accanto, scelto con il campo "Stato" */
  function prefissoPopup(i) { var b = i.parentNode && i.parentNode.querySelector('#pdsc-pre,#s-nl-pre'); return b ? b.textContent.trim() : null; }

  /* '' se il numero va bene, altrimenti il messaggio. o.n = numero internazionale */
  function controlla(i, o) {
    var v = i.value.trim().replace(/^00/, '+'), pre = prefissoPopup(i), cif = v.replace(/\D/g, '');
    if (pre && v.charAt(0) !== '+') v = pre + ' ' + v;
    if (!cif || /[a-z]{3}/i.test(v)) return T[0];
    if (/^(\d)\1+$/.test(cif)) return T[0];
    if (!LIB) return cif.length < 8 ? T[1] : cif.length > 15 ? T[2] : '';
    var cc = (i.__pdSel && i.__pdSel.value) || CASA, p = null;
    try { p = LIB.parsePhoneNumberFromString(v, cc); } catch (e) {}
    if (p && (p.country === 'IT' || p.countryCallingCode === '39') && /^3/.test(p.nationalNumber)) {   // cellulari italiani: 10 cifre
      var n = String(p.nationalNumber).length; if (n !== 10) return n < 10 ? T[1] : T[2];
    }
    if (p && p.isValid()) { if (o) { o.n = p.formatInternational(); o.p = p; } return ''; }
    var l = ''; try { l = LIB.validatePhoneNumberLength(v, cc); } catch (e) {}
    return l === 'TOO_SHORT' ? T[1] : l === 'TOO_LONG' ? T[2] : T[0];
  }
  function mostra(i, msg) {
    var m = i.__pdMsg, dopo = i.__pdBox || (prefissoPopup(i) ? i.parentNode : i);
    if (!m || !m.isConnected) {
      if (!msg) { i.removeAttribute('aria-invalid'); return; }
      m = i.__pdMsg = document.createElement('div'); m.setAttribute('aria-live', 'polite');
      m.style.cssText = 'margin-top:6px;font:700 13.5px/1.4 Manrope,system-ui,sans-serif;color:#d13a2c';
      dopo.parentNode.insertBefore(m, dopo.nextSibling);
    }
    m.textContent = msg; m.hidden = !msg;
    if (msg) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid');
  }
  var PRE = { IT: 39, DE: 49, AT: 43, CH: 41, FR: 33, BE: 32, LU: 352, ES: 34, PT: 351, GB: 44, IE: 353, US: 1, NL: 31, PL: 48, CZ: 420, SK: 421, SI: 386, HR: 385, RS: 381, AL: 355, TR: 90, RO: 40, HU: 36, BG: 359, GR: 30, CY: 357, DK: 45, NO: 47, SE: 46, FI: 358, EE: 372, LV: 371, LT: 370, AE: 971, SA: 966, QA: 974, CN: 86, MT: 356 };
  function scritta(sel) { if (sel && sel.__et) { var c = ''; try { c = LIB ? '+' + LIB.getCountryCallingCode(sel.value) : PRE[sel.value] ? '+' + PRE[sel.value] : sel.value; } catch (e) {} sel.__et.textContent = c + ' ▾'; } }
  function prefissi(sel) {
    if (!LIB || !sel || sel.options.length > 1) return;
    if (!PAESI) {
      var dn = null; try { dn = new Intl.DisplayNames([LG], { type: 'region' }); } catch (e) {}
      PAESI = LIB.getCountries().map(function (c) { var n = c; try { n = dn ? dn.of(c) : c; } catch (e) {} return [c, n, '+' + LIB.getCountryCallingCode(c)]; })
        .sort(function (a, b) { return a[1].localeCompare(b[1], LG); });
    }
    var ora = sel.value; sel.textContent = '';
    PAESI.forEach(function (p) { var o = document.createElement('option'); o.value = p[0]; o.textContent = p[2] + ' ' + p[0] + ' · ' + p[1]; sel.appendChild(o); });
    sel.value = ora; scritta(sel);
  }
  /* se scrivono il prefisso a mano, il menu si adegua */
  function adegua(i, togli) {   // togli: finito di scrivere, il prefisso resta solo nel menu accanto e non due volte
    var s = i.__pdSel, v = i.value.trim().replace(/^00/, '+'); if (!LIB || !s || v.charAt(0) !== '+') return;
    try { var p = LIB.parsePhoneNumberFromString(v); if (p && p.country) { s.value = p.country; scritta(s); if (togli && p.isValid() && s.value === p.country) i.value = p.formatNational(); } } catch (e) {}
  }
  function prepara(i) {
    if (i.__pdTel) return; i.__pdTel = 1; i.required = true; i.setAttribute('inputmode', 'tel');
    if (!prefissoPopup(i)) {
      var s = document.createElement('select'), w = document.createElement('div'), cs = getComputedStyle(i), lab = i.closest('label');
      s.setAttribute('aria-label', '+…'); s.setAttribute('autocomplete', 'off');
      var o = document.createElement('option'); o.value = CASA; o.textContent = CASA; s.appendChild(o);
      /* si vede solo "+39 ▾"; il menu vero sta sopra, trasparente, e apre l'elenco dei Paesi */
      var q = document.createElement('div'), et = document.createElement('span');
      q.style.cssText = 'position:relative;flex:0 0 68px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font:600 15px/1 Manrope,system-ui,sans-serif;direction:ltr;border:' + cs.border + ';border-radius:' + cs.borderRadius + ';background:' + cs.backgroundColor + ';color:' + cs.color;
      s.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;font-size:16px;-webkit-appearance:menulist-button;appearance:auto';
      et.setAttribute('aria-hidden', 'true'); q.appendChild(et); q.appendChild(s); s.__et = et;
      s.addEventListener('focus', function () { q.style.outline = '2px solid #3b6fe0'; }); s.addEventListener('blur', function () { q.style.outline = ''; });
      w.style.cssText = 'display:flex;gap:6px;width:100%;min-width:0;align-items:stretch';
      if (lab && !lab.htmlFor) { if (!i.id) i.id = 'pdtel' + Math.random().toString(36).slice(2, 7); lab.htmlFor = i.id; }
      i.parentNode.insertBefore(w, i); w.appendChild(q); w.appendChild(i);
      i.style.flex = '1 1 0'; i.style.minWidth = '0'; i.style.width = '100%'; i.style.paddingLeft = i.style.paddingRight = '11px'; i.removeAttribute('placeholder');
      i.__pdSel = s; i.__pdBox = w; prefissi(s); scritta(s);
      var st = document.getElementById('pdtel-css');
      if (!st) { st = document.createElement('style'); st.id = 'pdtel-css'; st.textContent = 'select[aria-label="+…"] option{color:#0d1524;background:#fff}'; document.head.appendChild(st); }
      s.addEventListener('change', function () { scritta(s); if (i.value.trim().charAt(0) !== '+' && i.value.trim()) mostra(i, controlla(i)); });
    }
    i.addEventListener('blur', function () { adegua(i, true); if (i.value.trim()) mostra(i, controlla(i)); });
    i.addEventListener('input', function () { adegua(i); if (i.__pdMsg && !i.__pdMsg.hidden && !controlla(i)) mostra(i, ''); });
    adegua(i, true);
  }
  function carica() {
    if (window.__pdTelLib) return; window.__pdTelLib = 1;
    var s = document.createElement('script'); s.src = '/assets/js/libphonenumber-max.js?v=1'; s.async = true;
    s.onload = function () { LIB = window.libphonenumber || null; document.querySelectorAll(SEL).forEach(function (i) { if (i.__pdTel) { prefissi(i.__pdSel); adegua(i, document.activeElement !== i); } }); };
    document.head.appendChild(s);
  }
  /* le regole dei numeri di telefono (pesanti) arrivano al primo tocco, scorrimento o tasto: la pagina si apre più in fretta */
  var attesa = 0;
  function appena() {
    if (attesa || window.__pdTelLib) return; attesa = 1;
    var E = ['pointerdown', 'touchstart', 'keydown', 'scroll', 'focusin', 'mousemove'];
    function via() { E.forEach(function (n) { removeEventListener(n, via, true); }); if (window.requestIdleCallback) requestIdleCallback(carica, { timeout: 1200 }); else setTimeout(carica, 200); }
    E.forEach(function (n) { addEventListener(n, via, { capture: true, passive: true }); });
  }
  function scansiona() { var l = document.querySelectorAll(SEL); if (!l.length) return; appena(); l.forEach(prepara); }

  /* prima di tutti gli altri controlli: se il telefono non va, il modulo non parte */
  function blocca(e, area) {
    var lista = [].filter.call(area.querySelectorAll(SEL), visibile), ko = null;
    lista.forEach(function (i) {
      prepara(i); var o = {}, msg = controlla(i, o); mostra(i, msg);
      if (msg) ko = ko || i; else if (o.n && !prefissoPopup(i)) i.value = o.n;
      else if (o.p && /^\s*(\+|00)/.test(i.value)) {   // popup: il prefisso scritto a mano vince su quello accanto, senza doppioni
        i.parentNode.querySelector('#pdsc-pre,#s-nl-pre').textContent = '+' + o.p.countryCallingCode; i.value = String(o.p.nationalNumber);
      }
    });
    if (!ko) return;
    e.preventDefault(); e.stopImmediatePropagation();
    ko.focus({ preventScroll: true }); ko.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  window.addEventListener('submit', function (e) {
    var f = e.target; if (!f || f.tagName !== 'FORM') return;
    if (f.id === 'qForm' && [].some.call(f.querySelectorAll('[required]:not([type=tel])'), function (x) { return !x.checkValidity(); })) return;   // prima gli altri campi: li segnala la pagina
    blocca(e, f);
  }, true);
  /* listini: lì non c'è un <form>, solo il pulsante */
  window.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#f-send'); if (!b) return;
    var t = document.getElementById('f-phone'); if (t) blocca(e, t.closest('.contact') || t.parentNode.parentNode);
  }, true);

  /* da telefono, mentre si compila un modulo, i pulsanti fluttuanti non coprono i campi */
  var fl = document.createElement('style'); fl.textContent = '@media(max-width:820px){html.pd-scrive .pf-wa,html.pd-scrive .pf-top-btn,html.pd-scrive .pdlang,html.pd-scrive #pdlang,html.pd-scrive .pdsc-pill,html.pd-scrive .pdsc-tz,html.pd-scrive .s-nl-pill,html.pd-scrive .xm-sleigh{opacity:0!important;pointer-events:none!important;visibility:hidden!important}}'; document.head.appendChild(fl);
  var radice = document.documentElement.classList, campo = function (x) { return x && /^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName || '') && (x.closest('form[action$="/pd/modulo"],form.pa-f') || /^f-(name|email|phone|msg)$/.test(x.id)); };
  document.addEventListener('focusin', function (e) { radice.toggle('pd-scrive', !!campo(e.target)); });
  document.addEventListener('focusout', function () { setTimeout(function () { if (!campo(document.activeElement)) radice.remove('pd-scrive'); }, 150); });

  scansiona();
  var tm = null;
  try { new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(scansiona, 120); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
})();
