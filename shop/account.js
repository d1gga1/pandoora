/* Pandoora Shop — area clienti.
   Account, accesso, indirizzi, preferiti e carrello salvati, richiesta d'ordine dal carrello.
   I dati stanno su Supabase (Edge Function "pd"): https://nvfbnwioyqifmftrpnbx.supabase.co/functions/v1/pd/clienti */
(function () {
  'use strict';
  if (window.PDA) return;
  var API = window.PD_ACC_API || 'https://nvfbnwioyqifmftrpnbx.supabase.co/functions/v1/pd/clienti';
  /* chiave di accesso del cliente: localStorage se "ricordami", altrimenti solo per questa sessione del browser */
  var TK = 'pdAccT';
  function tokenLeggi() { try { return localStorage.getItem(TK) || sessionStorage.getItem(TK) || ''; } catch (e) { return ''; } }
  function tokenSalva(t, ricorda) { try { localStorage.removeItem(TK); sessionStorage.removeItem(TK); if (t) { (ricorda === false ? sessionStorage : localStorage).setItem(TK, t); localStorage.setItem('pdHaAcc', '1'); } } catch (e) {} }
  function intestazioni(json) { var h = { 'X-PD': '1' }; if (json) h['Content-Type'] = 'application/json'; var t = tokenLeggi(); if (t) h['X-PD-Token'] = t; return h; }
  /* Lingua della pagina. I testi italiani sono in questo file; quelli delle altre 27 lingue in /shop/i18n/conto.<lingua>.js
     (window.PD_CONTO), scritti da _seo-tools/conto_lingue_20261222/gen.py: si caricano solo sulle pagine estere. */
  var LG = String(document.documentElement.lang || 'it').slice(0, 2).toLowerCase(); if (LG === 'nb') LG = 'no';
  var LOC = { it: 'it-IT', en: 'en-IE', no: 'nb-NO', sr: 'sr-Latn-RS', ar: 'ar-AE-u-nu-latn', zh: 'zh-CN' }[LG] || LG;
  var LP = LG === 'it', attesaL = [], TA2 = {}; // LP = testi della lingua pronti
  function A(x) { return TA2[x] || x; } // testi della pagina "Il mio account"
  function quandoLingua(f) { if (LP) f(); else attesaL.push(f); }
  if (!LP) (function () {
    var e = document.createElement('script'); e.src = '/shop/i18n/conto.' + LG + '.js?v=1';
    e.onload = e.onerror = function () { var D = window.PD_CONTO; if (D) { Object.assign(T, D.t); Object.assign(TC, D.c); PG = D.p; TA2 = D.a || {}; } LP = true; var q = attesaL; attesaL = []; q.forEach(function (f) { f(); }); };
    document.head.appendChild(e);
  })();
  var SHOP = (LG !== 'it' && (/^(\/[a-z]{2}\/[a-z-]+\/)/.exec(location.pathname) || [])[1] || '/shop/'), ACC = SHOP + 'account/';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var EUR = new Intl.NumberFormat(LOC, { style: 'currency', currency: 'EUR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
  var eur = function (x) { return EUR.format(+x || 0); };
  var dataIt = function (t, ora) { var d = new Date(t * 1000); return d.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' }) + (ora ? ', ' + d.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }) : ''); };
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  var IC = {
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/></svg>',
    box: '<svg viewBox="0 0 24 24"><path d="M4 7l8-4 8 4v10l-8 4-8-4z"/><path d="M4 7l8 4 8-4M12 11v10"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    id: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.5 16c.7-1.6 2-2.4 3.5-2.4s2.8.8 3.5 2.4M15 10h4M15 13h3"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    out: '<svg viewBox="0 0 24 24"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>'
  };

  /* bottone in alto nella lingua della pagina: accedi | accedi o registrati | il mio account */
  var TA = ({"en": "Sign in|Sign in or register|My account", "de": "Anmelden|Anmelden oder registrieren|Mein Konto", "fr": "Connexion|Se connecter ou s’inscrire|Mon compte", "es": "Acceder|Acceder o registrarse|Mi cuenta", "pt": "Entrar|Entrar ou registar-se|A minha conta", "nl": "Inloggen|Inloggen of registreren|Mijn account", "pl": "Zaloguj się|Zaloguj się lub zarejestruj|Moje konto", "cs": "Přihlásit|Přihlásit se nebo zaregistrovat|Můj účet", "sk": "Prihlásiť|Prihlásiť sa alebo zaregistrovať|Môj účet", "sl": "Prijava|Prijava ali registracija|Moj račun", "hr": "Prijava|Prijava ili registracija|Moj račun", "sr": "Prijava|Prijava ili registracija|Moj nalog", "sq": "Hyr|Hyr ose regjistrohu|Llogaria ime", "el": "Σύνδεση|Σύνδεση ή εγγραφή|Ο λογαριασμός μου", "tr": "Giriş|Giriş yap veya kaydol|Hesabım", "ar": "دخول|تسجيل الدخول أو إنشاء حساب|حسابي", "zh": "登录|登录或注册|我的账户", "ro": "Intră în cont|Autentificare sau înregistrare|Contul meu", "hu": "Belépés|Belépés vagy regisztráció|Fiókom", "bg": "Вход|Вход или регистрация|Моят профил", "sv": "Logga in|Logga in eller registrera dig|Mitt konto", "da": "Log ind|Log ind eller opret konto|Min konto", "no": "Logg inn|Logg inn eller registrer deg|Min konto", "fi": "Kirjaudu|Kirjaudu tai rekisteröidy|Oma tili", "lt": "Prisijungti|Prisijungti arba registruotis|Mano paskyra", "lv": "Ieiet|Ieiet vai reģistrēties|Mans konts", "et": "Logi sisse|Logi sisse või registreeru|Minu konto"}[(document.documentElement.lang || 'it').slice(0, 2)] || 'Accedi|Accedi o registrati|Il mio account').split('|');

  /* ---------------- stato e chiamate al server ---------------- */
  var S = { pronto: false, utente: null, indirizzi: [], n_ordini: 0, offline: false };
  var attesa = [];
  function api(a, dati) {
    if (/^(accedi|registra|recupera|ordine)$/.test(a)) try { localStorage.setItem('pdAccDove', SHOP); } catch (e) {} // i link delle email aprono la pagina italiana: da lì si torna alla lingua del cliente
    var get = a === 'stato';
    var attesaMs = a === 'ordine' ? 45000 : 12000; // l'ordine salva i dati e invia le email: gli diamo più tempo
    var tempo = new Promise(function (ok) { setTimeout(function () { ok(null); }, attesaMs); }); // se il server non risponde in tempo
    return Promise.race([tempo, fetch(API + (get ? '?a=stato' + (window.pdVisitatore ? '&pdv=' + encodeURIComponent(window.pdVisitatore()) : '') : ''), get ? { cache: 'no-store', headers: tokenLeggi() ? { 'X-PD-Token': tokenLeggi() } : {} } : {
      method: 'POST', cache: 'no-store',
      headers: intestazioni(true), body: JSON.stringify(Object.assign({ a: a, pdv: window.pdVisitatore ? window.pdVisitatore() : '' }, dati || {}))
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false, errore: T.gen }; }).then(function (j) {
        if (j && j.token) tokenSalva(j.token, j.ricorda);
        if (a === 'esci' || a === 'elimina' && j && j.ok) tokenSalva('');
        if (a === 'stato' && j && j.ok && !j.utente) tokenSalva('');
        if (r.status === 401 && a !== 'accedi' && j && j.errore === 'Accesso richiesto') { tokenSalva(''); S.utente = null; aggiornaHeader(); } // password sbagliata: resta collegato
        if (LG !== 'it' && j && j.errore) j.errore = erroreLingua(a, j, r.status);
        return j;
      });
    })]).then(function (r) { return r || { ok: false, offline: true, errore: a === 'ordine' ? T.lenta : T.srv }; })
      .catch(function () { return { ok: false, offline: true, errore: T.rete }; });
  }
  function erroreLingua(a, j, stato) {
    if (j.campo === 'paga') return T.prezzi;
    if (j.campo === 'email') return stato === 409 ? T.esiste : T.eMail;
    if (stato === 401 && /^(accedi|email|elimina|password)$/.test(a)) return a === 'accedi' ? T.log : A('Password non corretta.');
    return T[{ telefono: 'eTel', privacy: 'ePriv', password: 'ePw', nuova: 'ePw' }[j.campo]] || (j.campo ? T.eCampi : T.gen);
  }
  function carrelloLocale() { return ls('pdShopCart2') || []; }
  function preferitiLocali() { return ls('pdShopFav') || []; }
  function shopReload() { if (window.PDShop && window.PDShop.reload) window.PDShop.reload(); }
  /* dati arrivati dal server dopo accesso/registrazione: il server diventa la copia di riferimento */
  function applica(d, scriviLocale) {
    S.utente = d.utente || null; S.indirizzi = d.indirizzi || []; S.n_ordini = d.n_ordini || 0;
    if (S.utente && scriviLocale) {
      ls('pdShopCart2', d.carrello || []); ls('pdShopFav', d.preferiti || []);
      try { localStorage.removeItem('pdAccDirty'); } catch (e) {}
      shopReload();
    }
    if (S.utente && S.utente.newsletter && !ls('pdNl')) ls('pdNl', { nome: S.utente.nome, email: S.utente.email, d: new Date().toISOString().slice(0, 10) });
    aggiornaHeader();
  }
  /* il sito ha cambiato carrello o preferiti: li salviamo anche sul server */
  var tSync = null, sporco = {};
  function cambiato(k) {
    if (!S.utente) return;
    sporco[k === 'pdShopFav' ? 'preferiti' : 'carrello'] = 1;
    ls('pdAccDirty', 1);
    clearTimeout(tSync); tSync = setTimeout(invia, 900);
  }
  function invia() {
    if (!S.utente) return;
    var d = {};
    if (sporco.carrello) d.carrello = carrelloLocale();
    if (sporco.preferiti) d.preferiti = preferitiLocali();
    sporco = {};
    api('sync', d).then(function (r) { if (r.ok) { try { localStorage.removeItem('pdAccDirty'); } catch (e) {} } });
  }
  addEventListener('pagehide', function () {
    if (!S.utente || (!sporco.carrello && !sporco.preferiti)) return;
    var d = { a: 'sync' };
    if (sporco.carrello) d.carrello = carrelloLocale();
    if (sporco.preferiti) d.preferiti = preferitiLocali();
    try { fetch(API, { method: 'POST', keepalive: true, headers: intestazioni(true), body: JSON.stringify(d) }); } catch (e) {}
  });

  function avvio() {
    return api('stato').then(function (d) {
      S.pronto = true; S.pag = d.pag || null;
      if (!d.ok) { S.offline = true; aggiornaHeader(); return; }
      if (d.utente) {
        if (ls('pdAccDirty')) { // modifiche fatte su questo dispositivo e non ancora salvate: hanno la precedenza
          applica(d, false); sporco = { carrello: 1, preferiti: 1 }; invia();
        } else applica(d, true);
      } else applica(d, false);
    }).then(function () { quandoLingua(function () { var q = attesa; attesa = []; q.forEach(function (f) { f(); }); }); });
  }
  function quandoPronto(f) { if (S.pronto) quandoLingua(f); else attesa.push(f); }

  /* ---------------- pulsante nell'intestazione ---------------- */
  function aggiornaHeader() {
    var ic = $('.s-head .s-icons');
    if (!ic) return;
    var b = $('#s-acc-btn');
    if (!b) {
      b = document.createElement('a'); b.className = 's-ic'; b.id = 's-acc-btn'; b.href = ACC;
      var fav = $('#s-fav-btn'); ic.insertBefore(b, fav || ic.firstChild);
    }
    var u = S.utente;
    b.classList.toggle('pa-in', !!u);
    b.setAttribute('aria-label', u ? TA[2] : TA[1]);
    b.innerHTML = IC.user + (u ? esc(u.nome || 'Account') : TA[0]) + (u ? '<span class="pa-ini" aria-hidden="true">' + esc((u.nome || '?').charAt(0).toUpperCase()) + '</span>' : '');
  }

  /* ---------------- moduli ---------------- */

  /* testi del modulo d'ordine, dell'accesso e degli avvisi */
  var COL = LG, T = {"x": "Chiudi", "coT": "Richiesta d'ordine", "coI": "Inviando la richiesta non pagate ancora nulla e non serve nessuna carta. <b>Per il pagamento vi contatta un nostro gestore dopo l'ordine</b>: insieme confermate ordine, tempi e prezzo (50% di anticipo alla conferma, 50% quando la merce è pronta). Il rilievo delle misure si fa dopo la conferma e l'anticipo.", "sconti": "Sconti", "hai": "Avete già un account?", "acc": "Accedi", "via": "Via e numero civico", "cap": "CAP", "citta": "Città", "prov": "Provincia", "provPh": "es. TV", "paese": "Paese", "paeseV": "Italia", "note": "Note per noi (facoltative)", "noteP": "Misure del vano, piano, orari, richieste…", "crea": "Create il mio account con questi dati: ritrovo ordini, carrello e preferiti", "pw": "Scegliete una password (almeno 8 caratteri)", "nl": "Voglio ricevere la newsletter con offerte e novità", "priv2": "Ho letto l'<a href=\"/privacy/\" target=\"_blank\">informativa privacy</a> e acconsento al trattamento dei dati per gestire la richiesta.", "invia": "Invia la richiesta d'ordine", "consegna": "Consegna", "siete": "Siete", "priv_": "Privato", "az": "Azienda", "prof": "Professionista", "nome1": "Nome", "cogn": "Cognome", "telL": "Telefono", "zona": "Zona <small style=\"font-weight:400;opacity:.7\">(facoltativa: città o provincia)</small>", "zonaPh": "es. Treviso", "rs": "Ragione sociale", "piva": "Partita IVA", "cf": "Codice fiscale", "invio": "Invio in corso…", "ok1": "Ottima scelta", "ordN": "Ordine", "okP": "Avete comprato direttamente da chi produce: niente ricarichi da rivenditore, misure fatte sul vostro vano e una squadra che vi segue fino alla consegna. Vi abbiamo mandato il riepilogo via email.", "st1": "Entro 24 ore lavorative", "st1s": "vi contatta un nostro gestore per rivedere l'ordine e il prezzo e per indicarvi come pagare", "cont": "Continua sullo shop", "dom": "Domande sul prodotto o sul pagamento?", "o": "o", "eCampi": "Compilate i campi evidenziati.", "eMail": "Controllate l'indirizzo email.", "ePriv": "Serve il consenso all'informativa privacy.", "ePw": "La password deve avere almeno 8 caratteri.", "eTel": "Controllate il numero di telefono.", "steps": "<li><b>Conferma e anticipo del 50%</b><span>l'ordine diventa definitivo</span></li><li><b>Rilievo delle misure</b><span>dopo l'anticipo, per produrre sul vostro vano al millimetro</span></li><li><b>Produzione a Fontanelle (TV)</b><span>nel nostro stabilimento, con i controlli prima della spedizione</span></li><li><b>Saldo del 50% e consegna</b><span>quando la merce è pronta; posa compresa in Veneto, Friuli Venezia Giulia e Lombardia, se l'avete scelta</span></li>", "gar": "Porte con garanzia di 2 anni e 10 anni su cerniere e serratura AGB.", "come": "Ordinate come", "mod": "Modifica", "nuovo": "Nuovo indirizzo", "ritiro": "Ritiro in sede o da concordare", "salva": "Salva nel mio account", "segui": "Segui l'ordine", "em": "Email", "pwL": "Password", "mos": "Mostra", "nas": "Nascondi", "mom": "Un attimo…", "resta": "Resta collegato", "dim": "Password dimenticata?", "recT": "Scrivete l'email del vostro account: vi mandiamo un link per scegliere una nuova password.", "recB": "Mandami il link", "recI": "Torna all'accesso", "recOk": "Fatto. Se l'email corrisponde a un account, tra poco ricevete il link (controllate anche nello spam). Il link vale 1 ora.", "gen": "Qualcosa non ha funzionato.", "log": "Email o password non corretti.", "lenta": "La risposta sta tardando. Prima di reinviare, controllate la vostra email: se entro qualche minuto non arriva il riepilogo dell'ordine, scriveteci su WhatsApp al +39 388 470 6887.", "srv": "Il server non risponde. Riprovate tra qualche minuto, oppure inviate l'ordine su WhatsApp dal carrello.", "rete": "Connessione non riuscita. Controllate la rete e riprovate.", "noreg": "L'ordine non è stato registrato. Riprovate, oppure inviatelo su WhatsApp dal carrello.", "scad": "Il vostro accesso è scaduto: accedete di nuovo (link \"Accedi\" qui sopra) oppure inserite i vostri dati. Il carrello è salvato.", "pronto": "<b>Il vostro account è pronto:</b> confermate l'email dal messaggio che vi abbiamo inviato.", "esiste": "Con questa email esiste già un account: accedete per ritrovare ordini, carrello e preferiti.", "prezzi": ""};
  function campo(n, lab, o) {
    o = o || {};
    var t = o.type || 'text', v = o.v == null ? '' : o.v, cls = o.w ? ' class="w"' : '';
    if (t === 'textarea') return '<label' + cls + '>' + lab + '<textarea name="' + n + '" maxlength="' + (o.max || 1000) + '" placeholder="' + esc(o.ph || '') + '">' + esc(v) + '</textarea></label>';
    if (t === 'password') return '<label' + cls + '>' + lab + '<span class="pa-pw"><input name="' + n + '" type="password" autocomplete="' + (o.ac || 'current-password') + '" minlength="8" maxlength="200"' + (o.req === false ? '' : ' required') + '><button type="button" data-pw>' + T.mos + '</button></span></label>';
    return '<label' + cls + '>' + lab + '<input name="' + n + '" type="' + t + '" value="' + esc(v) + '"' + (o.ac ? ' autocomplete="' + o.ac + '"' : '') + (o.im ? ' inputmode="' + o.im + '"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.req ? ' required' : '') + ' maxlength="' + (o.max || 190) + '"></label>';
  }
  function anagraficaHTML(u, conEmail) {
    u = u || {};
    var tipo = u.tipo || 'privato';
    return '<div class="pa-lab">' + T.siete + '<div class="pa-seg" data-tipo>' + [['privato', T.priv_], ['azienda', T.az], ['professionista', T.prof]].map(function (x) {
      return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (tipo === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><input type="hidden" name="tipo" value="' + esc(tipo) + '"></div>'
      + '<div class="pa-g">' + campo('nome', T.nome1, { v: u.nome, ac: 'given-name', req: 1, max: 80 }) + campo('cognome', T.cogn, { v: u.cognome, ac: 'family-name', req: 1, max: 80 })
      + (conEmail ? campo('email', T.em, { type: 'email', v: u.email, ac: 'email', req: 1 }) : '')
      + campo('telefono', T.telL, { type: 'tel', v: u.telefono, ac: 'tel', im: 'tel', req: 1, max: 40, w: !conEmail ? 0 : 0 })
      + campo('zona', T.zona, { v: u.zona, ac: 'address-level2', max: 120, w: 1, ph: T.zonaPh }) + '</div>'
      + '<div class="pa-g" data-azienda' + (tipo === 'privato' ? ' hidden' : '') + '>' + campo('azienda', T.rs, { v: u.azienda, ac: 'organization', w: 1, max: 160 })
      + campo('piva', T.piva, { v: u.piva, max: 30 }) + campo('cf', T.cf, { v: u.cf, max: 30 }) + '</div>';
  }
  function legaModulo(f) {
    $$('[data-pw]', f).forEach(function (b) { b.onclick = function () { var i = b.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? T.mos : T.nas; }; });
    var seg = $('[data-tipo]', f);
    if (seg) $$('button', seg).forEach(function (b) {
      b.onclick = function () {
        $$('button', seg).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        $('[name=tipo]', f).value = b.dataset.v;
        var az = $('[data-azienda]', f); if (az) az.hidden = b.dataset.v === 'privato';
      };
    });
    $$('input,select,textarea', f).forEach(function (i) { i.addEventListener('input', function () { i.classList.remove('err'); }); });
    /* CAP obbligatorio solo per l'Italia (Paesi come gli Emirati non hanno codice postale) */
    $$('input[name$="paese"]', f).forEach(function (p) {
      var cap = $('[name="' + p.name.replace(/paese$/, 'cap') + '"]', f); if (!cap) return;
      var agg = function () { var it = /^(it|ita|italia|italy|italie|italien)?$/i.test(p.value.trim()); cap.required = it; if (!it) cap.classList.remove('err'); };
      p.addEventListener('input', agg); agg();
    });
  }
  function valori(f) {
    var o = {};
    $$('input,select,textarea', f).forEach(function (i) {
      if (!i.name) return;
      if (i.type === 'checkbox') o[i.name] = i.checked;
      else if (i.type === 'radio') { if (i.checked) o[i.name] = i.value; }
      else o[i.name] = i.value.trim();
    });
    return o;
  }
  function erroreModulo(f, r) {
    var m = $('.pa-msg', f); if (m) { m.className = 'pa-msg'; m.textContent = r.errore || T.gen; }
    if (r.campo) { var i = $('[name="' + r.campo + '"]', f); if (i) { i.classList.add('err'); i.focus(); } }
  }
  function attendi(f, si, testo) {
    var b = $('button[type=submit]', f); if (!b) return;
    if (si) { b.dataset.t = b.textContent; b.textContent = testo || T.mom; b.disabled = true; } else { b.textContent = b.dataset.t || b.textContent; b.disabled = false; }
    var n = $('[data-nopaga]', f); if (n) n.disabled = !!si;
  }
  function controllaPrima(f) { // controllo veloce prima di inviare
    var bad = null;
    $$('input[required],textarea[required]', f).forEach(function (i) {
      if (i.closest('[hidden]')) return;
      var ok = i.type === 'checkbox' ? i.checked : i.value.trim() !== '' && (i.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value.trim())) && (i.type !== 'password' || i.value.length >= 8);
      if (!ok) { i.classList.add('err'); bad = bad || i; }
    });
    if (bad) {
      erroreModulo(f, { errore: bad.type === 'checkbox' ? T.ePriv : bad.type === 'email' ? T.eMail : bad.type === 'password' ? T.ePw : T.eCampi });
      bad.focus(); return false;
    }
    return true;
  }

  /* modulo di accesso (usato nella pagina account e nella richiesta d'ordine) */
  function moduloAccesso(box, fatto, extra) {
    box.innerHTML = '<form class="pa-f" novalidate>' + campo('email', T.em, { type: 'email', ac: 'email', req: 1 }) + campo('password', T.pwL, { type: 'password' })
      + '<div class="pa-row"><label class="pa-chk"><input type="checkbox" name="ricordami" checked> ' + T.resta + '</label><button type="button" class="pa-link" data-recupera>' + T.dim + '</button></div>'
      + '<p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">' + T.acc + '</button>' + (extra || '') + '</form>';
    var f = $('form', box); legaModulo(f);
    $('[data-recupera]', f).onclick = function () { moduloRecupero(box, function () { moduloAccesso(box, fatto, extra); }, $('[name=email]', f).value); };
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return;
      var v = valori(f); attendi(f, true);
      api('accedi', { email: v.email, password: v.password, ricordami: v.ricordami, carrello: carrelloLocale(), preferiti: preferitiLocali() }).then(function (r) {
        attendi(f, false);
        if (!r.ok) return erroreModulo(f, r);
        applica(r, true); fatto && fatto(r);
      });
    };
    return f;
  }
  function moduloRecupero(box, indietro, email) {
    box.innerHTML = '<form class="pa-f" novalidate><p class="pa-sub" style="margin:0">' + T.recT + '</p>'
      + campo('email', T.em, { type: 'email', ac: 'email', req: 1, v: email }) + '<p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">' + T.recB + '</button>'
      + '<div class="pa-alt"><button type="button" class="pa-link" data-back>' + T.recI + '</button></div></form>';
    var f = $('form', box); legaModulo(f);
    $('[data-back]', f).onclick = indietro;
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return; attendi(f, true);
      api('recupera', { email: valori(f).email }).then(function (r) {
        attendi(f, false); if (!r.ok) return erroreModulo(f, r);
        var m = $('.pa-msg', f); m.className = 'pa-msg ok'; m.textContent = T.recOk;
        $('button[type=submit]', f).hidden = true;
      });
    };
  }

  /* ---------------- finestra ---------------- */
  var M = null, mPrima = null;
  function apriFinestra(html, opz) {
    chiudiFinestra(true);
    mPrima = document.activeElement;
    M = document.createElement('div'); M.className = 'pa-m'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
    M.innerHTML = '<div class="pa-m-box" data-lenis-prevent' + (opz && opz.largo ? ' style="max-width:760px"' : '') + '><button type="button" class="pa-x" aria-label="' + T.x + '">' + IC.x + '</button><div class="pa-m-c">' + html + '</div></div>';
    document.body.appendChild(M);
    document.documentElement.style.overflow = 'hidden'; window.PDM && window.PDM.stop && window.PDM.stop();
    $('.pa-x', M).onclick = function () { chiudiFinestra(); };
    M.addEventListener('mousedown', function (e) { if (e.target === M) chiudiFinestra(); });
    M.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudiFinestra(); });
    requestAnimationFrame(function () { M && M.classList.add('show'); var i = $('input:not([type=hidden]),button.s-btn', M); i && i.focus({ preventScroll: true }); });
    return $('.pa-m-c', M);
  }
  function chiudiFinestra(subito) {
    if (!M) return; var m = M; M = null;
    if (!subito && m.dataset.co && !m.dataset.fatto) setTimeout(function () { mostraAiuto(CO); }, 350);
    m.classList.remove('show'); setTimeout(function () { m.remove(); }, subito ? 0 : 300);
    document.documentElement.style.overflow = ''; window.PDM && window.PDM.start && window.PDM.start();
    if (mPrima && mPrima.focus) try { mPrima.focus({ preventScroll: true }); } catch (e) {}
  }


  /* ---------------- contatti e aiuto ---------------- */
  var TC = {"t1": "Prima di tutto, come vi contattiamo?", "s1": "Così, se qualcosa non vi convince o vi serve una mano con misure e consegna, possiamo aiutarvi anche se non completate subito la richiesta.", "nome": "Nome e cognome", "tel": "Telefono (anche WhatsApp)", "priv": "Ho letto l'<a href=\"/privacy/\" target=\"_blank\">informativa privacy</a> e acconsento al trattamento dei dati per gestire la richiesta, anche per essere ricontattato se non la completo.", "avanti": "Continua", "ah": "Possiamo aiutarvi?", "as": "Dubbi su misure, finitura, consegna o prezzo? Scriveteci: vi risponde direttamente chi produce.", "wa": "WhatsApp", "call": "Chiamateci", "waTxt": "Buongiorno, stavo per fare un ordine sul vostro shop e avrei una domanda.", "tot": "Totale indicativo"};
  var WA_NUM = '393884706887', TEL_NUM = '+393884706887';
  var CO = null; // ordine aperto nella finestra
  var rifVis = function () { return window.pdRif ? window.pdRif() : ''; };
  function datiBozza(o, extra) {
    return Object.assign({ righe: o.righe, totali: { sub: o.sub, disc: o.disc, tot: o.tot }, pagina: location.pathname, lingua: LG, rif: rifVis() }, extra || {});
  }
  function stileExtra() {
    if (document.getElementById('pa-extra-css')) return;
    var st = document.createElement('style'); st.id = 'pa-extra-css';
    st.textContent = '.pa-step1{background:var(--soft,#f4f2ee);border-radius:16px;padding:16px 16px 18px;margin-top:14px}.pa-step1 h3{margin:0 0 4px;font:800 16px var(--body)}.pa-step1 .pa-sub{margin:0 0 12px;font-size:13.5px}'
      + '.pa-help{position:fixed;right:18px;bottom:18px;z-index:2147483000;width:min(360px,calc(100vw - 36px));background:#fff;color:var(--ink,#0d1524);border-radius:18px;box-shadow:0 18px 50px rgba(13,21,36,.22);padding:18px 18px 16px;font:500 14px/1.45 var(--body,system-ui);transform:translateY(20px);opacity:0;transition:transform .35s,opacity .35s}'
      + '.pa-help.show{transform:none;opacity:1}.pa-help h4{margin:0 0 6px;margin-inline-end:26px;font:800 17px var(--body,system-ui)}.pa-help p{margin:0 0 12px;color:var(--ink2,#3a4252)}.pa-help .s-btns{display:flex;gap:8px;flex-wrap:wrap}.pa-help .s-btn{flex:1 1 0;min-width:0;padding-left:12px;padding-right:12px;text-align:center;justify-content:center;white-space:nowrap}'
      + '.pa-help .pa-hx{position:absolute;top:10px;inset-inline-end:10px;border:0;background:none;width:30px;height:30px;cursor:pointer;color:inherit;opacity:.6}.pa-help .pa-hx svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2}'
      + '.pa-pag{display:grid;gap:6px;margin-top:-8px}.pa-pr{display:flex;justify-content:space-between;gap:12px}.pa-pr span{color:var(--ink2)}.pa-pr.ora{border-top:1px solid var(--line);padding-top:10px;font-size:17px}.pa-pr.ora span{color:inherit;font-weight:800}.pa-pag small{font-size:13px;color:var(--ink2)}.pa-cond{margin:0;font:500 13px/1.5 var(--body);color:var(--ink2)}.pa-cond a{color:var(--ink);font-weight:700}'
      + '@media(max-width:600px){.pa-help{right:12px;left:12px;bottom:12px;width:auto}}';
    document.head.appendChild(st);
  }
  /* chi chiude la richiesta d'ordine senza inviarla: un aiuto discreto, una volta per visita */
  function mostraAiuto(o) {
    try { if (sessionStorage.getItem('pdAiuto')) return; sessionStorage.setItem('pdAiuto', '1'); } catch (e) {}
    if (!o || !o.righe || !o.righe.length) return;
    stileExtra();
    var testo = TC.waTxt + '\n\n' + o.righe.map(function (l) { return '• ' + l.qty + ' × ' + l.name; }).join('\n') + '\n' + TC.tot + ': ' + eur(o.tot);
    var href = 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(testo);
    if (window.pdConRif) href = window.pdConRif(href);
    var d = document.createElement('div'); d.className = 'pa-help'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', TC.ah);
    d.innerHTML = '<button type="button" class="pa-hx" aria-label="' + T.x + '">' + IC.x + '</button><h4>' + esc(TC.ah) + '</h4><p>' + esc(TC.as) + '</p>'
      + '<div class="s-btns"><a class="s-btn s-btn-p" target="_blank" rel="noopener" href="' + esc(href) + '">' + esc(TC.wa) + '</a><a class="s-btn s-btn-o" href="tel:' + TEL_NUM + '">' + esc(TC.call) + '</a></div>';
    document.body.appendChild(d);
    requestAnimationFrame(function () { d.classList.add('show'); });
    var via = function () { d.classList.remove('show'); setTimeout(function () { d.remove(); }, 400); };
    $('.pa-hx', d).onclick = via;
    $$('a', d).forEach(function (a) { a.addEventListener('click', function () { window.pdEvento && window.pdEvento('aiuto', 'clic su ' + (a.href.indexOf('tel:') === 0 ? 'telefono' : 'WhatsApp')); setTimeout(via, 300); }); });
    window.pdEvento && window.pdEvento('aiuto', 'proposto dopo aver chiuso l\'ordine · ' + Math.round(o.tot || 0) + ' €');
  }

  /* ---------------- pagamento online, solo porte (Stripe) ----------------
     Si attiva da solo quando la funzione "pd" ha le chiavi Stripe (S.pag). La cifra la ricalcola il server:
     qui si mostra e basta; se i due conti non coincidono il server non apre il pagamento.
     Regole (22/12/2026): porte con montaggio = anticipo del 50% o tutto subito; porte senza montaggio = tutto subito.
     Ogni importo si paga con tutti i metodi accesi su Stripe: il metodo si sceglie là, qui si sceglie solo quanto. */
  var PG = {"rp": "Porte, IVA esclusa", "iva": "IVA {i}%", "tot": "Totale porte, IVA inclusa", "sped": "Spedizione calcolata a parte.", "altri": "Gli altri prodotti non si pagano online: li confermiamo insieme a voi.", "paga": "Ordina e paga {x}", "no": "Invia la richiesta senza pagare ora", "cond": "Ordinando accettate le <a href=\"/condizioni-di-vendita/\" target=\"_blank\">condizioni di vendita</a>. Le porte sono fatte su misura: il diritto di recesso è escluso.", "sc": "Gli sconti non sono cumulabili: su ogni prodotto vale il più alto.", "vado": "Vi portiamo al pagamento…", "att": "Controlliamo il pagamento…", "ok": "Anticipo ricevuto, grazie", "okP": "Abbiamo ricevuto <b>{x}</b> per l'ordine. Vi abbiamo mandato la conferma via email.", "ok1": "Entro 24 ore lavorative", "ok1s": "vi contatta un nostro gestore per il rilievo delle misure, i tempi e la spedizione", "ok2": "Saldo porte di {y}", "ok2s": "quando la merce è pronta", "el": "Pagamento in elaborazione", "elP": "La banca lo sta ancora confermando. Vi scriviamo appena arriva: non serve pagare di nuovo.", "rip": "Paga {x}", "rim": "Pagamento rimborsato", "rimP": "L'anticipo di questo ordine è stato rimborsato. Per qualsiasi domanda scriveteci.", "err": "Non riusciamo a verificare il pagamento", "errP": "Scriveteci su WhatsApp con il numero d'ordine: controlliamo subito noi.", "npaese": "Per questa destinazione l'IVA può essere diversa: non avete pagato nulla, vi indichiamo noi come fare.", "nerr": "Il pagamento online non si è aperto e non avete pagato nulla. L'ordine è arrivato lo stesso: vi contattiamo noi.", "introA": "Per le porte con montaggio <b>potete pagare solo l'anticipo del {p}% oppure tutto subito</b>, IVA compresa. Poi vi contattiamo per il rilievo delle misure e il costo della spedizione.", "introM": "Le porte <b>senza montaggio si pagano per intero con l'ordine</b>; per quelle con montaggio basta l'anticipo del {p}%. Poi vi contattiamo per le misure e il costo della spedizione.", "introT": "Le porte <b>senza montaggio si pagano per intero con l'ordine</b>, IVA compresa. Poi vi contattiamo per confermare le misure e il costo della spedizione.", "ora": "Da pagare adesso", "tut": "Oppure tutto subito", "come": "Quanto volete pagare adesso", "a": "Solo l'anticipo, {x}", "aM": "Il minimo, {x}", "sal": "Il saldo di {y} quando la merce è pronta, oppure online quando volete.", "t": "Tutto subito, {t}", "ts": "Le porte restano pagate per intero.", "met": "Nella pagina di pagamento scegliete il metodo: carta di credito o debito e i servizi disponibili sul vostro dispositivo{k}.", "k": ", oppure Klarna (solo privati, serve l'approvazione di Klarna)", "cartA": "Vai al pagamento<small>anticipo di {x}, oppure tutto subito</small>", "cartT": "Ordina e paga<small>{t} · porte, IVA inclusa</small>", "notaA": "Porte con montaggio: anticipo del {p}% con l'ordine e saldo a merce pronta, oppure tutto subito. IVA {i}% compresa.", "notaT": "Porte senza montaggio: si paga tutto con l'ordine, IVA {i}% compresa.", "met2": "Carta, Apple Pay, Google Pay, Revolut Pay{k}.", "k2": " o Klarna", "sp": "La spedizione la calcoliamo a parte.", "okT": "Pagamento ricevuto, grazie", "okTP": "Le porte sono pagate per intero: <b>{t}</b>. Vi abbiamo mandato la conferma via email.", "okK": "Se avete scelto Klarna, quello che dovete ancora pagare lo versate a Klarna, con le scadenze indicate da Klarna.", "mis": "vi contatta un nostro gestore per confermare le misure, i tempi e la spedizione", "ko": "Il pagamento non è stato completato", "koP": "Il vostro ordine è salvato. Potete riprovare adesso, anche con un altro metodo, oppure scriverci.", "po": "Pagate l'ordine online", "poP": "Potete pagare adesso le porte di questo ordine, IVA compresa. La spedizione si calcola a parte.", "chiuso": "Questo ordine non si può più pagare online. Per qualsiasi domanda scriveteci.", "saT": "Saldo dell'ordine", "saP": "Porte: {t}, già pagati {x}. Restano <b>{y}</b>, IVA compresa. La spedizione si calcola a parte.", "saOk": "Saldo ricevuto, grazie", "saOkP": "Le porte sono pagate per intero: <b>{t}</b>. Vi abbiamo mandato la conferma via email.", "saB": "Paga il saldo, {y}", "saKo": "Il saldo non è stato pagato", "bonus": "Per la detrazione fiscale serve di norma il bonifico parlante: in quel caso inviate la richiesta senza pagare ora."};
  var EURC = new Intl.NumberFormat(LOC, { style: 'currency', currency: 'EUR' });
  /* Klarna: solo privati; il Paese di consegna e il massimo li controlla il server (PAG_KLARNA).
     Niente promesse su rate o interessi scritte da noi: le condizioni le mostra Klarna. */
  var KLP = 'AT BE DE ES FI FR GR IE IT NL PT'.split(' ');
  var klMax = function () { var z = (S.pag || {}).klarna_paesi; return z && !z.length ? z : null; }; // massimo in € per Paese, dal server
  // solo nelle lingue dei Paesi in cui Klarna accetta euro, e all'estero solo se il server sa già gestirlo (klarna_paesi)
  var klarnaSi = function (tot) {
    var g = S.pag || {}, z = klMax(), cc = { it: 'IT', de: 'DE', fr: 'FR', es: 'ES', nl: 'NL', pt: 'PT', fi: 'FI', el: 'GR' }[LG];
    if (!g.klarna || !(cc || LG === 'en') || (LG !== 'it' && !g.klarna_paesi)) return false;
    return tot <= (!z ? g.klarna_max || 4000 : cc ? z[cc] : Math.max.apply(null, KLP.map(function (c) { return z[c] || 0; }))) * 100;
  };
  function pgt(k, c) { var g = S.pag || {}, e = function (v) { return c ? EURC.format(v / 100) : ''; }; return (PG[k] || '').replace('{p}', g.anticipo || 50).replace('{i}', g.iva || 22).replace('{x}', c ? e(c.ant) : '').replace('{t}', c ? e(c.tot) : '').replace('{y}', c ? e(c.tot - c.ant) : ''); }
  var senzaPosa = function (l) { return l.type === 'door' && !/"serv":"posa"/.test(l.key || ''); };
  function pagDi(o) { // importi in centesimi (ant = il minimo da pagare con l'ordine), oppure null se non c'è niente da pagare online
    if (!S.pag || !o) return null;
    var porte = o.righe.filter(function (l) { return l.type === 'door'; }), nuovo = S.pag.regole >= 2; // server non ancora aggiornato: valgono le regole di prima
    if (!porte.length) return null;
    var som = function (r) { return r.reduce(function (a, l) { return a + l.gross - l.amount; }, 0); }, net = som(porte), k = 100 + S.pag.iva, tot = Math.round(net * k);
    var libere = nuovo ? porte.filter(senzaPosa) : [], posa = tot - (libere.length ? Math.round(som(libere) * k) : 0);
    var ant = tot - posa + Math.round(posa * S.pag.anticipo / 100), kt = klarnaSi(tot);
    return { net: Math.round(net * 100), tot: tot, ant: ant, scelta: ant < tot && (nuovo || kt), senza: libere.length > 0, nuovo: nuovo, klarna: kt, klAnt: nuovo && klarnaSi(ant), altri: porte.length < o.righe.length };
  }
  function pagIntro(c) { return pgt(c.ant >= c.tot ? 'introT' : c.senza ? 'introM' : 'introA'); }
  function pagRiepilogo(o) {
    var c = pagDi(o); if (!c) return '';
    var r = function (t, v, x) { return '<div class="pa-pr' + (x || '') + '"><span>' + t + '</span><b>' + EURC.format(v / 100) + '</b></div>'; };
    return '<div class="pa-sum pa-pag">' + r(pgt('rp'), c.net) + r(pgt('iva'), c.tot - c.net) + r(pgt('tot'), c.tot) + r(pgt('ora'), c.ant, ' ora') + (c.scelta ? r(pgt('tut'), c.tot) : '') + '<small>' + pgt('sped') + (c.altri ? ' ' + pgt('altri') : '') + '</small></div>';
  }
  var metodi = function (k, kl) { return pgt(k).replace('{k}', kl ? PG[k === 'met' ? 'k' : 'k2'] : ''); };
  function bottoniInvio(o) {
    var c = pagDi(o); if (!c) return '<button type="submit" class="s-btn s-btn-p">' + T.invia + '</button>';
    var modi = !c.scelta ? '' : '<p class="pa-sec-t">' + pgt('come') + '</p><div class="pa-pick" data-modi>'
      + '<label><input type="radio" name="pmodo" value="anticipo" checked><span><b>' + pgt(c.senza ? 'aM' : 'a', c) + '</b><br>' + pgt('sal', c) + '</span></label>'
      + '<label><input type="radio" name="pmodo" value="tutto"><span><b>' + pgt('t', c) + '</b><br>' + pgt('ts') + '</span></label></div>';
    var kl = c.klarna || c.klAnt, PK = window.PDKlarna;
    return modi + (kl ? '<div data-kw hidden></div>' : '') + '<p class="pa-ap">' + (PK ? (kl ? PK.logo(26) : '') + PK.apple(26) : '') + '<span>' + metodi('met', kl) + '</span></p><p class="pa-cond">' + pgt('cond') + (PG.bonus ? ' ' + PG.bonus : '') + '</p><button type="submit" class="s-btn s-btn-p">' + pgt('paga', c) + '</button>'
      + '<button type="button" class="s-btn s-btn-o" data-nopaga>' + pgt('no') + '</button>';
  }
  function legaModi(f, o) {
    var c = pagDi(o), w = $('[data-kw]', f), b = $('button[type=submit]', f); if (!c) return;
    var agg = function () {
      var tutto = valori(f).pmodo === 'tutto' || c.ant >= c.tot, v = tutto ? c.tot : c.ant, k = tutto ? c.klarna : c.klAnt;
      b.textContent = pgt('paga', { ant: v, tot: c.tot });
      if (w) { w.hidden = !k; if (k && window.PDKlarna) window.PDKlarna.riquadro(w, v, false, v < c.tot); }
    };
    $$('[name=pmodo]', f).forEach(function (x) { x.onchange = agg; }); agg();
  }
  function legaNoPaga(f) { var b = $('[data-nopaga]', f); if (b) b.onclick = function () { f.dataset.nopaga = '1'; f.onsubmit({ preventDefault: function () {} }); delete f.dataset.nopaga; }; }
  /* chiamata da shop.js ogni volta che si apre il carrello */
  function carrelloPaga(f) {
    quandoPronto(function () {
      var b = $('#s-checkout', f), o = window.PDShop && window.PDShop.ordine(), c = pagDi(o); if (!b || !c) return;
      b.innerHTML = pgt(c.scelta ? 'cartA' : c.nuovo ? 'cartT' : 'cartA', c);
      if (c.klarna && window.PDKlarna && !$('.kl-cart', f)) { var k = document.createElement('div'); k.className = 'kl-cart'; b.parentNode.insertBefore(k, b); window.PDKlarna.riquadro(k, c.tot); }
      var n = $('p.s-note', f); if (n) n.textContent = [c.senza ? pgt('notaT') : '', c.ant < c.tot ? pgt('notaA') : '', metodi('met2', c.klarna || c.klAnt), pgt('sp'), c.altri ? pgt('altri') : '', pgt('sc')].filter(Boolean).join(' ');
    });
  }
  /* "Modalità di pagamento" nel configuratore e nel carrello, chiamata da shop.js. std = elenco 50/50 scritto da shop.js
     k: '' solo porte con montaggio o altri prodotti · tutto · misto · altri (porte senza montaggio + altri prodotti) */
  var PMOD = {"it": ["<b>Senza montaggio</b> si paga tutto con l'ordine", "<b>Con montaggio</b> anticipo con l'ordine, saldo a merce pronta", "<b>Misure confermate</b> insieme prima di produrre"], "en": ["<b>Without installation</b> full payment with the order", "<b>With installation</b> deposit with the order, balance when ready", "<b>Measurements confirmed</b> with you before production"], "de": ["<b>Ohne Montage</b> voller Betrag mit der Bestellung", "<b>Mit Montage</b> Anzahlung mit der Bestellung, Rest bei Fertigstellung", "<b>Maße bestätigt</b> gemeinsam vor der Produktion"], "fr": ["<b>Sans pose</b> paiement total à la commande", "<b>Avec pose</b> acompte à la commande, solde marchandise prête", "<b>Mesures confirmées</b> ensemble avant la production"], "es": ["<b>Sin montaje</b> se paga todo con el pedido", "<b>Con montaje</b> anticipo con el pedido, saldo con la mercancía lista", "<b>Medidas confirmadas</b> juntos antes de producir"], "nl": ["<b>Zonder montage</b> volledig betalen bij de bestelling", "<b>Met montage</b> aanbetaling bij de bestelling, rest als alles klaar is", "<b>Maten bevestigd</b> samen vóór de productie"], "pl": ["<b>Bez montażu</b> całość płatna przy zamówieniu", "<b>Z montażem</b> zaliczka przy zamówieniu, reszta gdy towar jest gotowy", "<b>Wymiary potwierdzone</b> wspólnie przed produkcją"], "pt": ["<b>Sem montagem</b> paga-se tudo com a encomenda", "<b>Com montagem</b> sinal com a encomenda, saldo com a mercadoria pronta", "<b>Medidas confirmadas</b> em conjunto antes da produção"], "ro": ["<b>Fără montaj</b> se plătește integral la comandă", "<b>Cu montaj</b> avans la comandă, restul când marfa este gata", "<b>Măsuri confirmate</b> împreună înainte de producție"], "sk": ["<b>Bez montáže</b> celá suma pri objednávke", "<b>S montážou</b> záloha pri objednávke, doplatok keď je tovar hotový", "<b>Rozmery potvrdené</b> spoločne pred výrobou"], "sl": ["<b>Brez montaže</b> celotno plačilo ob naročilu", "<b>Z montažo</b> predplačilo ob naročilu, ostalo ko je blago pripravljeno", "<b>Mere potrjene</b> skupaj pred izdelavo"], "sq": ["<b>Pa montim</b> paguhet e gjitha me porosinë", "<b>Me montim</b> paradhënie me porosinë, pjesa tjetër kur malli është gati", "<b>Masat e konfirmuara</b> së bashku para prodhimit"], "sr": ["<b>Bez montaže</b> sve se plaća uz porudžbinu", "<b>Sa montažom</b> avans uz porudžbinu, ostatak kada je roba spremna", "<b>Mere potvrđene</b> zajedno pre proizvodnje"], "sv": ["<b>Utan montering</b> betalas allt med beställningen", "<b>Med montering</b> handpenning med beställningen, resten när varan är klar", "<b>Måtten bekräftas</b> tillsammans före produktion"], "tr": ["<b>Montajsız</b> tutarın tamamı siparişle ödenir", "<b>Montajlı</b> siparişte ön ödeme, kalan ürün hazır olduğunda", "<b>Ölçüler onaylanır</b> üretimden önce birlikte"], "bg": ["<b>Без монтаж</b> цялата сума с поръчката", "<b>С монтаж</b> аванс с поръчката, остатък при готова стока", "<b>Потвърдени размери</b> заедно преди производството"], "cs": ["<b>Bez montáže</b> celá částka s objednávkou", "<b>S montáží</b> záloha s objednávkou, doplatek když je zboží hotové", "<b>Rozměry potvrzené</b> společně před výrobou"], "da": ["<b>Uden montering</b> betales alt med ordren", "<b>Med montering</b> udbetaling med ordren, resten når varen er klar", "<b>Mål bekræftet</b> sammen før produktion"], "el": ["<b>Χωρίς τοποθέτηση</b> πληρώνετε όλο το ποσό με την παραγγελία", "<b>Με τοποθέτηση</b> προκαταβολή με την παραγγελία, υπόλοιπο όταν είναι έτοιμο", "<b>Επιβεβαίωση μέτρων</b> μαζί πριν από την παραγωγή"], "et": ["<b>Ilma paigalduseta</b> kogu summa tellimisel", "<b>Paigaldusega</b> ettemaks tellimisel, ülejäänu kui kaup on valmis", "<b>Mõõdud kinnitatud</b> koos enne tootmist"], "fi": ["<b>Ilman asennusta</b> koko summa tilattaessa", "<b>Asennuksella</b> ennakko tilattaessa, loput kun tuote on valmis", "<b>Mitat vahvistetaan</b> yhdessä ennen tuotantoa"], "hr": ["<b>Bez montaže</b> sve se plaća uz narudžbu", "<b>S montažom</b> predujam uz narudžbu, ostatak kad je roba spremna", "<b>Mjere potvrđene</b> zajedno prije proizvodnje"], "hu": ["<b>Szerelés nélkül</b> a teljes összeg a rendeléskor", "<b>Szereléssel</b> előleg a rendeléskor, a többi, amikor az áru elkészült", "<b>Méretek egyeztetve</b> közösen a gyártás előtt"], "lt": ["<b>Be montavimo</b> visa suma su užsakymu", "<b>Su montavimu</b> avansas su užsakymu, likutis kai prekė paruošta", "<b>Matmenys patvirtinti</b> kartu prieš gamybą"], "lv": ["<b>Bez montāžas</b> visa summa ar pasūtījumu", "<b>Ar montāžu</b> avanss ar pasūtījumu, atlikums kad prece ir gatava", "<b>Izmēri apstiprināti</b> kopā pirms ražošanas"], "no": ["<b>Uten montering</b> betales alt med bestillingen", "<b>Med montering</b> forskudd med bestillingen, resten når varen er klar", "<b>Mål bekreftet</b> sammen før produksjon"], "ar": ["<b>بدون تركيب</b> يُدفع كامل المبلغ مع الطلب", "<b>مع التركيب</b> دفعة مقدمة مع الطلب والباقي عند جاهزية البضاعة", "<b>تأكيد المقاسات</b> معًا قبل الإنتاج"], "zh": ["<b>不含安装</b> 下单时付全款", "<b>含安装</b> 下单时付定金，货物备妥时付余款", "<b>尺寸确认</b> 生产前与您共同核对"]};
  function modoPaga(k, std) {
    var m = PMOD[LG] || PMOD.en, li = function (i, t, v) { return '<li><i' + (v ? ' class="m"' : '') + '>' + i + '</i><span>' + t + '</span></li>'; };
    return k === 'tutto' ? li('100%', m[0]) + li('✓', m[2], 1) : k === 'misto' ? li('100%', m[0]) + li('50%', m[1]) + li('✓', m[2], 1) : k === 'altri' ? li('100%', m[0]) + std : std;
  }
  /* ritorno da Stripe, o link di pagamento ricevuto via email */
  function ritornoPagamento() {
    var q = new URLSearchParams(location.search), come = q.get('pagamento'), d = { numero: q.get('o') || '', k: q.get('k') || '', come: come };
    if (!come || !d.numero || !d.k) return;
    ['pagamento', 'o', 'k'].forEach(function (x) { q.delete(x); });
    history.replaceState(null, '', location.pathname + (String(q) ? '?' + q : '') + location.hash);
    finestraPagamento(d);
  }
  /* finestra di un ordine già salvato: d = numero, firma e motivo (ok, no, riprova, saldo, saldo_ok) */
  function finestraPagamento(d) {
    stileExtra();
    var come = d.come, saldo = /^saldo/.test(come); if (saldo) d.parte = 'saldo';
    var box = apriFinestra('<p class="pa-sub" role="status">' + PG.att + '</p>'), giro = 0;
    var wa = '<a class="s-btn s-btn-o" target="_blank" rel="noopener" href="https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(d.numero) + '">WhatsApp</a>', chiudi = '<button type="button" class="s-btn s-btn-o" data-chiudi>' + T.cont + '</button>';
    var segui = S.utente ? '<a class="s-btn s-btn-p" href="' + ACC + '#ordini">' + T.segui + '</a>' : '', P2 = '</p><p class="pa-sub">';
    function mostra(tit, testo, bot, ok) {
      box.innerHTML = '<div class="pa-done">' + (ok ? '<div class="ic">' + IC.check + '</div>' : '') + '<h2>' + tit + '</h2><div class="num">' + T.ordN + ' ' + esc(d.numero) + '</div><p class="pa-sub">' + testo + '</p><p class="pa-msg" role="alert"></p><div class="s-btns">' + bot + '</div></div>';
      var x = $('[data-chiudi]', box); if (x) x.onclick = function () { chiudiFinestra(); };
      $$('[data-paga]', box).forEach(function (b) { b.onclick = function () {
        b.disabled = true;
        api('paga_ora', Object.assign({ modo: b.dataset.paga }, d)).then(function (x) {
          if (x.ok && x.url) { addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); }); location.href = x.url; return; }
          b.disabled = false; if (x.ok) return leggi(); $('.pa-msg', box).textContent = x.errore;
        });
      }; });
    }
    function svuota() { // solo se il carrello è ancora quello dell'ordine pagato
      var p = ls('pdPag'); if (!p || p.n !== d.numero) return;
      if (p.c === JSON.stringify(carrelloLocale()) && window.PDShop) window.PDShop.svuotaCarrello();
      try { localStorage.removeItem('pdPag'); localStorage.removeItem('pdCoContatto'); } catch (e) {}
    }
    var bot = function (m, t, sec) { return '<button type="button" class="s-btn ' + (sec ? 's-btn-o' : 's-btn-p') + '" data-paga="' + m + '">' + t + '</button>'; };
    function leggi() {
      api('pagamento', d).then(function (r) {
        if (!r.ok) return mostra(PG.err, PG.errP, wa + chiudi);
        var c = { ant: Math.round(r.importo * 100), tot: Math.round(r.totale * 100) }, st = saldo ? r.saldo_stato : r.pag_stato;
        if (saldo && r.pag_stato !== 'pagato') { saldo = false; delete d.parte; st = r.pag_stato; } // prima l'anticipo
        if (st === 'elaborazione') { if (!saldo) svuota(); return mostra(PG.el, PG.elP, wa + chiudi); }
        if (/^rimborsato/.test(st)) return mostra(PG.rim, PG.rimP, wa + chiudi);
        if (saldo) {
          if (st === 'pagato' || c.ant >= c.tot) return mostra(st === 'pagato' ? PG.saOk : PG.okT, pgt('saOkP', c) + (r.klarna_saldo ? P2 + PG.okK : ''), segui + chiudi, 1);
          if (come === 'saldo_ok' && giro++ < 2) return setTimeout(leggi, 2500);
          if (!r.saldabile) return mostra(PG.saT, PG.chiuso, wa + chiudi);
          return mostra(come === 'saldo_ok' ? PG.saKo : PG.saT, pgt('saP', c) + P2 + metodi('met', r.klarna_saldo), bot('saldo', pgt('saB', c)) + wa);
        }
        if (st === 'pagato' && c.ant >= c.tot) { svuota(); return mostra(PG.okT, pgt('okTP', c) + P2 + '<b>' + PG.ok1 + '</b> ' + (r.minimo >= r.totale ? PG.mis : PG.ok1s) + '.' + (r.klarna_ok ? P2 + PG.okK : ''), segui + chiudi, 1); }
        if (st === 'pagato') { svuota(); return mostra(PG.ok, pgt('okP', c) + P2 + '<b>' + PG.ok1 + '</b> ' + PG.ok1s + '.<br><b>' + pgt('ok2', c) + '</b> ' + PG.ok2s + '.', segui + (r.saldabile && come !== 'ok' ? bot('saldo', pgt('saB', c), 1) : '') + chiudi, 1); }
        if (come === 'ok' && giro++ < 2) return setTimeout(leggi, 2500);
        if (r.pagabile === false) return mostra(PG.po, PG.chiuso, wa + chiudi);
        var min = r.minimo == null ? Math.round(c.tot * ((S.pag || {}).anticipo || 50) / 100) : Math.round(r.minimo * 100), m = { ant: min, tot: c.tot }, due = min < c.tot;
        if (r.minimo == null && !r.klarna_ok) due = false; // server non ancora aggiornato
        mostra(come === 'paga' || !st ? PG.po : PG.ko, (come === 'paga' || !st ? pgt('poP') : PG.koP) + P2 + metodi('met', r.klarna_ok || r.klarna_min),
          due ? bot('anticipo', pgt(min > m.tot / 2 + 1 ? 'aM' : 'a', m)) + bot(r.minimo == null ? 'klarna' : 'tutto', pgt('t', m), 1) + wa : bot('anticipo', pgt('rip', m)) + wa);
      });
    }
    quandoPronto(leggi);
  }

  /* ---------------- richiesta d'ordine dal carrello ---------------- */
  function riepilogoHTML(o) {
    return '<div class="pa-sum"><ul>' + o.righe.map(function (l) { return '<li><span>' + l.qty + ' × ' + esc(l.name) + '</span><b>' + eur(l.gross) + '</b></li>'; }).join('') + '</ul>'
      + (o.disc ? '<div class="pa-row" style="color:var(--ok);font-weight:700;margin-bottom:6px"><span>' + T.sconti + '</span><span>−' + eur(o.disc) + '</span></div>' : '')
      + '<div class="t"><span>' + TC.tot + '</span><span>' + eur(o.tot) + '</span></div></div>' + pagRiepilogo(o);
  }
  function indirizzoBreve(i) { return esc([i.via, [i.cap, i.citta].filter(Boolean).join(' ') + (i.provincia ? ' (' + i.provincia + ')' : '')].filter(Boolean).join(', ')); }
  /* paese già scelto nel configuratore delle porte (30/12/2026): nel modulo d'ordine arriva scritto, non si chiede due volte */
  function paeseOrdine() {
    var o = CO || (window.PDShop && window.PDShop.ordine ? window.PDShop.ordine() : null), cc = '';
    ((o || {}).righe || []).forEach(function (l) { var m = /"naz":"([A-Z]{2})"/.exec(l.key || ''); if (m && m[1] !== 'XX') cc = m[1]; });
    if (!cc) return T.paeseV;
    try { return new Intl.DisplayNames([document.documentElement.lang || 'it'], { type: 'region' }).of(cc) || T.paeseV; } catch (e) { return T.paeseV; }
  }
  function campiIndirizzo(pref) {
    return '<div class="pa-g">' + campo(pref + 'via', T.via, { ac: 'street-address', w: 1, req: 1 }) + campo(pref + 'cap', T.cap, { ac: 'postal-code', im: 'numeric', max: 12, req: 1 })
      + campo(pref + 'citta', T.citta, { ac: 'address-level2', req: 1, max: 120 }) + campo(pref + 'provincia', T.prov, { ac: 'address-level1', max: 80, ph: T.provPh })
      + campo(pref + 'paese', T.paese, { ac: 'country-name', v: paeseOrdine(), max: 80, req: COL !== 'it' ? 1 : 0 }) + '</div>';
  }
  function checkout() {
    var o = window.PDShop && window.PDShop.ordine ? window.PDShop.ordine() : null;
    if (!o || !o.righe.length) return;
    window.pdEvento && window.pdEvento('checkout', o.righe.length + ' prodotti · ' + Math.round(o.tot || 0) + ' €');
    window.PDShop.chiudiCarrello && window.PDShop.chiudiCarrello();
    stileExtra();
    var testa = function () { return '<h2>' + T.coT + '</h2><p class="pa-sub" style="margin:0">' + (pagDi(o) ? pagIntro(pagDi(o)) : T.coI) + '</p>' + riepilogoHTML(o); };
    var box = apriFinestra('<div data-testa>' + testa() + '</div><div data-co></div>');
    var c = $('[data-co]', box);
    CO = o; if (M) M.dataset.co = '1';
    quandoPronto(function () { if (pagDi(o)) $('[data-testa]', box).innerHTML = testa(); if (S.utente) { checkoutCliente(c, o); api('bozza', datiBozza(o)); } else checkoutOspite(c, o); });
  }
  function checkoutCliente(c, o) {
    var u = S.utente, ind = S.indirizzi;
    c.innerHTML = '<form class="pa-f" novalidate><div class="pa-who"><span>' + T.come + ' <b>' + esc(u.nome + ' ' + u.cognome) + '</b><br><small>' + esc(u.email) + ' · ' + esc(u.telefono || '') + '</small></span><a class="pa-link" href="' + ACC + '#dati">' + T.mod + '</a></div>'
      + '<p class="pa-sec-t">' + T.consegna + '</p><div class="pa-pick">'
      + ind.map(function (i, k) { return '<label><input type="radio" name="dove" value="' + i.id + '"' + (i.predefinito || k === 0 ? ' checked' : '') + '><span><b>' + esc(i.nome) + '</b>' + (i.etichetta ? ' · ' + esc(i.etichetta) : '') + '<br>' + indirizzoBreve(i) + '</span></label>'; }).join('')
      + '<label><input type="radio" name="dove" value="nuovo"' + (ind.length ? '' : ' checked') + '><span><b>' + T.nuovo + '</b></span></label>'
      + '<label><input type="radio" name="dove" value="ritiro"><span><b>' + T.ritiro + '</b><br>Fontanelle (TV)</span></label></div>'
      + '<div data-nuovo' + (ind.length ? ' hidden' : '') + '>' + campiIndirizzo('i_') + '<label class="pa-chk" style="margin-top:12px"><input type="checkbox" name="salva_indirizzo" checked> ' + T.salva + '</label></div>'
      + campo('note', T.note, { type: 'textarea', max: 2000, ph: T.noteP })
      + '<p class="pa-msg" role="alert"></p>' + bottoniInvio(o) + '</form>';
    var f = $('form', c); legaModulo(f); legaNoPaga(f); legaModi(f, o);
    var nuovo = $('[data-nuovo]', f);
    $$('[name=dove]', f).forEach(function (r) { r.onchange = function () { nuovo.hidden = valori(f).dove !== 'nuovo'; }; });
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return;
      var v = valori(f), d = { righe: o.righe, totali: { sub: o.sub, disc: o.disc, tot: o.tot }, codice: o.codice, note: v.note, pagina: location.pathname };
      if (v.dove === 'nuovo') { d.indirizzo = { nome: u.nome + ' ' + u.cognome, via: v.i_via, cap: v.i_cap, citta: v.i_citta, provincia: v.i_provincia, paese: v.i_paese, telefono: u.telefono }; d.salva_indirizzo = v.salva_indirizzo; }
      else if (v.dove === 'ritiro') { d.ritiro = true; d.note = '[Ritiro in sede / da concordare] ' + (v.note || ''); }
      else d.indirizzo_id = +v.dove;
      invioOrdine(f, c, d);
    };
  }
  function checkoutOspite(c, o) {
    var prima = ls('pdCoContatto') || {};
    c.innerHTML = '<div class="pa-who"><span>' + T.hai + '</span><button type="button" class="pa-link" data-login>' + T.acc + '</button></div><div data-login-box hidden style="margin-top:14px"></div>'
      + '<form class="pa-f pa-step1" novalidate><h3>' + esc(TC.t1) + '</h3><p class="pa-sub">' + esc(TC.s1) + '</p>'
      + campo('nome', esc(TC.nome), { v: prima.nome, ac: 'name', req: 1, max: 160 })
      + '<div class="pa-g">' + campo('email', T.em, { type: 'email', v: prima.email, ac: 'email', req: 1 }) + campo('telefono', esc(TC.tel), { type: 'tel', v: prima.telefono, ac: 'tel', im: 'tel', req: 1, max: 40 }) + '</div>'
      + '<label class="pa-chk"><input type="checkbox" name="privacy" required> ' + TC.priv + '</label>'
      + '<input name="sito_web" class="pa-trap" tabindex="-1" autocomplete="off" aria-hidden="true">'
      + '<p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">' + esc(TC.avanti) + '</button></form>';
    stileExtra();
    var f1 = $('form', c); legaModulo(f1);
    var lb = $('[data-login-box]', c);
    $('[data-login]', c).onclick = function () { lb.hidden = !lb.hidden; f1.hidden = !lb.hidden; if (!lb.hidden) moduloAccesso(lb, function () { checkoutCliente(c, o); api('bozza', datiBozza(o)); }); };
    f1.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f1)) return;
      var v = valori(f1);
      if (v.telefono.replace(/\D/g, '').length < 6) return erroreModulo(f1, { errore: T.eTel, campo: 'telefono' });
      var parti = v.nome.split(/\s+/), nome = parti.shift() || '', cognome = parti.join(' ');
      ls('pdCoContatto', { nome: v.nome, email: v.email, telefono: v.telefono });
      attendi(f1, true);
      api('bozza', datiBozza(o, { nome: nome, cognome: cognome, email: v.email, telefono: v.telefono, privacy: true, sito_web: v.sito_web })).then(function (r) {
        attendi(f1, false);
        if (r && !r.ok && !r.offline && r.campo) return erroreModulo(f1, r); // dato sbagliato: lo facciamo correggere
        window.pdEvento && window.pdEvento('checkout', 'contatti lasciati · ' + Math.round(o.tot || 0) + ' €');
        checkoutOspiteDati(c, o, { nome: nome, cognome: cognome, email: v.email, telefono: v.telefono });
      });
    };
  }
  function checkoutOspiteDati(c, o, u) {
    c.innerHTML = '<div class="pa-who"><span>' + T.hai + '</span><button type="button" class="pa-link" data-login>' + T.acc + '</button></div><div data-login-box hidden style="margin-top:14px"></div>'
      + '<form class="pa-f" novalidate style="margin-top:16px">' + anagraficaHTML(u, true)
      + '<p class="pa-sec-t">' + T.consegna + '</p>' + campiIndirizzo('i_')
      + campo('note', T.note, { type: 'textarea', max: 2000, ph: T.noteP })
      + '<label class="pa-chk"><input type="checkbox" name="crea_account"> ' + T.crea + '</label>'
      + '<div data-pw-box hidden>' + campo('password', T.pw, { type: 'password', ac: 'new-password', req: false }) + '</div>'
      + '<label class="pa-chk"><input type="checkbox" name="newsletter"> ' + T.nl + '</label>'
      + '<label class="pa-chk"><input type="checkbox" name="privacy" required checked> ' + T.priv2 + '</label>'
      + '<input name="sito_web" class="pa-trap" tabindex="-1" autocomplete="off" aria-hidden="true">'
      + '<p class="pa-msg" role="alert"></p>' + bottoniInvio(o) + '</form>';
    var f = $('form', c); legaModulo(f); legaNoPaga(f); legaModi(f, o);
    var lb = $('[data-login-box]', c);
    $('[data-login]', c).onclick = function () { lb.hidden = !lb.hidden; f.hidden = !lb.hidden; if (!lb.hidden) moduloAccesso(lb, function () { checkoutCliente(c, o); }); };
    var pw = $('[data-pw-box]', f), ca = $('[name=crea_account]', f);
    ca.onchange = function () { pw.hidden = !ca.checked; $('[name=password]', f).required = ca.checked; };
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return;
      var v = valori(f);
      var d = Object.assign({}, v, { righe: o.righe, totali: { sub: o.sub, disc: o.disc, tot: o.tot }, codice: o.codice, pagina: location.pathname, preferiti: preferitiLocali(),
        indirizzo: { nome: v.nome + ' ' + v.cognome, azienda: v.azienda, via: v.i_via, cap: v.i_cap, citta: v.i_citta, provincia: v.i_provincia, paese: v.i_paese, telefono: v.telefono } });
      invioOrdine(f, c, d);
    };
  }
  function invioOrdine(f, c, d) {
    var pg = f.dataset.nopaga ? null : pagDi(CO); // CO = ordine aperto nella finestra
    var tutto = pg && (valori(f).pmodo === 'tutto' || pg.ant >= pg.tot);
    if (pg) { d.paga = true; d.modo = tutto ? (pg.nuovo ? 'tutto' : 'klarna') : 'anticipo'; d.atteso = tutto ? pg.tot : pg.ant; }
    attendi(f, true, T.invio);
    api('ordine', d).then(function (r) {
      if (r.ok && r.pag_url) { // ordine salvato: si va a pagare. Il carrello si svuota al ritorno, a pagamento riuscito
        if (r.utente) applica(r, false);
        var mp = c.closest('.pa-m'); if (mp) mp.dataset.fatto = '1';
        ls('pdPag', { n: r.numero, c: JSON.stringify(carrelloLocale()) });
        window.pdEvento && window.pdEvento('ordine', r.numero + ' · ' + Math.round((d.totali && d.totali.tot) || 0) + ' €');
        $('button[type=submit]', f).textContent = PG.vado;
        addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); }); // tasto "indietro" da Stripe
        location.href = r.pag_url; return;
      }
      attendi(f, false);
      if (r.ok && !r.numero) r = { ok: false, errore: T.noreg };
      if (!r.ok && ['email', 'nome', 'cognome', 'telefono', 'privacy'].indexOf(r.campo) >= 0 && !$('[name="' + r.campo + '"]', f) && CO) { // accesso scaduto: il server non riconosce più il cliente
        S.utente = null; tokenSalva(''); aggiornaHeader();
        checkoutOspite(c, CO);
        var m0 = $('.pa-msg', c); if (m0) m0.textContent = T.scad;
        return;
      }
      if (!r.ok) return erroreModulo(f, r);
      if (r.utente) applica(r, false);
      var mm = c.closest('.pa-m'); if (mm) mm.dataset.fatto = '1';
      try { localStorage.removeItem('pdCoContatto'); } catch (e) {}
      window.pdEvento && window.pdEvento('ordine', r.numero + ' · ' + Math.round((d.totali && d.totali.tot) || 0) + ' €');
      window.PDShop && window.PDShop.svuotaCarrello && window.PDShop.svuotaCarrello();
      try { localStorage.removeItem('pdAccDirty'); } catch (e) {}
      var box = c.closest('.pa-m-c') || c;
      var nm = (d.nome || '').split(' ')[0];
      box.innerHTML = '<div class="pa-done"><div class="ic">' + IC.check + '</div><h2>' + T.ok1 + (nm ? ', ' + esc(nm) : '') + '!</h2><div class="num">' + T.ordN + ' ' + esc(r.numero) + '</div>'
        + '<p class="pa-sub">' + T.okP + (r.account_creato ? '<br>' + T.pronto : '') + (r.account_esistente ? '<br>' + T.esiste : '') + (r.pag_no ? '<br><b>' + (r.pag_no === 'paese' ? PG.npaese : PG.nerr) + '</b>' : '') + '</p>'
        + '<ol class="pa-steps"><li><b>' + T.st1 + '</b><span>' + T.st1s + '</span></li>' + (d.righe.some(senzaPosa) ? '' : T.steps) + '</ol>'
        + '<p class="pa-g">' + T.dom + ' <a href="https://wa.me/393884706887" target="_blank" rel="noopener">WhatsApp</a> ' + T.o + ' <a href="tel:+393884706887">+39 388 470 6887</a>.</p>'
        + '<p class="pa-g">' + T.gar + '</p>'
        + '<div class="s-btns">' + (S.utente ? '<a class="s-btn s-btn-p" href="' + ACC + '#ordini">' + T.segui + '</a>' : '') + '<button type="button" class="s-btn s-btn-o" data-chiudi>' + T.cont + '</button></div></div>';
      $('[data-chiudi]', box).onclick = function () { chiudiFinestra(); };
    });
  }

  /* ---------------- pagina "Il mio account" ---------------- */
  var PROD = null;
  function prodotti() { return PROD ? Promise.resolve(PROD) : fetch('/shop/data/products.json').then(function (r) { return r.json(); }).then(function (j) { if (window.PDI && window.PDI.prod) j = window.PDI.prod(j) || j; PROD = j.products || []; return PROD; }).catch(function () { return []; }); }
  var VOCI = [['panoramica', 'Panoramica', IC.home], ['ordini', 'I miei ordini', IC.box], ['indirizzi', 'Indirizzi', IC.pin], ['preferiti', 'Preferiti', IC.heart], ['dati', 'Dati personali', IC.id], ['sicurezza', 'Password e privacy', IC.lock]];
  var APP = null;
  function paginaAccount() {
    APP = $('#pa-app'); if (!APP) return;
    var q = new URLSearchParams(location.search), dove = '';
    try { dove = localStorage.getItem('pdAccDove') || ''; } catch (e) {}
    if ((q.get('verifica') || q.get('reset')) && SHOP === '/shop/' && /^\/[a-z]{2}\/[a-z-]+\/$/.test(dove)) return location.replace(dove + 'account/' + location.search);
    if (q.get('verifica')) { APP.innerHTML = '<div class="pa-auth"><p class="pa-sub">' + A('Conferma in corso…') + '</p></div>'; return api('verifica', { token: q.get('verifica') }).then(function (r) {
      history.replaceState(null, '', ACC + '#panoramica');
      if (r.ok && S.utente) S.utente.verificato = true;
      vista(r.ok ? A('Email confermata. Grazie!') : r.errore, !r.ok); }); }
    if (q.get('reset')) return reimposta(q.get('reset'));
    quandoPronto(function () { vista(); });
    addEventListener('hashchange', function () { vista(); });
  }
  function vista(avviso, errato) {
    var h = (location.hash || '').slice(1);
    if (!S.utente) {
      if (S.offline) { APP.innerHTML = '<div class="pa-auth"><span class="pa-k">' + TA[2] + '</span><h1 class="pa-h1">' + A('Area clienti momentaneamente non raggiungibile') + '</h1><p class="pa-sub">' + A('Riprovate tra qualche minuto. Intanto potete ordinare dal carrello via WhatsApp o email.') + '</p><a class="s-btn s-btn-p" href="' + SHOP + '">' + A('Torna allo shop') + '</a></div>'; return; }
      return h === 'registrati' ? registrati() : h === 'recupera' ? (function () { accesso(); moduloRecupero($('.pa-card', APP), function () { location.hash = 'accedi'; accesso(); }); })() : accesso(avviso, errato);
    }
    if (!VOCI.some(function (v) { return v[0] === h; })) h = 'panoramica';
    APP.innerHTML = '<div class="pa-dash"><nav class="pa-side" aria-label="' + TA[2] + '"><div class="pa-me"><b>' + esc(S.utente.nome + ' ' + S.utente.cognome) + '</b><small>' + esc(S.utente.email) + '</small></div>'
      + VOCI.map(function (v) { return '<a class="pa-nav" href="#' + v[0] + '"' + (v[0] === h ? ' aria-current="page"' : '') + '>' + v[2] + A(v[1]) + (v[0] === 'ordini' && S.n_ordini ? '<i>' + S.n_ordini + '</i>' : v[0] === 'preferiti' && preferitiLocali().length ? '<i>' + preferitiLocali().length + '</i>' : '') + '</a>'; }).join('')
      + '<button type="button" class="pa-nav" data-esci>' + IC.out + A('Esci') + '</button></nav><section class="pa-main" id="pa-main"></section></div>';
    $('[data-esci]', APP).onclick = esci;
    var main = $('#pa-main', APP);
    var banner = (avviso ? '<div class="pa-banner" style="' + (errato ? '' : 'background:#e9f6ee;border-color:#bfe2cb;color:#1e6b38') + '">' + esc(avviso) + '</div>' : '')
      + (!S.utente.verificato ? '<div class="pa-banner"><span>' + A('Confermate la vostra email: vi abbiamo mandato un link a') + ' <b>' + esc(S.utente.email) + '</b>.</span><button type="button" class="pa-link" data-reinvia>' + A('Inviala di nuovo') + '</button></div>' : '');
    ({ panoramica: vPanoramica, ordini: vOrdini, indirizzi: vIndirizzi, preferiti: vPreferiti, dati: vDati, sicurezza: vSicurezza })[h](main, banner);
    var ri = $('[data-reinvia]', main);
    if (ri) ri.onclick = function () { ri.disabled = true; api('reinvia_verifica').then(function (r) { ri.outerHTML = '<span>' + (r.ok ? A('Inviata ✓') : esc(r.errore)) + '</span>'; }); };
    if (window.scrollY > 300) scrollTo({ top: 0 });
  }
  function accesso(avviso, errato) {
    APP.innerHTML = '<div class="pa-auth"><span class="pa-k">' + TA[2] + '</span><h1 class="pa-h1">' + A('Bentornati') + '</h1><p class="pa-sub">' + A('Accedete per ritrovare ordini, carrello, preferiti e indirizzi su ogni dispositivo.') + '</p>'
      + (avviso ? '<div class="pa-banner"' + (errato ? '' : ' style="background:#e9f6ee;border-color:#bfe2cb;color:#1e6b38"') + '>' + esc(avviso) + '</div>' : '')
      + '<div class="pa-card"></div><p class="pa-alt">' + A('Non avete un account?') + ' <a class="pa-link" href="#registrati">' + A('Registratevi') + '</a></p></div>';
    moduloAccesso($('.pa-card', APP), function () { location.hash = 'panoramica'; vista(); });
  }
  function registrati() {
    APP.innerHTML = '<div class="pa-auth wide"><span class="pa-k">' + A('Nuovo account') + '</span><h1 class="pa-h1">' + A('Create il vostro account') + '</h1><p class="pa-sub">' + A('Gratis, in un minuto.') + '</p>'
      + '<ul class="pa-perks"><li><b>' + A('Ordini in un clic') + '</b>' + A('Dati e indirizzi già pronti') + '</li><li><b>' + A('Su ogni dispositivo') + '</b>' + A('Carrello e preferiti sempre con voi') + '</li><li><b>' + A('Stato dell\'ordine') + '</b>' + A('Seguite la produzione fino alla consegna') + '</li></ul>'
      + '<div class="pa-card"><form class="pa-f" novalidate>' + anagraficaHTML(null, true) + campo('password', T.pw, { type: 'password', ac: 'new-password' })
      + '<label class="pa-chk"><input type="checkbox" name="newsletter"> ' + A('Voglio la newsletter e il codice di benvenuto da 10% sullo shop') + '</label>'
      + '<label class="pa-chk"><input type="checkbox" name="privacy" required> ' + A('Ho letto l\'<a href="/privacy/" target="_blank">informativa privacy</a> e acconsento al trattamento dei miei dati per gestire l\'account.') + '</label>'
      + '<input name="sito_web" class="pa-trap" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">' + A('Crea il mio account') + '</button></form></div>'
      + '<p class="pa-alt">' + T.hai + ' <a class="pa-link" href="#accedi">' + T.acc + '</a></p></div>';
    var f = $('form', APP); legaModulo(f);
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return;
      var v = valori(f); attendi(f, true);
      api('registra', Object.assign(v, { carrello: carrelloLocale(), preferiti: preferitiLocali() })).then(function (r) {
        attendi(f, false); if (!r.ok) return erroreModulo(f, r);
        applica(r, true);
        window.pdEvento && window.pdEvento('registrazione', 'nuovo account' + (v.zona ? ' · ' + v.zona : ''));
        if (v.newsletter) { var N = window.PDShop && window.PDShop.offerta ? window.PDShop.offerta() : null; if (N && N.code) ls('pdCode', N.code); }
        location.hash = 'panoramica'; vista(A('Account creato. Benvenuti!'));
      });
    };
  }
  function reimposta(token) {
    APP.innerHTML = '<div class="pa-auth"><span class="pa-k">' + A('Nuova password') + '</span><h1 class="pa-h1">' + A('Scegliete una nuova password') + '</h1><div class="pa-card"><form class="pa-f" novalidate>'
      + campo('password', T.pw, { type: 'password', ac: 'new-password' }) + '<p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">' + A('Salva e accedi') + '</button></form></div></div>';
    var f = $('form', APP); legaModulo(f);
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return; attendi(f, true);
      api('reimposta', { token: token, password: valori(f).password }).then(function (r) {
        attendi(f, false); if (!r.ok) return erroreModulo(f, r);
        applica(r, true); history.replaceState(null, '', ACC + '#panoramica'); S.pronto = true; vista(A('Password aggiornata.'));
      });
    };
  }
  function esci() { api('esci').then(function () { S.utente = null; ls('pdShopCart2', []); ls('pdShopFav', []); shopReload(); aggiornaHeader(); location.hash = 'accedi'; vista(); }); }

  function vPanoramica(m, banner) {
    var nc = carrelloLocale().reduce(function (a, l) { return a + (l.qty || 1); }, 0);
    m.innerHTML = banner + '<h2>' + A('Ciao') + ' ' + esc(S.utente.nome) + '</h2><p class="pa-sub">' + A('Cliente dal') + ' ' + dataIt(S.utente.creato) + '.</p>'
      + '<div class="pa-tiles"><a class="pa-tile" href="#ordini"><b>' + S.n_ordini + '</b><span>' + (S.n_ordini === 1 ? T.ordN : A('Ordini')) + '</span></a>'
      + '<button type="button" class="pa-tile" data-cart><b>' + nc + '</b><span>' + A('Nel carrello') + '</span></button><a class="pa-tile" href="#preferiti"><b>' + preferitiLocali().length + '</b><span>' + A('Preferiti') + '</span></a></div><div data-ultimo></div>';
    $('[data-cart]', m).onclick = function () { if (window.PDShop && window.PDShop.apriCarrello) window.PDShop.apriCarrello(); else location.href = SHOP; };
    if (S.n_ordini) api('ordini').then(function (r) { if (r.ok && r.ordini.length) { var u = $('[data-ultimo]', m); if (u) { u.innerHTML = '<h3 class="pa-sec-t" style="margin:0 0 12px">' + A('Ultimo ordine') + '</h3>'; u.appendChild(schedaOrdine(r.ordini[0], r.stati, false)); } } });
    else $('[data-ultimo]', m).innerHTML = '<div class="pa-empty">' + A('Non avete ancora inviato richieste d\'ordine.') + '<br><a class="s-btn s-btn-p" href="' + SHOP + '">' + A('Scopri lo shop') + '</a></div>';
  }
  function pagScheda(o) { // pagamento delle porte nella scheda dell'ordine, con il pulsante per pagare
    if (!o.pag_stato && !o.pagabile) return '';
    var tutto = +o.pag_importo >= +o.pag_totale, saldato = o.saldo_stato === 'pagato', p = function (t) { return '<p style="font-size:14px;margin:14px 0 0">' + t + '</p>'; };
    var bt = function (k, t) { return '<div class="s-btns" style="margin-top:10px"><button type="button" class="s-btn s-btn-p" data-pg="' + k + '" style="height:42px">' + t + '</button></div>'; };
    var nome = o.pag_stato === 'pagato' ? A(tutto || saldato ? 'Porte pagate per intero' : 'Anticipo pagato') : A({ elaborazione: 'Pagamento in elaborazione', rimborsato: 'Pagamento rimborsato', rimborsato_parte: 'Pagamento rimborsato in parte' }[o.pag_stato] || 'Porte non ancora pagate');
    var testo = o.pag_stato === 'pagato' && !tutto ? (saldato ? EURC.format(o.pag_totale) + ' ' + A('(anticipo e saldo, IVA inclusa).') : EURC.format(o.pag_importo) + ' / ' + EURC.format(o.pag_totale) + ' ' + A('(IVA inclusa).') + ' ' + A('Saldo') + ': ' + EURC.format(o.saldo != null ? o.saldo : o.pag_totale - o.pag_importo) + ' ' + A(o.saldo_stato === 'elaborazione' ? '(in elaborazione).' : +o.pag_fuori ? '(già versato).' : '(a merce pronta).')) : EURC.format(o.pag_totale) + ' ' + A('(IVA inclusa).');
    return p('<b>' + nome + ':</b> ' + testo + ' ' + PG.sped) + (o.pagabile ? bt('paga', +o.minimo < +o.pag_totale ? A('Paga anticipo o tutto') : PG.rip.replace('{x}', EURC.format(o.pag_totale))) : o.saldabile ? bt('saldo', PG.saB.replace('{y}', EURC.format(o.saldo))) : '');
  }
  function schedaOrdine(o, stati, aperto) {
    var d = document.createElement('details'); d.className = 'pa-ord'; d.open = !!aperto;
    var seq = ['ricevuto', 'confermato', 'produzione', 'spedito', 'consegnato'], pos = seq.indexOf(o.stato);
    var ind = o.indirizzo;
    d.innerHTML = '<summary><div><b>' + esc(o.numero) + '</b><small>' + dataIt(o.creato, true) + ' · ' + (function (n) { return n + ' ' + A(n === 1 ? 'pezzo' : 'pezzi'); })(o.righe.reduce(function (a, l) { return a + l.qty; }, 0)) + '</small></div>'
      + '<span class="pa-st ' + esc(o.stato) + '">' + esc(A(o.stato_nome || stati[o.stato] || o.stato)) + '</span><span class="pa-tot">' + eur(o.totale) + '</span></summary>'
      + '<div class="pa-ord-b">' + (o.stato !== 'annullato' ? '<div class="pa-steps">' + seq.map(function (s, i) { return '<span class="' + (i <= pos ? 'on' : '') + '">' + esc(A(stati[s])) + '</span>'; }).join('') + '</div>' : '')
      + o.righe.map(function (l) { return '<div class="pa-line"><img src="' + esc(l.img || l.remote || '/pandoora_logo.webp') + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'"><div><b>' + l.qty + ' × ' + esc(l.name) + '</b><small>' + esc(l.sum) + (l.perc ? ' · −' + l.perc + '% ' + esc(l.why) : '') + (l.iva === 'escl' ? ' · ' + A('IVA esclusa') : '') + '</small></div><b class="p">' + eur(l.gross - l.amount) + '</b></div>'; }).join('')
      + '<div class="pa-sums"><span>' + A('Subtotale') + ' ' + eur(o.subtotale) + '</span>' + (+o.sconto ? '<span style="color:var(--ok)">' + T.sconti + ' −' + eur(o.sconto) + (o.codice ? ' (' + esc(o.codice) + ')' : '') + '</span>' : '') + '<b>' + TC.tot + ' ' + eur(o.totale) + '</b></div>'
      + pagScheda(o)
      + (ind ? '<p style="font-size:14px;margin:14px 0 0"><b>' + T.consegna + ':</b> ' + esc(ind.nome || '') + ', ' + indirizzoBreve(ind) + '</p>' : '')
      + (o.note ? '<p style="font-size:14px;margin:6px 0 0;color:var(--ink2)"><b>' + A('Note') + ':</b> ' + esc(o.note) + '</p>' : '')
      + (o.storia && o.storia.length ? '<ul class="pa-hist">' + o.storia.map(function (s) { return '<li><time>' + dataIt(s.ts, true) + '</time><b>' + esc(A(stati[s.stato] || s.stato)) + '</b>' + (s.nota ? ' — ' + esc(s.nota) : '') + '</li>'; }).join('') + '</ul>' : '')
      + '<div class="s-btns" style="margin-top:14px"><button type="button" class="s-btn s-btn-o" data-riordina style="height:42px">' + A('Ordina di nuovo') + '</button></div></div>';
    $$('[data-pg]', d).forEach(function (b) { b.onclick = function () { finestraPagamento({ numero: o.numero, k: o.k, come: b.dataset.pg }); }; });
    $('[data-riordina]', d).onclick = function () {
      var car = carrelloLocale();
      o.righe.forEach(function (l) { var ex = car.find(function (x) { return x.key === l.key; }); if (ex) ex.qty = Math.min(99, ex.qty + l.qty); else car.push({ key: l.key, id: l.id, type: l.type, name: l.name, img: l.img, remote: l.remote, sum: l.sum, unit: l.unit, iva: l.iva, qty: l.qty, bundle: '', bdisc: 0, bname: '' }); });
      ls('pdShopCart2', car); cambiato('pdShopCart2'); shopReload();
      this.textContent = A('Aggiunto al carrello ✓');
      if (window.PDShop && window.PDShop.apriCarrello) window.PDShop.apriCarrello();
    };
    return d;
  }
  function vOrdini(m, banner) {
    m.innerHTML = banner + '<h2>' + A('I miei ordini') + '</h2><p class="pa-sub">' + A('Le richieste inviate dal carrello e il loro stato, aggiornato da noi passo per passo.') + '</p><div data-l><p class="pa-sub">' + A('Caricamento…') + '</p></div>';
    api('ordini').then(function (r) {
      var l = $('[data-l]', m); if (!l) return;
      if (!r.ok) { l.innerHTML = '<div class="pa-empty">' + esc(r.errore) + '</div>'; return; }
      if (!r.ordini.length) { l.innerHTML = '<div class="pa-empty">' + A('Nessun ordine per ora.') + '<br><a class="s-btn s-btn-p" href="' + SHOP + '">' + A('Vai allo shop') + '</a></div>'; return; }
      l.innerHTML = ''; r.ordini.forEach(function (o, i) { l.appendChild(schedaOrdine(o, r.stati, i === 0)); });
    });
  }
  function vIndirizzi(m, banner) {
    m.innerHTML = banner + '<h2>' + A('Indirizzi') + '</h2><p class="pa-sub">' + A('Gli indirizzi di consegna che potete scegliere quando inviate un ordine.') + '</p><div class="pa-addrs">'
      + S.indirizzi.map(function (i) {
        return '<div class="pa-addr' + (i.predefinito ? ' def' : '') + '"><span class="t">' + esc(i.etichetta || A('Indirizzo')) + (i.predefinito ? ' · ' + A('predefinito') : '') + '</span><b>' + esc(i.nome) + '</b>' + (i.azienda ? '<br>' + esc(i.azienda) : '')
          + '<br>' + esc(i.via) + '<br>' + esc(i.cap + ' ' + i.citta) + (i.provincia ? ' (' + esc(i.provincia) + ')' : '') + '<br>' + esc(i.paese) + (i.telefono ? '<br>Tel. ' + esc(i.telefono) : '')
          + '<div class="a"><button type="button" class="pa-link" data-mod="' + i.id + '">' + T.mod + '</button>' + (i.predefinito ? '' : '<button type="button" class="pa-link" data-def="' + i.id + '">' + A('Rendi predefinito') + '</button>') + '<button type="button" class="pa-link" data-del="' + i.id + '">' + A('Elimina') + '</button></div></div>';
      }).join('') + '<button type="button" class="pa-add" data-mod="0">' + IC.plus + A('Aggiungi indirizzo') + '</button></div>';
    $$('[data-mod]', m).forEach(function (b) { b.onclick = function () { modificaIndirizzo(S.indirizzi.find(function (x) { return x.id === +b.dataset.mod; }) || null); }; });
    $$('[data-def]', m).forEach(function (b) { b.onclick = function () { var i = S.indirizzi.find(function (x) { return x.id === +b.dataset.def; }); api('indirizzo', Object.assign({}, i, { predefinito: true })).then(function (r) { if (r.ok) { S.indirizzi = r.indirizzi; vista(); } }); }; });
    $$('[data-del]', m).forEach(function (b) { b.onclick = function () { if (!confirm(A('Eliminare questo indirizzo?'))) return; api('indirizzo_elimina', { id: +b.dataset.del }).then(function (r) { if (r.ok) { S.indirizzi = r.indirizzi; vista(); } }); }; });
  }
  function modificaIndirizzo(i) {
    i = i || { paese: T.paeseV, nome: S.utente.nome + ' ' + S.utente.cognome, telefono: S.utente.telefono };
    var box = apriFinestra('<h2>' + (i.id ? A('Modifica indirizzo') : T.nuovo) + '</h2><form class="pa-f" novalidate style="margin-top:16px"><div class="pa-g">'
      + campo('etichetta', A('Nome dell\'indirizzo'), { v: i.etichetta, ph: A('es. Casa, Ufficio, Cantiere'), max: 60 }) + campo('nome', A('Destinatario'), { v: i.nome, req: 1, max: 120 })
      + campo('azienda', A('Azienda (facoltativo)'), { v: i.azienda, w: 1, max: 160 }) + campo('via', T.via, { v: i.via, w: 1, req: 1, ac: 'street-address' })
      + campo('cap', T.cap, { v: i.cap, req: 1, max: 12, im: 'numeric' }) + campo('citta', T.citta, { v: i.citta, req: 1, max: 120 })
      + campo('provincia', T.prov, { v: i.provincia, max: 80, ph: T.provPh }) + campo('paese', T.paese, { v: i.paese, max: 80 })
      + campo('telefono', A('Telefono per la consegna'), { v: i.telefono, type: 'tel', w: 1, max: 40 }) + campo('note', A('Note per il corriere'), { v: i.note, type: 'textarea', w: 1, max: 600, ph: A('Piano, citofono, orari…') }) + '</div>'
      + '<label class="pa-chk"><input type="checkbox" name="predefinito"' + (i.predefinito || !S.indirizzi.length ? ' checked' : '') + '> ' + A('Indirizzo predefinito') + '</label>'
      + '<p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">' + A('Salva indirizzo') + '</button></form>');
    var f = $('form', box); legaModulo(f);
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return; attendi(f, true);
      api('indirizzo', Object.assign(valori(f), { id: i.id || 0 })).then(function (r) { attendi(f, false); if (!r.ok) return erroreModulo(f, r); S.indirizzi = r.indirizzi; chiudiFinestra(); vista(); });
    };
  }
  function vPreferiti(m, banner) {
    m.innerHTML = banner + '<h2>' + A('Preferiti') + '</h2><p class="pa-sub">' + A('I prodotti che avete salvato con il cuore, su qualsiasi dispositivo.') + '</p><div data-l></div>';
    prodotti().then(function (P) {
      var l = $('[data-l]', m); if (!l) return;
      var ids = preferitiLocali(), list = ids.map(function (id) { return P.find(function (p) { return p.id === id; }); }).filter(Boolean);
      if (!list.length) { l.innerHTML = '<div class="pa-empty">' + A('Non avete ancora salvato prodotti. Toccate il cuore su una scheda per ritrovarla qui.') + '<br><a class="s-btn s-btn-p" href="' + SHOP + '">' + A('Scopri lo shop') + '</a></div>'; return; }
      l.innerHTML = '<div class="pa-favs">' + list.map(function (p) {
        return '<a class="pa-fav" href="' + esc(window.PDI && window.PDI.u && window.PDI.u[p.cat + '/' + p.id] || '/shop/' + p.cat + '/' + p.id + '/') + '">' + (p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : '<img src="/pandoora_logo.webp" alt="">') + '<b>' + esc(p.name) + '</b><small>' + esc(p.desc || '') + '</small><button type="button" data-tog="' + esc(p.id) + '" aria-label="' + A('Togli dai preferiti') + '">' + IC.heart + '</button></a>';
      }).join('') + '</div>';
      $$('[data-tog]', l).forEach(function (b) { b.onclick = function (e) { e.preventDefault(); ls('pdShopFav', preferitiLocali().filter(function (x) { return x !== b.dataset.tog; })); cambiato('pdShopFav'); shopReload(); vista(); }; });
    });
  }
  function vDati(m, banner) {
    var u = S.utente;
    m.innerHTML = banner + '<h2>' + A('Dati personali') + '</h2><p class="pa-sub">' + A('Li usiamo per i vostri ordini e, se siete un\'azienda, per la fattura.') + '</p><div class="pa-card"><form class="pa-f" novalidate>' + anagraficaHTML(u, false)
      + '<label class="pa-chk"><input type="checkbox" name="newsletter"' + (u.newsletter ? ' checked' : '') + '> ' + T.nl + '</label><p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">' + A('Salva le modifiche') + '</button></form></div>'
      + '<div class="pa-sec"><h3>' + A('Email di accesso') + '</h3><p class="pa-sub" style="margin:0 0 12px">' + A('Attuale:') + ' <b>' + esc(u.email) + '</b></p><form class="pa-f" novalidate data-email><div class="pa-g">' + campo('email', A('Nuova email'), { type: 'email', req: 1 }) + campo('password', A('Password attuale'), { type: 'password' }) + '</div><p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-o" style="width:auto">' + A('Cambia email') + '</button></form></div>';
    var f = $('form', m); legaModulo(f);
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return; attendi(f, true);
      api('profilo', valori(f)).then(function (r) { attendi(f, false); if (!r.ok) return erroreModulo(f, r); applica(r, false); var x = $('.pa-msg', f); x.className = 'pa-msg ok'; x.textContent = A('Salvato ✓'); });
    };
    var fe = $('[data-email]', m); legaModulo(fe);
    fe.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(fe)) return; attendi(fe, true);
      api('email', valori(fe)).then(function (r) { attendi(fe, false); if (!r.ok) return erroreModulo(fe, r); applica(r, false); vista(A('Email aggiornata: confermatela dal link che vi abbiamo mandato.')); });
    };
  }
  function vSicurezza(m, banner) {
    m.innerHTML = banner + '<h2>' + A('Password e privacy') + '</h2><p class="pa-sub">' + A('Cambiate la password, scaricate i vostri dati o eliminate l\'account.') + '</p>'
      + '<div class="pa-card"><form class="pa-f" novalidate data-pw><h3 style="margin:0;font:800 16px var(--body)">' + A('Cambia password') + '</h3><div class="pa-g">' + campo('attuale', A('Password attuale'), { type: 'password' }) + campo('nuova', A('Nuova password'), { type: 'password', ac: 'new-password' }) + '</div>'
      + '<p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p" style="width:auto">' + A('Aggiorna password') + '</button></form></div>'
      + '<div class="pa-sec"><h3>' + A('I miei dati') + '</h3><p class="pa-sub" style="margin:0 0 12px">' + A('Scaricate in un file tutti i dati che conserviamo su di voi: profilo, indirizzi, preferiti, carrello, ordini.') + '</p><button type="button" class="s-btn s-btn-o" data-exp style="height:44px">' + A('Scarica i miei dati') + '</button></div>'
      + '<div class="pa-danger"><h3>' + A('Elimina account') + '</h3><p class="pa-sub" style="margin:0 0 12px">' + A('Cancelliamo profilo, indirizzi, preferiti e carrello. Le richieste d\'ordine già inviate restano nel nostro archivio per gli obblighi di legge.') + '</p>'
      + '<form class="pa-f" novalidate data-del><div class="pa-g">' + campo('password', A('Password per confermare'), { type: 'password' }) + '</div><p class="pa-msg" role="alert"></p><button type="submit" class="pa-btn-d">' + A('Elimina definitivamente il mio account') + '</button></form></div>';
    var fp = $('[data-pw]', m); legaModulo(fp);
    fp.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(fp)) return; attendi(fp, true);
      api('password', valori(fp)).then(function (r) { attendi(fp, false); if (!r.ok) return erroreModulo(fp, r); fp.reset(); var x = $('.pa-msg', fp); x.className = 'pa-msg ok'; x.textContent = A('Password aggiornata ✓ Siete stati scollegati dagli altri dispositivi.'); });
    };
    $('[data-exp]', m).onclick = function () {
      api('esporta').then(function (r) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(r, null, 2)], { type: 'application/json' })); a.download = 'i-miei-dati-pandoora.json'; document.body.appendChild(a); a.click(); a.remove(); });
    };
    var fd = $('[data-del]', m); legaModulo(fd);
    fd.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(fd)) return;
      if (!confirm(A('Eliminare definitivamente il vostro account? L\'operazione non si può annullare.'))) return;
      attendi(fd, true);
      api('elimina', valori(fd)).then(function (r) { attendi(fd, false); if (!r.ok) return erroreModulo(fd, r); S.utente = null; ls('pdShopCart2', []); ls('pdShopFav', []); shopReload(); aggiornaHeader(); APP.innerHTML = '<div class="pa-auth"><h1 class="pa-h1">' + A('Account eliminato') + '</h1><p class="pa-sub">' + A('I vostri dati sono stati cancellati. Grazie per essere stati con noi.') + '</p><a class="s-btn s-btn-p" href="' + SHOP + '">' + A('Torna allo shop') + '</a></div>'; });
    };
  }

  /* ---------------- interfaccia pubblica per shop.js ---------------- */
  window.PDA = {
    cambiato: cambiato,
    checkout: checkout,
    carrello: carrelloPaga,
    paga: modoPaga,
    utente: function () { return S.utente; },
    pronto: quandoPronto
  };
  function init() {
    aggiornaHeader();
    avvio();
    quandoLingua(function () { if (document.body && document.body.dataset.page === 'account') paginaAccount(); ritornoPagamento(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* 12/12/2026 mobile: categorie fuori dalla testata fissa (scorrono via con la pagina);
   testata che si nasconde scendendo e riappare salendo, cosi' i prodotti hanno tutto lo schermo. */
(function(){
  if(!window.matchMedia||!matchMedia('(max-width:700px)').matches)return;
  function go(){
    var d=document,h=d.querySelector('.s-head');if(!h)return;
    var n=h.querySelector('.s-nav');if(n)h.insertAdjacentElement('afterend',n);
    if(window.Lenis)return;
    var last=window.scrollY,tk=0;
    addEventListener('scroll',function(){if(tk)return;tk=1;requestAnimationFrame(function(){tk=0;
      var y=window.scrollY,a=d.activeElement,b=d.body;
      if(b.classList.contains('s-cart-open')||(a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))){h.classList.remove('s-hide');last=y;return}
      if(y>240&&y>last+6)h.classList.add('s-hide');else if(y<last-6||y<240)h.classList.remove('s-hide');
      last=y})},{passive:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
