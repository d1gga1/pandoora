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
  var ACC = '/shop/account/';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var EUR = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
  var eur = function (x) { return EUR.format(+x || 0); };
  var dataIt = function (t, ora) { var d = new Date(t * 1000); return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) + (ora ? ', ' + d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : ''); };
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

  /* ---------------- stato e chiamate al server ---------------- */
  var S = { pronto: false, utente: null, indirizzi: [], n_ordini: 0, offline: false };
  var attesa = [];
  function api(a, dati) {
    var get = a === 'stato';
    var attesaMs = a === 'ordine' ? 45000 : 12000; // l'ordine salva i dati e invia le email: gli diamo più tempo
    var tempo = new Promise(function (ok) { setTimeout(function () { ok(null); }, attesaMs); }); // se il server non risponde in tempo
    return Promise.race([tempo, fetch(API + (get ? '?a=stato' + (window.pdVisitatore ? '&pdv=' + encodeURIComponent(window.pdVisitatore()) : '') : ''), get ? { cache: 'no-store', headers: tokenLeggi() ? { 'X-PD-Token': tokenLeggi() } : {} } : {
      method: 'POST', cache: 'no-store',
      headers: intestazioni(true), body: JSON.stringify(Object.assign({ a: a, pdv: window.pdVisitatore ? window.pdVisitatore() : '' }, dati || {}))
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false, errore: 'Risposta non valida dal server.' }; }).then(function (j) {
        if (j && j.token) tokenSalva(j.token, j.ricorda);
        if (a === 'esci' || a === 'elimina' && j && j.ok) tokenSalva('');
        if (a === 'stato' && j && j.ok && !j.utente) tokenSalva('');
        if (r.status === 401 && a !== 'accedi' && j && j.errore === 'Accesso richiesto') { tokenSalva(''); S.utente = null; aggiornaHeader(); } // password sbagliata: resta collegato
        return j;
      });
    })]).then(function (r) { return r || { ok: false, offline: true, errore: a === 'ordine' ? 'La risposta sta tardando. Prima di reinviare, controllate la vostra email: se entro qualche minuto non arriva il riepilogo dell\'ordine, scriveteci su WhatsApp al +39 388 470 6887.' : 'Il server non risponde. Riprovate tra qualche minuto, oppure inviate l\'ordine su WhatsApp dal carrello.' }; })
      .catch(function () { return { ok: false, offline: true, errore: 'Connessione non riuscita. Controllate la rete e riprovate.' }; });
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
    }).then(function () { attesa.forEach(function (f) { f(); }); attesa = []; });
  }
  function quandoPronto(f) { if (S.pronto) f(); else attesa.push(f); }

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
    b.setAttribute('aria-label', u ? 'Il mio account' : 'Accedi o registrati');
    b.innerHTML = IC.user + (u ? esc(u.nome || 'Account') : 'Accedi') + (u ? '<span class="pa-ini" aria-hidden="true">' + esc((u.nome || '?').charAt(0).toUpperCase()) + '</span>' : '');
  }

  /* ---------------- moduli ---------------- */

  /* PD_CO_I18N: testi del modulo d'ordine nelle lingue principali (03/12/2026). Le altre lingue usano l'inglese. */
  var COL = String(document.documentElement.lang || 'it').slice(0, 2).toLowerCase();
  var COT = {"it": {"x": "Chiudi", "coT": "Richiesta d'ordine", "coI": "Inviando la richiesta non pagate ancora nulla e non serve nessuna carta. <b>Per il pagamento vi contatta un nostro gestore dopo l'ordine</b>: insieme confermate ordine, tempi e prezzo (50% di anticipo alla conferma, 50% quando la merce è pronta). Il rilievo delle misure si fa dopo la conferma e l'anticipo.", "sconti": "Sconti", "hai": "Avete già un account?", "acc": "Accedi", "via": "Via e numero civico", "cap": "CAP", "citta": "Città", "prov": "Provincia", "provPh": "es. TV", "paese": "Paese", "paeseV": "Italia", "note": "Note per noi (facoltative)", "noteP": "Misure del vano, piano, orari, richieste…", "crea": "Create il mio account con questi dati: ritrovo ordini, carrello e preferiti", "pw": "Scegliete una password (almeno 8 caratteri)", "nl": "Voglio ricevere la newsletter con offerte e novità", "priv2": "Ho letto l'<a href=\"/privacy/\" target=\"_blank\">informativa privacy</a> e acconsento al trattamento dei dati per gestire la richiesta.", "invia": "Invia la richiesta d'ordine", "consegna": "Consegna", "siete": "Siete", "priv_": "Privato", "az": "Azienda", "prof": "Professionista", "nome1": "Nome", "cogn": "Cognome", "telL": "Telefono", "zona": "Zona <small style=\"font-weight:400;opacity:.7\">(facoltativa: città o provincia)</small>", "zonaPh": "es. Treviso", "rs": "Ragione sociale", "piva": "Partita IVA", "cf": "Codice fiscale", "invio": "Invio in corso…", "ok1": "Ottima scelta", "ordN": "Ordine", "okP": "Avete comprato direttamente da chi produce: niente ricarichi da rivenditore, misure fatte sul vostro vano e una squadra che vi segue fino alla consegna. Vi abbiamo mandato il riepilogo via email.", "st1": "Entro 24 ore lavorative", "st1s": "vi contatta un nostro gestore per rivedere l'ordine e il prezzo e per indicarvi come pagare", "cont": "Continua sullo shop", "dom": "Domande sul prodotto o sul pagamento?", "o": "o", "eCampi": "Compilate i campi evidenziati.", "eMail": "Controllate l'indirizzo email.", "ePriv": "Serve il consenso all'informativa privacy.", "ePw": "La password deve avere almeno 8 caratteri.", "eTel": "Controllate il numero di telefono."}, "en": {"x": "Close", "coT": "Order request", "coI": "Sending the request costs nothing and no card is needed. <b>For payment, one of our managers contacts you after the order</b>: together you confirm the order, lead time and price (50% deposit on confirmation, 50% when the goods are ready). Site measurement is done after confirmation and deposit.", "sconti": "Discounts", "hai": "Already have an account?", "acc": "Log in", "via": "Street and number", "cap": "Postcode", "citta": "City", "prov": "County / region", "provPh": "", "paese": "Country", "paeseV": "", "note": "Notes for us (optional)", "noteP": "Opening sizes, floor, delivery times, requests…", "crea": "Create my account with these details: orders, cart and favourites in one place", "pw": "Choose a password (at least 8 characters)", "nl": "I want to receive the newsletter with offers and news", "priv2": "I have read the <a href=\"/privacy/\" target=\"_blank\">privacy policy</a> and agree to my data being used to handle the request.", "invia": "Send the order request", "consegna": "Delivery", "siete": "You are", "priv_": "Private customer", "az": "Company", "prof": "Professional", "nome1": "First name", "cogn": "Last name", "telL": "Phone", "zona": "Area <small style=\"font-weight:400;opacity:.7\">(optional: city or region)</small>", "zonaPh": "e.g. Brussels", "rs": "Company name", "piva": "VAT number", "cf": "Tax code (optional)", "invio": "Sending…", "ok1": "Great choice", "ordN": "Order", "okP": "You bought directly from the manufacturer: no dealer mark-up, made to your exact sizes and a team that follows you until delivery. We have emailed you a summary.", "st1": "Within 24 working hours", "st1s": "one of our managers contacts you to review order and price and to explain how to pay", "cont": "Back to the shop", "dom": "Questions about the product or payment?", "o": "or", "eCampi": "Please fill in the highlighted fields.", "eMail": "Please check the email address.", "ePriv": "Please accept the privacy policy.", "ePw": "The password must be at least 8 characters.", "eTel": "Please check the phone number."}, "de": {"x": "Schließen", "coT": "Bestellanfrage", "coI": "Mit der Anfrage zahlen Sie noch nichts, eine Karte ist nicht nötig. <b>Für die Zahlung meldet sich nach der Bestellung ein Ansprechpartner bei Ihnen</b>: gemeinsam bestätigen Sie Bestellung, Lieferzeit und Preis (50% Anzahlung bei Bestätigung, 50% wenn die Ware fertig ist). Das Aufmaß erfolgt nach Bestätigung und Anzahlung.", "sconti": "Rabatte", "hai": "Schon ein Konto?", "acc": "Anmelden", "via": "Straße und Hausnummer", "cap": "PLZ", "citta": "Ort", "prov": "Bundesland / Region", "provPh": "", "paese": "Land", "paeseV": "", "note": "Hinweise für uns (optional)", "noteP": "Maße der Öffnung, Stockwerk, Lieferzeiten, Wünsche…", "crea": "Mit diesen Daten mein Konto anlegen: Bestellungen, Warenkorb und Favoriten", "pw": "Passwort wählen (mindestens 8 Zeichen)", "nl": "Ich möchte den Newsletter mit Angeboten und Neuheiten erhalten", "priv2": "Ich habe die <a href=\"/privacy/\" target=\"_blank\">Datenschutzerklärung</a> gelesen und bin mit der Verarbeitung meiner Daten zur Bearbeitung der Anfrage einverstanden.", "invia": "Bestellanfrage senden", "consegna": "Lieferung", "siete": "Sie sind", "priv_": "Privatkunde", "az": "Unternehmen", "prof": "Fachbetrieb", "nome1": "Vorname", "cogn": "Nachname", "telL": "Telefon", "zona": "Gebiet <small style=\"font-weight:400;opacity:.7\">(optional: Stadt oder Region)</small>", "zonaPh": "z. B. München", "rs": "Firmenname", "piva": "USt-IdNr.", "cf": "Steuernummer (optional)", "invio": "Wird gesendet…", "ok1": "Gute Wahl", "ordN": "Bestellung", "okP": "Sie kaufen direkt beim Hersteller: kein Händleraufschlag, Fertigung nach Ihren Maßen und ein Team, das Sie bis zur Lieferung begleitet. Die Zusammenfassung haben wir Ihnen per E-Mail geschickt.", "st1": "Innerhalb von 24 Arbeitsstunden", "st1s": "meldet sich ein Ansprechpartner, prüft Bestellung und Preis und erklärt die Zahlung", "cont": "Weiter im Shop", "dom": "Fragen zum Produkt oder zur Zahlung?", "o": "oder", "eCampi": "Bitte füllen Sie die markierten Felder aus.", "eMail": "Bitte prüfen Sie die E-Mail-Adresse.", "ePriv": "Bitte stimmen Sie der Datenschutzerklärung zu.", "ePw": "Das Passwort muss mindestens 8 Zeichen haben.", "eTel": "Bitte prüfen Sie die Telefonnummer."}, "fr": {"x": "Fermer", "coT": "Demande de commande", "coI": "L'envoi de la demande ne vous engage à aucun paiement et aucune carte n'est demandée. <b>Pour le paiement, un responsable vous contacte après la commande</b> : ensemble vous confirmez commande, délais et prix (50 % d'acompte à la confirmation, 50 % quand la marchandise est prête). La prise de mesures se fait après confirmation et acompte.", "sconti": "Remises", "hai": "Vous avez déjà un compte ?", "acc": "Se connecter", "via": "Rue et numéro", "cap": "Code postal", "citta": "Ville", "prov": "Département / région", "provPh": "", "paese": "Pays", "paeseV": "", "note": "Notes pour nous (facultatives)", "noteP": "Mesures de la baie, étage, horaires, demandes…", "crea": "Créer mon compte avec ces données : commandes, panier et favoris", "pw": "Choisissez un mot de passe (8 caractères minimum)", "nl": "Je souhaite recevoir la newsletter avec offres et nouveautés", "priv2": "J'ai lu la <a href=\"/privacy/\" target=\"_blank\">politique de confidentialité</a> et j'accepte le traitement de mes données pour gérer la demande.", "invia": "Envoyer la demande de commande", "consegna": "Livraison", "siete": "Vous êtes", "priv_": "Particulier", "az": "Entreprise", "prof": "Professionnel", "nome1": "Prénom", "cogn": "Nom", "telL": "Téléphone", "zona": "Zone <small style=\"font-weight:400;opacity:.7\">(facultatif : ville ou région)</small>", "zonaPh": "ex. Lyon", "rs": "Raison sociale", "piva": "N° de TVA", "cf": "Identifiant fiscal (facultatif)", "invio": "Envoi en cours…", "ok1": "Excellent choix", "ordN": "Commande", "okP": "Vous achetez directement au fabricant : pas de marge de revendeur, fabrication à vos mesures et une équipe qui vous suit jusqu'à la livraison. Nous vous avons envoyé le récapitulatif par e-mail.", "st1": "Sous 24 heures ouvrées", "st1s": "un responsable vous contacte pour revoir la commande et le prix et vous indiquer comment payer", "cont": "Continuer sur la boutique", "dom": "Une question sur le produit ou le paiement ?", "o": "ou", "eCampi": "Veuillez remplir les champs en surbrillance.", "eMail": "Vérifiez l'adresse e-mail.", "ePriv": "Veuillez accepter la politique de confidentialité.", "ePw": "Le mot de passe doit comporter au moins 8 caractères.", "eTel": "Vérifiez le numéro de téléphone."}, "es": {"x": "Cerrar", "coT": "Solicitud de pedido", "coI": "Al enviar la solicitud no paga nada y no se necesita tarjeta. <b>Para el pago le contacta uno de nuestros gestores después del pedido</b>: juntos confirman pedido, plazos y precio (50 % de anticipo a la confirmación, 50 % cuando la mercancía está lista). La toma de medidas se hace tras la confirmación y el anticipo.", "sconti": "Descuentos", "hai": "¿Ya tiene una cuenta?", "acc": "Acceder", "via": "Calle y número", "cap": "Código postal", "citta": "Ciudad", "prov": "Provincia / región", "provPh": "", "paese": "País", "paeseV": "", "note": "Notas para nosotros (opcionales)", "noteP": "Medidas del hueco, planta, horarios, peticiones…", "crea": "Crear mi cuenta con estos datos: pedidos, carrito y favoritos", "pw": "Elija una contraseña (mínimo 8 caracteres)", "nl": "Quiero recibir la newsletter con ofertas y novedades", "priv2": "He leído la <a href=\"/privacy/\" target=\"_blank\">política de privacidad</a> y acepto el tratamiento de mis datos para gestionar la solicitud.", "invia": "Enviar la solicitud de pedido", "consegna": "Entrega", "siete": "Usted es", "priv_": "Particular", "az": "Empresa", "prof": "Profesional", "nome1": "Nombre", "cogn": "Apellidos", "telL": "Teléfono", "zona": "Zona <small style=\"font-weight:400;opacity:.7\">(opcional: ciudad o provincia)</small>", "zonaPh": "p. ej. Madrid", "rs": "Razón social", "piva": "NIF-IVA", "cf": "NIF (opcional)", "invio": "Enviando…", "ok1": "Excelente elección", "ordN": "Pedido", "okP": "Ha comprado directamente al fabricante: sin margen de distribuidor, fabricado a sus medidas y un equipo que le acompaña hasta la entrega. Le hemos enviado el resumen por email.", "st1": "En 24 horas laborables", "st1s": "le contacta un gestor para revisar pedido y precio y explicarle cómo pagar", "cont": "Seguir en la tienda", "dom": "¿Preguntas sobre el producto o el pago?", "o": "o", "eCampi": "Rellene los campos marcados.", "eMail": "Compruebe la dirección de email.", "ePriv": "Debe aceptar la política de privacidad.", "ePw": "La contraseña debe tener al menos 8 caracteres.", "eTel": "Compruebe el número de teléfono."}};
  var T = COT[COL] || COT.en;
  /* PD_CO_I18N_2 */ var COT2 = {"it": {"steps": "<li><b>Conferma e anticipo del 50%</b><span>l'ordine diventa definitivo</span></li><li><b>Rilievo delle misure</b><span>dopo l'anticipo, per produrre sul vostro vano al millimetro</span></li><li><b>Produzione a Fontanelle (TV)</b><span>nel nostro stabilimento, con i controlli prima della spedizione</span></li><li><b>Saldo del 50% e consegna</b><span>quando la merce è pronta; posa compresa in Veneto, Friuli Venezia Giulia e Lombardia, se l'avete scelta</span></li>", "gar": "Porte con garanzia di 2 anni e 10 anni su cerniere e serratura AGB.", "come": "Ordinate come", "mod": "Modifica", "nuovo": "Nuovo indirizzo", "ritiro": "Ritiro in sede o da concordare", "salva": "Salva nel mio account", "segui": "Segui l'ordine"}, "en": {"steps": "<li><b>Confirmation and 50% deposit</b><span>the order becomes final</span></li><li><b>Measurement</b><span>after the deposit, so we build to your opening to the millimetre</span></li><li><b>Production in Fontanelle (Italy)</b><span>in our own factory, checked before shipping</span></li><li><b>50% balance and delivery</b><span>when the goods are ready; shipping across Europe on a pallet</span></li>", "gar": "Doors with a 2-year warranty and 10 years on AGB hinges and lock.", "come": "Ordering as", "mod": "Edit", "nuovo": "New address", "ritiro": "Collection from our factory or to be agreed", "salva": "Save to my account", "segui": "Track the order"}, "de": {"steps": "<li><b>Bestätigung und 50% Anzahlung</b><span>die Bestellung wird verbindlich</span></li><li><b>Aufmaß</b><span>nach der Anzahlung, damit wir millimetergenau fertigen</span></li><li><b>Fertigung in Fontanelle (Italien)</b><span>im eigenen Werk, mit Kontrolle vor dem Versand</span></li><li><b>50% Restzahlung und Lieferung</b><span>wenn die Ware fertig ist; Versand auf Palette in ganz Europa</span></li>", "gar": "Türen mit 2 Jahren Garantie und 10 Jahren auf AGB-Bänder und -Schloss.", "come": "Sie bestellen als", "mod": "Ändern", "nuovo": "Neue Adresse", "ritiro": "Abholung im Werk oder nach Absprache", "salva": "In meinem Konto speichern", "segui": "Bestellung verfolgen"}, "fr": {"steps": "<li><b>Confirmation et acompte de 50 %</b><span>la commande devient définitive</span></li><li><b>Prise de mesures</b><span>après l'acompte, pour fabriquer au millimètre</span></li><li><b>Fabrication à Fontanelle (Italie)</b><span>dans notre usine, contrôlée avant l'expédition</span></li><li><b>Solde de 50 % et livraison</b><span>quand la marchandise est prête ; expédition sur palette dans toute l'Europe</span></li>", "gar": "Portes garanties 2 ans et 10 ans sur charnières et serrure AGB.", "come": "Vous commandez en tant que", "mod": "Modifier", "nuovo": "Nouvelle adresse", "ritiro": "Retrait à l'usine ou à convenir", "salva": "Enregistrer dans mon compte", "segui": "Suivre la commande"}, "es": {"steps": "<li><b>Confirmación y anticipo del 50 %</b><span>el pedido pasa a ser definitivo</span></li><li><b>Toma de medidas</b><span>tras el anticipo, para fabricar al milímetro</span></li><li><b>Producción en Fontanelle (Italia)</b><span>en nuestra fábrica, con controles antes del envío</span></li><li><b>Saldo del 50 % y entrega</b><span>cuando la mercancía está lista; envío en palé a toda Europa</span></li>", "gar": "Puertas con 2 años de garantía y 10 años en bisagras y cerradura AGB.", "come": "Pide como", "mod": "Modificar", "nuovo": "Nueva dirección", "ritiro": "Recogida en fábrica o a convenir", "salva": "Guardar en mi cuenta", "segui": "Seguir el pedido"}}; Object.assign(T, COT2[COL] || COT2.en);
  function campo(n, lab, o) {
    o = o || {};
    var t = o.type || 'text', v = o.v == null ? '' : o.v, cls = o.w ? ' class="w"' : '';
    if (t === 'textarea') return '<label' + cls + '>' + lab + '<textarea name="' + n + '" maxlength="' + (o.max || 1000) + '" placeholder="' + esc(o.ph || '') + '">' + esc(v) + '</textarea></label>';
    if (t === 'password') return '<label' + cls + '>' + lab + '<span class="pa-pw"><input name="' + n + '" type="password" autocomplete="' + (o.ac || 'current-password') + '" minlength="8" maxlength="200"' + (o.req === false ? '' : ' required') + '><button type="button" data-pw>' + ({it:'Mostra',en:'Show',de:'Anzeigen',fr:'Afficher',es:'Mostrar'}[COL] || 'Show') + '</button></span></label>';
    return '<label' + cls + '>' + lab + '<input name="' + n + '" type="' + t + '" value="' + esc(v) + '"' + (o.ac ? ' autocomplete="' + o.ac + '"' : '') + (o.im ? ' inputmode="' + o.im + '"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.req ? ' required' : '') + ' maxlength="' + (o.max || 190) + '"></label>';
  }
  function anagraficaHTML(u, conEmail) {
    u = u || {};
    var tipo = u.tipo || 'privato';
    return '<div class="pa-lab">' + T.siete + '<div class="pa-seg" data-tipo>' + [['privato', T.priv_], ['azienda', T.az], ['professionista', T.prof]].map(function (x) {
      return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (tipo === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><input type="hidden" name="tipo" value="' + esc(tipo) + '"></div>'
      + '<div class="pa-g">' + campo('nome', T.nome1, { v: u.nome, ac: 'given-name', req: 1, max: 80 }) + campo('cognome', T.cogn, { v: u.cognome, ac: 'family-name', req: 1, max: 80 })
      + (conEmail ? campo('email', 'Email', { type: 'email', v: u.email, ac: 'email', req: 1 }) : '')
      + campo('telefono', T.telL, { type: 'tel', v: u.telefono, ac: 'tel', im: 'tel', req: 1, max: 40, w: !conEmail ? 0 : 0 })
      + campo('zona', T.zona, { v: u.zona, ac: 'address-level2', max: 120, w: 1, ph: T.zonaPh }) + '</div>'
      + '<div class="pa-g" data-azienda' + (tipo === 'privato' ? ' hidden' : '') + '>' + campo('azienda', T.rs, { v: u.azienda, ac: 'organization', w: 1, max: 160 })
      + campo('piva', T.piva, { v: u.piva, max: 30 }) + campo('cf', T.cf, { v: u.cf, max: 30 }) + '</div>';
  }
  function legaModulo(f) {
    $$('[data-pw]', f).forEach(function (b) { b.onclick = function () { var i = b.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? 'Mostra' : 'Nascondi'; }; });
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
    var m = $('.pa-msg', f); if (m) { m.className = 'pa-msg'; m.textContent = r.errore || 'Qualcosa non ha funzionato.'; }
    if (r.campo) { var i = $('[name="' + r.campo + '"]', f); if (i) { i.classList.add('err'); i.focus(); } }
  }
  function attendi(f, si, testo) {
    var b = $('button[type=submit]', f); if (!b) return;
    if (si) { b.dataset.t = b.textContent; b.textContent = testo || 'Un attimo…'; b.disabled = true; } else { b.textContent = b.dataset.t || b.textContent; b.disabled = false; }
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
    box.innerHTML = '<form class="pa-f" novalidate>' + campo('email', 'Email', { type: 'email', ac: 'email', req: 1 }) + campo('password', 'Password', { type: 'password' })
      + '<div class="pa-row"><label class="pa-chk"><input type="checkbox" name="ricordami" checked> Resta collegato</label><button type="button" class="pa-link" data-recupera>Password dimenticata?</button></div>'
      + '<p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">Accedi</button>' + (extra || '') + '</form>';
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
    box.innerHTML = '<form class="pa-f" novalidate><p class="pa-sub" style="margin:0">Scrivete l\'email del vostro account: vi mandiamo un link per scegliere una nuova password.</p>'
      + campo('email', 'Email', { type: 'email', ac: 'email', req: 1, v: email }) + '<p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">Mandami il link</button>'
      + '<div class="pa-alt"><button type="button" class="pa-link" data-back>Torna all\'accesso</button></div></form>';
    var f = $('form', box); legaModulo(f);
    $('[data-back]', f).onclick = indietro;
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return; attendi(f, true);
      api('recupera', { email: valori(f).email }).then(function (r) {
        attendi(f, false); if (!r.ok) return erroreModulo(f, r);
        var m = $('.pa-msg', f); m.className = 'pa-msg ok'; m.textContent = 'Fatto. Se l\'email corrisponde a un account, tra poco ricevete il link (controllate anche nello spam). Il link vale 1 ora.';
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


  /* ---------------- testi nuovi nelle lingue principali (il resto del modulo è in italiano) ---------------- */
  var LG = String(document.documentElement.lang || 'it').slice(0, 2).toLowerCase();
  var TXC = {
    it: { t1: 'Prima di tutto, come vi contattiamo?', s1: 'Così, se qualcosa non vi convince o vi serve una mano con misure e consegna, possiamo aiutarvi anche se non completate subito la richiesta.', nome: 'Nome e cognome', tel: 'Telefono (anche WhatsApp)', priv: 'Ho letto l\'<a href="/privacy/" target="_blank">informativa privacy</a> e acconsento al trattamento dei dati per gestire la richiesta, anche per essere ricontattato se non la completo.', avanti: 'Continua', ah: 'Possiamo aiutarvi?', as: 'Dubbi su misure, finitura, consegna o prezzo? Scriveteci: vi risponde direttamente chi produce.', wa: 'WhatsApp', call: 'Chiamateci', waTxt: 'Buongiorno, stavo per fare un ordine sul vostro shop e avrei una domanda.', tot: 'Totale indicativo' },
    en: { t1: 'First of all, how can we reach you?', s1: 'If something is unclear or you need help with sizes and delivery, we can help you even if you don\'t complete the request right away.', nome: 'Full name', tel: 'Phone (WhatsApp too)', priv: 'I have read the <a href="/privacy/" target="_blank">privacy policy</a> and agree to my data being used to handle the request, including being contacted if I don\'t complete it.', avanti: 'Continue', ah: 'Can we help?', as: 'Questions about sizes, finish, delivery or price? Message us: you talk directly to the manufacturer.', wa: 'WhatsApp', call: 'Call us', waTxt: 'Hello, I was about to order from your shop and I have a question.', tot: 'Estimated total' },
    de: { t1: 'Zuerst: Wie erreichen wir Sie?', s1: 'So können wir Ihnen bei Maßen, Ausführung und Lieferung helfen, auch wenn Sie die Anfrage nicht sofort abschließen.', nome: 'Vor- und Nachname', tel: 'Telefon (auch WhatsApp)', priv: 'Ich habe die <a href="/privacy/" target="_blank">Datenschutzerklärung</a> gelesen und bin mit der Verarbeitung meiner Daten zur Bearbeitung der Anfrage einverstanden, auch für eine Kontaktaufnahme, falls ich sie nicht abschließe.', avanti: 'Weiter', ah: 'Können wir helfen?', as: 'Fragen zu Maßen, Ausführung, Lieferung oder Preis? Schreiben Sie uns: Sie sprechen direkt mit dem Hersteller.', wa: 'WhatsApp', call: 'Anrufen', waTxt: 'Guten Tag, ich wollte in Ihrem Shop bestellen und habe eine Frage.', tot: 'Voraussichtliche Summe' },
    fr: { t1: 'D\'abord, comment vous contacter ?', s1: 'Ainsi, si vous avez un doute sur les mesures ou la livraison, nous pouvons vous aider même si vous ne terminez pas la demande tout de suite.', nome: 'Nom et prénom', tel: 'Téléphone (WhatsApp aussi)', priv: 'J\'ai lu la <a href="/privacy/" target="_blank">politique de confidentialité</a> et j\'accepte le traitement de mes données pour gérer la demande, y compris pour être recontacté si je ne la termine pas.', avanti: 'Continuer', ah: 'Pouvons-nous vous aider ?', as: 'Une question sur les mesures, la finition, la livraison ou le prix ? Écrivez-nous : vous parlez directement au fabricant.', wa: 'WhatsApp', call: 'Appeler', waTxt: 'Bonjour, j\'allais commander sur votre boutique et j\'ai une question.', tot: 'Total indicatif' },
    es: { t1: 'Primero, ¿cómo le contactamos?', s1: 'Así, si tiene dudas sobre medidas o entrega, podemos ayudarle aunque no complete la solicitud enseguida.', nome: 'Nombre y apellidos', tel: 'Teléfono (también WhatsApp)', priv: 'He leído la <a href="/privacy/" target="_blank">política de privacidad</a> y acepto el tratamiento de mis datos para gestionar la solicitud, también para ser contactado si no la completo.', avanti: 'Continuar', ah: '¿Le ayudamos?', as: '¿Dudas sobre medidas, acabado, entrega o precio? Escríbanos: habla directamente con el fabricante.', wa: 'WhatsApp', call: 'Llamar', waTxt: 'Hola, iba a hacer un pedido en su tienda y tengo una pregunta.', tot: 'Total orientativo' }
  };
  var TC = TXC[LG] || TXC.en;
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
      + '.pa-help.show{transform:none;opacity:1}.pa-help h4{margin:0 26px 6px 0;font:800 17px var(--body,system-ui)}.pa-help p{margin:0 0 12px;color:var(--ink2,#3a4252)}.pa-help .s-btns{display:flex;gap:8px;flex-wrap:wrap}.pa-help .s-btn{flex:1 1 0;min-width:0;padding-left:12px;padding-right:12px;text-align:center;justify-content:center;white-space:nowrap}'
      + '.pa-help .pa-hx{position:absolute;top:10px;right:10px;border:0;background:none;width:30px;height:30px;cursor:pointer;color:inherit;opacity:.6}.pa-help .pa-hx svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2}'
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

  /* ---------------- pagamento online dell'anticipo, solo porte (Stripe, 19/12/2026) ----------------
     Si attiva da solo quando la funzione "pd" ha le chiavi Stripe (S.pag). La cifra la ricalcola il server:
     qui si mostra e basta; se i due conti non coincidono il server non apre il pagamento. */
  var PGT = {"it": {"intro": "Ordinando <b>pagate adesso solo l'anticipo del {p}% sulle porte</b>, IVA compresa. Poi vi contattiamo per il rilievo delle misure e il costo della spedizione; il saldo si paga quando la merce è pronta.", "rp": "Porte, IVA esclusa", "iva": "IVA {i}%", "tot": "Totale porte, IVA inclusa", "ora": "Da pagare adesso ({p}%)", "sped": "Spedizione calcolata a parte.", "altri": "Gli altri prodotti non si pagano online: li confermiamo insieme a voi.", "paga": "Ordina e paga {x}", "no": "Invia la richiesta senza pagare ora", "cond": "Ordinando accettate le <a href=\"/condizioni-di-vendita/\" target=\"_blank\">condizioni di vendita</a>. Le porte sono fatte su misura: il diritto di recesso è escluso.", "cart": "Ordina e paga l'anticipo<small>{x} · {p}% delle porte, IVA inclusa</small>", "nota": "Porte: online si paga solo l'anticipo del {p}%, IVA {i}% compresa; il saldo quando la merce è pronta. La spedizione la calcoliamo a parte.", "sc": "Gli sconti non sono cumulabili: su ogni prodotto vale il più alto.", "vado": "Vi portiamo al pagamento…", "att": "Controlliamo il pagamento…", "ok": "Anticipo ricevuto, grazie", "okP": "Abbiamo ricevuto <b>{x}</b> per l'ordine. Vi abbiamo mandato la conferma via email.", "ok1": "Entro 24 ore lavorative", "ok1s": "vi contatta un nostro gestore per il rilievo delle misure, i tempi e la spedizione", "ok2": "Saldo porte di {y}", "ok2s": "quando la merce è pronta", "el": "Pagamento in elaborazione", "elP": "La banca lo sta ancora confermando. Vi scriviamo appena arriva: non serve pagare di nuovo.", "ko": "L'anticipo non è stato pagato", "koP": "Il vostro ordine è salvato. Potete riprovare adesso oppure scriverci per pagare in un altro modo.", "rip": "Paga {x}", "rim": "Pagamento rimborsato", "rimP": "L'anticipo di questo ordine è stato rimborsato. Per qualsiasi domanda scriveteci.", "err": "Non riusciamo a verificare il pagamento", "errP": "Scriveteci su WhatsApp con il numero d'ordine: controlliamo subito noi.", "npaese": "Per questa destinazione l'IVA può essere diversa: non avete pagato nulla, vi indichiamo noi come fare.", "nerr": "Il pagamento online non si è aperto e non avete pagato nulla. L'ordine è arrivato lo stesso: vi contattiamo noi."}, "en": {"intro": "By ordering you <b>pay now only the {p}% deposit on the doors</b>, VAT included. We then contact you about measurements and the shipping cost; the balance is due when the goods are ready.", "rp": "Doors, excl. VAT", "iva": "VAT {i}%", "tot": "Doors total, incl. VAT", "ora": "To pay now ({p}%)", "sped": "Shipping is quoted separately.", "altri": "The other products are not paid online: we confirm them with you.", "paga": "Order and pay {x}", "no": "Send the request without paying now", "cond": "By ordering you accept the <a href=\"/condizioni-di-vendita/\" target=\"_blank\">terms of sale</a>. Doors are made to measure: the right of withdrawal does not apply.", "cart": "Order and pay the deposit<small>{x} · {p}% of the doors, VAT included</small>", "nota": "Doors: you pay online only the {p}% deposit, {i}% VAT included; the balance when the goods are ready. Shipping is quoted separately.", "sc": "Discounts cannot be combined: the highest one applies to each product.", "vado": "Taking you to payment…", "att": "Checking the payment…", "ok": "Deposit received, thank you", "okP": "We have received <b>{x}</b> for your order. We have emailed you the confirmation.", "ok1": "Within 24 working hours", "ok1s": "one of our managers contacts you about measurements, lead time and shipping", "ok2": "Doors balance of {y}", "ok2s": "when the goods are ready", "el": "Payment being processed", "elP": "The bank is still confirming it. We will email you as soon as it arrives: no need to pay again.", "ko": "The deposit has not been paid", "koP": "Your order is saved. You can try again now, or write to us to pay another way.", "rip": "Pay {x}", "rim": "Payment refunded", "rimP": "The deposit for this order has been refunded. Write to us with any questions.", "err": "We cannot verify the payment", "errP": "Message us on WhatsApp with your order number and we will check it right away.", "npaese": "VAT may differ for this destination: you have not paid anything, we will tell you how to proceed.", "nerr": "The online payment did not open and you have not paid anything. We have received your order and will contact you."}, "de": {"intro": "Mit der Bestellung <b>zahlen Sie jetzt nur die Anzahlung von {p} % auf die Türen</b>, inkl. MwSt. Danach melden wir uns zu Aufmaß und Versandkosten; der Rest ist fällig, wenn die Ware fertig ist.", "rp": "Türen, zzgl. MwSt.", "iva": "MwSt. {i} %", "tot": "Türen gesamt, inkl. MwSt.", "ora": "Jetzt zu zahlen ({p} %)", "sped": "Der Versand wird separat berechnet.", "altri": "Die übrigen Produkte werden nicht online bezahlt: Wir bestätigen sie mit Ihnen.", "paga": "Zahlungspflichtig bestellen · {x}", "no": "Anfrage senden, ohne jetzt zu zahlen", "cond": "Mit der Bestellung akzeptieren Sie die <a href=\"/condizioni-di-vendita/\" target=\"_blank\">Verkaufsbedingungen</a>. Türen werden nach Maß gefertigt: Das Widerrufsrecht ist ausgeschlossen.", "cart": "Bestellen und anzahlen<small>{x} · {p} % der Türen, inkl. MwSt.</small>", "nota": "Türen: Online zahlen Sie nur die Anzahlung von {p} %, inkl. {i} % MwSt.; den Rest, wenn die Ware fertig ist. Der Versand wird separat berechnet.", "sc": "Rabatte sind nicht kombinierbar: Pro Produkt gilt der höchste.", "vado": "Weiter zur Zahlung…", "att": "Zahlung wird geprüft…", "ok": "Anzahlung erhalten, vielen Dank", "okP": "Wir haben <b>{x}</b> für Ihre Bestellung erhalten. Die Bestätigung kommt per E-Mail.", "ok1": "Innerhalb von 24 Arbeitsstunden", "ok1s": "melden wir uns zu Aufmaß, Lieferzeit und Versand", "ok2": "Restzahlung Türen: {y}", "ok2s": "wenn die Ware fertig ist", "el": "Zahlung in Bearbeitung", "elP": "Die Bank bestätigt sie noch. Wir schreiben Ihnen, sobald sie eingeht: Bitte nicht erneut zahlen.", "ko": "Die Anzahlung wurde nicht bezahlt", "koP": "Ihre Bestellung ist gespeichert. Versuchen Sie es jetzt erneut oder schreiben Sie uns für eine andere Zahlungsart.", "rip": "{x} zahlen", "rim": "Zahlung erstattet", "rimP": "Die Anzahlung für diese Bestellung wurde erstattet. Bei Fragen schreiben Sie uns.", "err": "Wir können die Zahlung nicht prüfen", "errP": "Schreiben Sie uns per WhatsApp mit Ihrer Bestellnummer: Wir prüfen es sofort.", "npaese": "Für dieses Ziel kann die MwSt. abweichen: Sie haben nichts bezahlt, wir sagen Ihnen, wie es weitergeht.", "nerr": "Die Online-Zahlung wurde nicht geöffnet, Sie haben nichts bezahlt. Ihre Bestellung ist eingegangen, wir melden uns."}, "fr": {"intro": "En commandant, <b>vous payez maintenant uniquement l'acompte de {p} % sur les portes</b>, TVA comprise. Nous vous contactons ensuite pour les mesures et le coût de la livraison ; le solde est dû quand la marchandise est prête.", "rp": "Portes, hors TVA", "iva": "TVA {i} %", "tot": "Total portes, TVA comprise", "ora": "À payer maintenant ({p} %)", "sped": "Livraison calculée à part.", "altri": "Les autres produits ne se paient pas en ligne : nous les confirmons avec vous.", "paga": "Commander et payer {x}", "no": "Envoyer la demande sans payer maintenant", "cond": "En commandant, vous acceptez les <a href=\"/condizioni-di-vendita/\" target=\"_blank\">conditions de vente</a>. Les portes sont fabriquées sur mesure : le droit de rétractation est exclu.", "cart": "Commander et payer l'acompte<small>{x} · {p} % des portes, TVA comprise</small>", "nota": "Portes : en ligne, vous payez uniquement l'acompte de {p} %, TVA {i} % comprise ; le solde quand la marchandise est prête. Livraison calculée à part.", "sc": "Les remises ne sont pas cumulables : la plus élevée s'applique à chaque produit.", "vado": "Nous vous dirigeons vers le paiement…", "att": "Vérification du paiement…", "ok": "Acompte reçu, merci", "okP": "Nous avons reçu <b>{x}</b> pour votre commande. La confirmation vous a été envoyée par e-mail.", "ok1": "Sous 24 heures ouvrées", "ok1s": "nous vous contactons pour les mesures, les délais et la livraison", "ok2": "Solde portes de {y}", "ok2s": "quand la marchandise est prête", "el": "Paiement en cours de traitement", "elP": "La banque le confirme encore. Nous vous écrivons dès réception : inutile de payer à nouveau.", "ko": "L'acompte n'a pas été payé", "koP": "Votre commande est enregistrée. Vous pouvez réessayer maintenant ou nous écrire pour payer autrement.", "rip": "Payer {x}", "rim": "Paiement remboursé", "rimP": "L'acompte de cette commande a été remboursé. Écrivez-nous pour toute question.", "err": "Impossible de vérifier le paiement", "errP": "Écrivez-nous sur WhatsApp avec votre numéro de commande : nous vérifions tout de suite.", "npaese": "La TVA peut être différente pour cette destination : vous n'avez rien payé, nous vous indiquerons comment faire.", "nerr": "Le paiement en ligne ne s'est pas ouvert et vous n'avez rien payé. Votre commande est bien arrivée : nous vous contactons."}, "es": {"intro": "Al pedir <b>paga ahora solo el anticipo del {p} % de las puertas</b>, IVA incluido. Después le contactamos para las medidas y el coste del envío; el saldo se paga cuando la mercancía está lista.", "rp": "Puertas, sin IVA", "iva": "IVA {i} %", "tot": "Total puertas, IVA incluido", "ora": "A pagar ahora ({p} %)", "sped": "El envío se calcula aparte.", "altri": "Los demás productos no se pagan en línea: los confirmamos con usted.", "paga": "Pedir y pagar {x}", "no": "Enviar la solicitud sin pagar ahora", "cond": "Al pedir acepta las <a href=\"/condizioni-di-vendita/\" target=\"_blank\">condiciones de venta</a>. Las puertas se fabrican a medida: no se aplica el derecho de desistimiento.", "cart": "Pedir y pagar el anticipo<small>{x} · {p} % de las puertas, IVA incluido</small>", "nota": "Puertas: en línea se paga solo el anticipo del {p} %, IVA {i} % incluido; el saldo cuando la mercancía está lista. El envío se calcula aparte.", "sc": "Los descuentos no son acumulables: en cada producto se aplica el más alto.", "vado": "Le llevamos al pago…", "att": "Comprobando el pago…", "ok": "Anticipo recibido, gracias", "okP": "Hemos recibido <b>{x}</b> para su pedido. Le hemos enviado la confirmación por correo.", "ok1": "En 24 horas laborables", "ok1s": "le contactamos para las medidas, los plazos y el envío", "ok2": "Saldo puertas de {y}", "ok2s": "cuando la mercancía está lista", "el": "Pago en proceso", "elP": "El banco aún lo está confirmando. Le escribimos en cuanto llegue: no hace falta pagar de nuevo.", "ko": "El anticipo no se ha pagado", "koP": "Su pedido está guardado. Puede intentarlo de nuevo ahora o escribirnos para pagar de otra forma.", "rip": "Pagar {x}", "rim": "Pago reembolsado", "rimP": "El anticipo de este pedido ha sido reembolsado. Si tiene preguntas, escríbanos.", "err": "No podemos verificar el pago", "errP": "Escríbanos por WhatsApp con su número de pedido: lo comprobamos enseguida.", "npaese": "Para este destino el IVA puede ser diferente: no ha pagado nada, le indicaremos cómo hacerlo.", "nerr": "El pago en línea no se ha abierto y no ha pagado nada. Su pedido ha llegado: le contactamos nosotros."}}, PG = PGT[LG] || PGT.en;
  var EURC = new Intl.NumberFormat(({ it: 'it-IT', de: 'de-DE', fr: 'fr-FR', es: 'es-ES' })[LG] || 'en-IE', { style: 'currency', currency: 'EUR' });
  /* Klarna (19/12/2026): si paga tutto subito, niente anticipo. Solo privati; il Paese di consegna lo controlla anche il server (PAG_KLARNA).
     Niente promesse su rate o interessi scritte da noi: le condizioni le mostra Klarna. */
  var KLP = 'AT BE DE ES FI FR GR IE IT NL PT'.split(' ');
  var KLT = {
    it: { co: ' Oppure potete pagare subito tutto <b>con Klarna</b>.', ant: 'Anticipo con carta o wallet ({p}%)', tut: 'Oppure tutto subito con Klarna', come: 'Come volete pagare', k: 'Klarna: tutto subito, {t}', ks: 'Le opzioni disponibili le vedete sulla pagina di Klarna. Serve l\'approvazione di Klarna. Solo privati, consegna in: {c}.', a: 'Carta di credito o debito, Apple Pay, Google Pay o Revolut Pay: anticipo del {p}%, {x}', as: 'Il saldo di {y} quando la merce è pronta.', btn: 'Ordina e paga {t} con Klarna', cart: 'Vai al pagamento<small>anticipo {x} con carta, oppure tutto con Klarna</small>', nota: ' Con Klarna pagate subito l\'intero importo delle porte.', ok: 'Pagamento ricevuto, grazie', okP: 'Le porte sono pagate per intero con Klarna: <b>{t}</b>. Vi abbiamo mandato la conferma via email.', okD: 'Quello che dovete ancora pagare lo versate a Klarna, con le scadenze indicate da Klarna.', ko: 'Il pagamento non è stato completato', koP: 'Il vostro ordine è salvato. Se Klarna non ha approvato la richiesta potete versare solo l\'anticipo con carta, riprovare, oppure scriverci.', b1: 'Anticipo con carta, {x}', b2: 'Tutto con Klarna, {t}' },
    en: { co: ' Or you can pay the full amount now <b>with Klarna</b>.', ant: 'Deposit by card or wallet ({p}%)', tut: 'Or the full amount now with Klarna', come: 'How would you like to pay?', k: 'Klarna: full amount, {t}', ks: 'You see the available options on the Klarna page. Subject to approval by Klarna. Private customers only, delivery in: {c}.', a: 'Credit or debit card, Apple Pay, Google Pay or Revolut Pay: {p}% deposit, {x}', as: 'The balance of {y} when the goods are ready.', btn: 'Order and pay {t} with Klarna', cart: 'Go to payment<small>{x} deposit by card, or the full amount with Klarna</small>', nota: ' With Klarna you pay the full price of the doors now.', ok: 'Payment received, thank you', okP: 'Your doors are paid in full with Klarna: <b>{t}</b>. We have sent you a confirmation by email.', okD: 'Anything still due is paid to Klarna, on the dates Klarna gives you.', ko: 'The payment was not completed', koP: 'Your order is saved. If Klarna did not approve the request you can pay just the deposit by card, try again, or write to us.', b1: 'Deposit by card, {x}', b2: 'Full amount with Klarna, {t}' },
    de: { co: ' Oder Sie bezahlen den vollen Betrag jetzt <b>mit Klarna</b>.', ant: 'Anzahlung mit Karte oder Wallet ({p} %)', tut: 'Oder der volle Betrag jetzt mit Klarna', come: 'Wie möchten Sie bezahlen?', k: 'Klarna: voller Betrag, {t}', ks: 'Die verfügbaren Optionen sehen Sie auf der Seite von Klarna. Klarna entscheidet über die Annahme. Nur Privatkunden, Lieferländer: {c}.', a: 'Kredit- oder Debitkarte, Apple Pay, Google Pay oder Revolut Pay: {p} % Anzahlung, {x}', as: 'Der Rest von {y}, wenn die Ware fertig ist.', btn: 'Bestellen und {t} mit Klarna bezahlen', cart: 'Zur Zahlung<small>{x} Anzahlung mit Karte oder alles mit Klarna</small>', nota: ' Mit Klarna bezahlen Sie sofort den vollen Preis der Türen.', ok: 'Zahlung erhalten, vielen Dank', okP: 'Ihre Türen sind mit Klarna vollständig bezahlt: <b>{t}</b>. Die Bestätigung haben wir Ihnen per E-Mail geschickt.', okD: 'Offene Beträge zahlen Sie an Klarna, zu den von Klarna genannten Terminen.', ko: 'Die Zahlung wurde nicht abgeschlossen', koP: 'Ihre Bestellung ist gespeichert. Hat Klarna nicht zugestimmt, können Sie nur die Anzahlung mit Karte leisten, es erneut versuchen oder uns schreiben.', b1: 'Anzahlung mit Karte, {x}', b2: 'Alles mit Klarna, {t}' },
    fr: { co: ' Ou bien payez tout de suite le montant total <b>avec Klarna</b>.', ant: 'Acompte par carte ou wallet ({p} %)', tut: 'Ou le montant total avec Klarna', come: 'Comment souhaitez-vous payer ?', k: 'Klarna : montant total, {t}', ks: 'Les options disponibles s\'affichent sur la page de Klarna. Sous réserve d\'acceptation par Klarna. Particuliers uniquement, pays de livraison : {c}.', a: 'Carte de crédit ou débit, Apple Pay, Google Pay ou Revolut Pay : acompte de {p} %, {x}', as: 'Le solde de {y} quand la marchandise est prête.', btn: 'Commander et payer {t} avec Klarna', cart: 'Passer au paiement<small>acompte de {x} par carte, ou le total avec Klarna</small>', nota: ' Avec Klarna, vous payez tout de suite le prix total des portes.', ok: 'Paiement reçu, merci', okP: 'Vos portes sont entièrement payées avec Klarna : <b>{t}</b>. Nous vous avons envoyé la confirmation par e-mail.', okD: 'Ce qu\'il vous reste à payer est à verser à Klarna, aux dates indiquées par Klarna.', ko: 'Le paiement n\'a pas abouti', koP: 'Votre commande est enregistrée. Si Klarna n\'a pas accepté la demande, vous pouvez verser seulement l\'acompte par carte, réessayer ou nous écrire.', b1: 'Acompte par carte, {x}', b2: 'Total avec Klarna, {t}' },
    es: { co: ' O puede pagar ahora el importe completo <b>con Klarna</b>.', ant: 'Anticipo con tarjeta o wallet ({p} %)', tut: 'O el importe completo con Klarna', come: '¿Cómo quiere pagar?', k: 'Klarna: importe completo, {t}', ks: 'Las opciones disponibles aparecen en la página de Klarna. Sujeto a la aprobación de Klarna. Solo particulares, países de entrega: {c}.', a: 'Tarjeta de crédito o débito, Apple Pay, Google Pay o Revolut Pay: anticipo del {p} %, {x}', as: 'El resto, {y}, cuando la mercancía esté lista.', btn: 'Pedir y pagar {t} con Klarna', cart: 'Ir al pago<small>anticipo de {x} con tarjeta, o todo con Klarna</small>', nota: ' Con Klarna paga ahora el precio completo de las puertas.', ok: 'Pago recibido, gracias', okP: 'Sus puertas están pagadas por completo con Klarna: <b>{t}</b>. Le hemos enviado la confirmación por correo.', okD: 'Lo que le quede por pagar se abona a Klarna, en las fechas que indique Klarna.', ko: 'El pago no se ha completado', koP: 'Su pedido está guardado. Si Klarna no ha aprobado la solicitud, puede pagar solo el anticipo con tarjeta, volver a intentarlo o escribirnos.', b1: 'Anticipo con tarjeta, {x}', b2: 'Todo con Klarna, {t}' }
  };
  var KX = KLT[LG] || KLT.en;
  var klMax = function () { var z = (S.pag || {}).klarna_paesi; return z && !z.length ? z : null; }; // massimo in € per Paese, dal server
  var klPaesi = function (tot) { var z = klMax(), q = KLP.filter(function (c) { return !z || !tot || tot <= z[c] * 100; }); try { var l = KLT[LG] ? LG : 'en', n = new Intl.DisplayNames([l], { type: 'region' }); return q.map(function (c) { return n.of(c); }).sort(function (a, b) { return a.localeCompare(b, l); }).join(', '); } catch (e) { return q.join(', '); } };
  function klt(k, c) { return KX[k].replace('{p}', (S.pag || {}).anticipo || 50).replace('{t}', c ? EURC.format(c.tot / 100) : '').replace('{x}', c ? EURC.format(c.ant / 100) : '').replace('{y}', c ? EURC.format((c.tot - c.ant) / 100) : '').replace('{c}', k === 'ks' ? klPaesi(c && c.tot) : ''); }
  // solo nelle lingue dei Paesi in cui Klarna accetta euro, e all'estero solo se il server sa già gestirlo (klarna_paesi)
  var klarnaSi = function (tot) {
    var g = S.pag || {}, z = klMax(), cc = { it: 'IT', de: 'DE', fr: 'FR', es: 'ES', nl: 'NL', pt: 'PT', fi: 'FI', el: 'GR' }[LG];
    if (!g.klarna || !(cc || LG === 'en') || (LG !== 'it' && !g.klarna_paesi)) return false;
    return tot <= (!z ? g.klarna_max || 4000 : cc ? z[cc] : Math.max.apply(null, KLP.map(function (c) { return z[c] || 0; }))) * 100;
  };
  var APT = { it: 'Per l\'anticipo, nella pagina di pagamento trovate carta di credito o debito e i servizi disponibili sul vostro dispositivo.', en: 'For the deposit, the payment page shows credit and debit cards and the services available on your device.', de: 'Für die Anzahlung zeigt die Zahlungsseite Kredit- und Debitkarten und die auf Ihrem Gerät verfügbaren Dienste.', fr: 'Pour l\'acompte, la page de paiement affiche les cartes de crédit et de débit et les services disponibles sur votre appareil.', es: 'Para el anticipo, la página de pago muestra las tarjetas de crédito y débito y los servicios disponibles en su dispositivo.' };
  function pgt(k, c) { var g = S.pag || {}; return PG[k].replace('{p}', g.anticipo || 50).replace('{i}', g.iva || 22).replace('{x}', c ? EURC.format(c.ant / 100) : '').replace('{y}', c ? EURC.format((c.tot - c.ant) / 100) : ''); }
  function pagDi(o) { // importi in centesimi, oppure null se non c'è niente da pagare online
    if (!S.pag || !o) return null;
    var porte = o.righe.filter(function (l) { return l.type === 'door'; });
    if (!porte.length) return null;
    var net = porte.reduce(function (a, l) { return a + l.gross - l.amount; }, 0), tot = Math.round(net * (100 + S.pag.iva));
    return { net: net * 100, tot: tot, ant: Math.round(tot * S.pag.anticipo / 100), klarna: klarnaSi(tot), altri: porte.length < o.righe.length };
  }
  function pagRiepilogo(o) {
    var c = pagDi(o); if (!c) return '';
    var r = function (t, v, x) { return '<div class="pa-pr' + (x || '') + '"><span>' + t + '</span><b>' + EURC.format(v / 100) + '</b></div>'; };
    return '<div class="pa-sum pa-pag">' + r(pgt('rp'), c.net) + r(pgt('iva'), c.tot - c.net) + r(pgt('tot'), c.tot) + (c.klarna ? r(klt('ant'), c.ant, ' ora') + r(klt('tut'), c.tot) : r(pgt('ora'), c.ant, ' ora')) + '<small>' + pgt('sped') + (c.altri ? ' ' + pgt('altri') : '') + '</small></div>';
  }
  function bottoniInvio(o) {
    var c = pagDi(o); if (!c) return '<button type="submit" class="s-btn s-btn-p">' + T.invia + '</button>';
    var modi = !c.klarna ? '' : '<p class="pa-sec-t">' + klt('come') + '</p><div class="pa-pick" data-modi>'
      + '<label><input type="radio" name="pmodo" value="klarna"><span>' + (window.PDKlarna ? window.PDKlarna.logo(26) : '') + '<b>' + klt('k', c) + '</b><br>' + klt('ks', c) + '</span></label>'
      + '<label><input type="radio" name="pmodo" value="anticipo" checked><span><b>' + klt('a', c) + '</b><br>' + klt('as', c) + '</span></label></div>'
      + '<div data-kw="' + c.tot + '" hidden></div>';
    var bonus = LG === 'it' ? ' Per la detrazione fiscale serve di norma il bonifico parlante: in quel caso inviate la richiesta senza pagare ora.' : '';
    return modi + '<p class="pa-ap">' + (window.PDKlarna ? window.PDKlarna.apple(26) : '') + '<span>' + (APT[LG] || APT.en) + '</span></p><p class="pa-cond">' + pgt('cond') + bonus + '</p><button type="submit" class="s-btn s-btn-p">' + pgt('paga', c) + '</button><button type="button" class="s-btn s-btn-o" data-nopaga>' + pgt('no') + '</button>';
  }
  function legaModi(f, o) {
    var c = pagDi(o), w = $('[data-kw]', f), b = $('button[type=submit]', f);
    $$('[name=pmodo]', f).forEach(function (x) { x.onchange = function () {
      var k = valori(f).pmodo === 'klarna';
      b.textContent = k ? klt('btn', c) : pgt('paga', c);
      if (w) { w.hidden = !k; if (k && window.PDKlarna) window.PDKlarna.riquadro(w, c.tot, true); }
    }; });
  }
  function legaNoPaga(f) { var b = $('[data-nopaga]', f); if (b) b.onclick = function () { f.dataset.nopaga = '1'; f.onsubmit({ preventDefault: function () {} }); delete f.dataset.nopaga; }; }
  /* chiamata da shop.js ogni volta che si apre il carrello */
  function carrelloPaga(f) {
    quandoPronto(function () {
      var b = $('#s-checkout', f), o = window.PDShop && window.PDShop.ordine(), c = pagDi(o); if (!b || !c) return;
      b.innerHTML = c.klarna ? klt('cart', c) : pgt('cart', c);
      if (c.klarna && window.PDKlarna && !$('.kl-cart', f)) { var k = document.createElement('div'); k.className = 'kl-cart'; b.parentNode.insertBefore(k, b); window.PDKlarna.riquadro(k, c.tot); }
      var n = $('p.s-note', f); if (n) n.textContent = pgt('nota') + (c.altri ? ' ' + pgt('altri') : '') + (c.klarna ? KX.nota : '') + ' ' + pgt('sc');
    });
  }
  /* ritorno da Stripe, o link "Paga l'anticipo" ricevuto via email */
  function ritornoPagamento() {
    var q = new URLSearchParams(location.search), come = q.get('pagamento'), d = { numero: q.get('o') || '', k: q.get('k') || '', come: come };
    if (!come || !d.numero || !d.k) return;
    ['pagamento', 'o', 'k'].forEach(function (x) { q.delete(x); });
    history.replaceState(null, '', location.pathname + (String(q) ? '?' + q : '') + location.hash);
    stileExtra();
    var box = apriFinestra('<p class="pa-sub" role="status">' + PG.att + '</p>'), giro = 0;
    var wa = '<a class="s-btn s-btn-o" target="_blank" rel="noopener" href="https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(d.numero) + '">WhatsApp</a>', chiudi = '<button type="button" class="s-btn s-btn-o" data-chiudi>' + T.cont + '</button>';
    function mostra(tit, testo, bot, ok) {
      box.innerHTML = '<div class="pa-done">' + (ok ? '<div class="ic">' + IC.check + '</div>' : '') + '<h2>' + tit + '</h2><div class="num">' + T.ordN + ' ' + esc(d.numero) + '</div><p class="pa-sub">' + testo + '</p><p class="pa-msg" role="alert"></p><div class="s-btns">' + bot + '</div></div>';
      var x = $('[data-chiudi]', box); if (x) x.onclick = function () { chiudiFinestra(); };
    }
    function svuota() { // solo se il carrello è ancora quello dell'ordine pagato
      var p = ls('pdPag'); if (!p || p.n !== d.numero) return;
      if (p.c === JSON.stringify(carrelloLocale()) && window.PDShop) window.PDShop.svuotaCarrello();
      try { localStorage.removeItem('pdPag'); localStorage.removeItem('pdCoContatto'); } catch (e) {}
    }
    function leggi() {
      api('pagamento', d).then(function (r) {
        if (!r.ok) return mostra(PG.err, PG.errP, wa + chiudi);
        var c = { ant: Math.round(r.importo * 100), tot: Math.round(r.totale * 100) }, kl = r.modo === 'klarna';
        if (r.pag_stato === 'pagato' && kl) { svuota(); return mostra(KX.ok, klt('okP', c) + '</p><p class="pa-sub"><b>' + PG.ok1 + '</b> ' + PG.ok1s + '.<br>' + KX.okD, (S.utente ? '<a class="s-btn s-btn-p" href="' + ACC + '#ordini">' + T.segui + '</a>' : '') + chiudi, 1); }
        if (r.pag_stato === 'pagato') { svuota(); return mostra(PG.ok, pgt('okP', c) + '</p><p class="pa-sub"><b>' + PG.ok1 + '</b> ' + PG.ok1s + '.<br><b>' + pgt('ok2', c) + '</b> ' + PG.ok2s + '.', (S.utente ? '<a class="s-btn s-btn-p" href="' + ACC + '#ordini">' + T.segui + '</a>' : '') + chiudi, 1); }
        if (r.pag_stato === 'elaborazione') { svuota(); return mostra(PG.el, PG.elP, wa + chiudi); }
        if (/^rimborsato/.test(r.pag_stato)) return mostra(PG.rim, PG.rimP, wa + chiudi);
        if (come === 'ok' && giro++ < 2) return setTimeout(leggi, 2500);
        var ant = { ant: Math.round(c.tot * ((S.pag || {}).anticipo || 50) / 100) }, kOk = r.klarna_ok && klarnaSi(c.tot); ant.tot = c.tot;
        mostra(kl ? KX.ko : PG.ko, kl ? KX.koP : PG.koP,
          '<button type="button" class="s-btn s-btn-p" data-paga="anticipo">' + (kOk ? klt('b1', ant) : pgt('rip', ant)) + '</button>' + (kOk ? '<button type="button" class="s-btn s-btn-o" data-paga="klarna">' + klt('b2', ant) + '</button>' : '') + wa);
        $$('[data-paga]', box).forEach(function (b) { b.onclick = function () { b.disabled = true; api('paga_ora', Object.assign({ modo: b.dataset.paga }, d)).then(function (x) { if (x.ok && x.url) { location.href = x.url; return; } b.disabled = false; if (x.ok) return leggi(); $('.pa-msg', box).textContent = x.errore; }); }; });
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
  function campiIndirizzo(pref) {
    return '<div class="pa-g">' + campo(pref + 'via', T.via, { ac: 'street-address', w: 1, req: 1 }) + campo(pref + 'cap', T.cap, { ac: 'postal-code', im: 'numeric', max: 12, req: 1 })
      + campo(pref + 'citta', T.citta, { ac: 'address-level2', req: 1, max: 120 }) + campo(pref + 'provincia', T.prov, { ac: 'address-level1', max: 80, ph: T.provPh })
      + campo(pref + 'paese', T.paese, { ac: 'country-name', v: T.paeseV, max: 80, req: COL !== 'it' ? 1 : 0 }) + '</div>';
  }
  function checkout() {
    var o = window.PDShop && window.PDShop.ordine ? window.PDShop.ordine() : null;
    if (!o || !o.righe.length) return;
    window.pdEvento && window.pdEvento('checkout', o.righe.length + ' prodotti · ' + Math.round(o.tot || 0) + ' €');
    window.PDShop.chiudiCarrello && window.PDShop.chiudiCarrello();
    stileExtra();
    var testa = function () { return '<h2>' + T.coT + '</h2><p class="pa-sub" style="margin:0">' + (pagDi(o) ? pgt('intro') + (pagDi(o).klarna ? KX.co : '') : T.coI) + '</p>' + riepilogoHTML(o); };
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
      + '<div class="pa-g">' + campo('email', 'Email', { type: 'email', v: prima.email, ac: 'email', req: 1 }) + campo('telefono', esc(TC.tel), { type: 'tel', v: prima.telefono, ac: 'tel', im: 'tel', req: 1, max: 40 }) + '</div>'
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
    var kl = pg && pg.klarna && valori(f).pmodo === 'klarna';
    if (pg) { d.paga = true; d.modo = kl ? 'klarna' : 'anticipo'; d.atteso = kl ? pg.tot : pg.ant; }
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
      if (r.ok && !r.numero) r = { ok: false, errore: 'L\'ordine non è stato registrato. Riprovate, oppure inviatelo su WhatsApp dal carrello.' };
      if (!r.ok && ['email', 'nome', 'cognome', 'telefono', 'privacy'].indexOf(r.campo) >= 0 && !$('[name="' + r.campo + '"]', f) && CO) { // accesso scaduto: il server non riconosce più il cliente
        S.utente = null; tokenSalva(''); aggiornaHeader();
        checkoutOspite(c, CO);
        var m0 = $('.pa-msg', c); if (m0) m0.textContent = 'Il vostro accesso è scaduto: accedete di nuovo (link "Accedi" qui sopra) oppure inserite i vostri dati. Il carrello è salvato.';
        return;
      }
      if (!r.ok && kl && LG !== 'it' && /^Klarna vale solo/.test(r.errore || '')) r.errore = klt('ks', pg); // Paese non servito da Klarna, detto nella lingua del cliente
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
        + '<p class="pa-sub">' + T.okP + (r.account_creato ? '<br><b>Il vostro account è pronto:</b> confermate l\'email dal messaggio che vi abbiamo inviato.' : '') + (r.account_esistente ? '<br>Con questa email esiste già un account: accedete per ritrovare ordini, carrello e preferiti.' : '') + (r.pag_no ? '<br><b>' + (r.pag_no === 'paese' ? PG.npaese : PG.nerr) + '</b>' : '') + '</p>'
        + '<ol class="pa-steps"><li><b>' + T.st1 + '</b><span>' + T.st1s + '</span></li>' + T.steps + '</ol>'
        + '<p class="pa-g">' + T.dom + ' <a href="https://wa.me/393884706887" target="_blank" rel="noopener">WhatsApp</a> ' + T.o + ' <a href="tel:+393884706887">+39 388 470 6887</a>.</p>'
        + '<p class="pa-g">' + T.gar + '</p>'
        + '<div class="s-btns">' + (S.utente ? '<a class="s-btn s-btn-p" href="' + ACC + '#ordini">' + T.segui + '</a>' : '') + '<button type="button" class="s-btn s-btn-o" data-chiudi>' + T.cont + '</button></div></div>';
      $('[data-chiudi]', box).onclick = function () { chiudiFinestra(); };
    });
  }

  /* ---------------- pagina "Il mio account" ---------------- */
  var PROD = null;
  function prodotti() { return PROD ? Promise.resolve(PROD) : fetch('/shop/data/products.json').then(function (r) { return r.json(); }).then(function (j) { PROD = j.products || []; return PROD; }).catch(function () { return []; }); }
  var VOCI = [['panoramica', 'Panoramica', IC.home], ['ordini', 'I miei ordini', IC.box], ['indirizzi', 'Indirizzi', IC.pin], ['preferiti', 'Preferiti', IC.heart], ['dati', 'Dati personali', IC.id], ['sicurezza', 'Password e privacy', IC.lock]];
  var APP = null;
  function paginaAccount() {
    APP = $('#pa-app'); if (!APP) return;
    var q = new URLSearchParams(location.search);
    if (q.get('verifica')) { APP.innerHTML = '<div class="pa-auth"><p class="pa-sub">Conferma in corso…</p></div>'; return api('verifica', { token: q.get('verifica') }).then(function (r) {
      history.replaceState(null, '', ACC + '#panoramica');
      if (r.ok && S.utente) S.utente.verificato = true;
      vista(r.ok ? 'Email confermata. Grazie!' : r.errore, !r.ok); }); }
    if (q.get('reset')) return reimposta(q.get('reset'));
    quandoPronto(function () { vista(); });
    addEventListener('hashchange', function () { vista(); });
  }
  function vista(avviso, errato) {
    var h = (location.hash || '').slice(1);
    if (!S.utente) {
      if (S.offline) { APP.innerHTML = '<div class="pa-auth"><span class="pa-k">Il mio account</span><h1 class="pa-h1">Area clienti momentaneamente non raggiungibile</h1><p class="pa-sub">Riprovate tra qualche minuto. Intanto potete ordinare dal carrello via WhatsApp o email.</p><a class="s-btn s-btn-p" href="/shop/">Torna allo shop</a></div>'; return; }
      return h === 'registrati' ? registrati() : h === 'recupera' ? (function () { accesso(); moduloRecupero($('.pa-card', APP), function () { location.hash = 'accedi'; accesso(); }); })() : accesso(avviso, errato);
    }
    if (!VOCI.some(function (v) { return v[0] === h; })) h = 'panoramica';
    APP.innerHTML = '<div class="pa-dash"><nav class="pa-side" aria-label="Il mio account"><div class="pa-me"><b>' + esc(S.utente.nome + ' ' + S.utente.cognome) + '</b><small>' + esc(S.utente.email) + '</small></div>'
      + VOCI.map(function (v) { return '<a class="pa-nav" href="#' + v[0] + '"' + (v[0] === h ? ' aria-current="page"' : '') + '>' + v[2] + v[1] + (v[0] === 'ordini' && S.n_ordini ? '<i>' + S.n_ordini + '</i>' : v[0] === 'preferiti' && preferitiLocali().length ? '<i>' + preferitiLocali().length + '</i>' : '') + '</a>'; }).join('')
      + '<button type="button" class="pa-nav" data-esci>' + IC.out + 'Esci</button></nav><section class="pa-main" id="pa-main"></section></div>';
    $('[data-esci]', APP).onclick = esci;
    var main = $('#pa-main', APP);
    var banner = (avviso ? '<div class="pa-banner" style="' + (errato ? '' : 'background:#e9f6ee;border-color:#bfe2cb;color:#1e6b38') + '">' + esc(avviso) + '</div>' : '')
      + (!S.utente.verificato ? '<div class="pa-banner"><span>Confermate la vostra email: vi abbiamo mandato un link a <b>' + esc(S.utente.email) + '</b>.</span><button type="button" class="pa-link" data-reinvia>Inviala di nuovo</button></div>' : '');
    ({ panoramica: vPanoramica, ordini: vOrdini, indirizzi: vIndirizzi, preferiti: vPreferiti, dati: vDati, sicurezza: vSicurezza })[h](main, banner);
    var ri = $('[data-reinvia]', main);
    if (ri) ri.onclick = function () { ri.disabled = true; api('reinvia_verifica').then(function (r) { ri.outerHTML = '<span>' + (r.ok ? 'Inviata ✓' : esc(r.errore)) + '</span>'; }); };
    if (window.scrollY > 300) scrollTo({ top: 0 });
  }
  function accesso(avviso, errato) {
    APP.innerHTML = '<div class="pa-auth"><span class="pa-k">Il mio account</span><h1 class="pa-h1">Bentornati</h1><p class="pa-sub">Accedete per ritrovare ordini, carrello, preferiti e indirizzi su ogni dispositivo.</p>'
      + (avviso ? '<div class="pa-banner"' + (errato ? '' : ' style="background:#e9f6ee;border-color:#bfe2cb;color:#1e6b38"') + '>' + esc(avviso) + '</div>' : '')
      + '<div class="pa-card"></div><p class="pa-alt">Non avete un account? <a class="pa-link" href="#registrati">Registratevi</a></p></div>';
    moduloAccesso($('.pa-card', APP), function () { location.hash = 'panoramica'; vista(); });
  }
  function registrati() {
    APP.innerHTML = '<div class="pa-auth wide"><span class="pa-k">Nuovo account</span><h1 class="pa-h1">Create il vostro account</h1><p class="pa-sub">Gratis, in un minuto.</p>'
      + '<ul class="pa-perks"><li><b>Ordini in un clic</b>Dati e indirizzi già pronti</li><li><b>Su ogni dispositivo</b>Carrello e preferiti sempre con voi</li><li><b>Stato dell\'ordine</b>Seguite la produzione fino alla consegna</li></ul>'
      + '<div class="pa-card"><form class="pa-f" novalidate>' + anagraficaHTML(null, true) + campo('password', 'Password (almeno 8 caratteri)', { type: 'password', ac: 'new-password' })
      + '<label class="pa-chk"><input type="checkbox" name="newsletter"> Voglio la newsletter e il codice di benvenuto da ' + '10% sullo shop</label>'
      + '<label class="pa-chk"><input type="checkbox" name="privacy" required> Ho letto l\'<a href="/privacy/" target="_blank">informativa privacy</a> e acconsento al trattamento dei miei dati per gestire l\'account.</label>'
      + '<input name="sito_web" class="pa-trap" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">Crea il mio account</button></form></div>'
      + '<p class="pa-alt">Avete già un account? <a class="pa-link" href="#accedi">Accedete</a></p></div>';
    var f = $('form', APP); legaModulo(f);
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return;
      var v = valori(f); attendi(f, true);
      api('registra', Object.assign(v, { carrello: carrelloLocale(), preferiti: preferitiLocali() })).then(function (r) {
        attendi(f, false); if (!r.ok) return erroreModulo(f, r);
        applica(r, true);
        window.pdEvento && window.pdEvento('registrazione', 'nuovo account' + (v.zona ? ' · ' + v.zona : ''));
        if (v.newsletter) { var N = window.PDShop && window.PDShop.offerta ? window.PDShop.offerta() : null; if (N && N.code) ls('pdCode', N.code); }
        location.hash = 'panoramica'; vista('Account creato. Benvenuti, ' + r.utente.nome + '!');
      });
    };
  }
  function reimposta(token) {
    APP.innerHTML = '<div class="pa-auth"><span class="pa-k">Nuova password</span><h1 class="pa-h1">Scegliete una nuova password</h1><div class="pa-card"><form class="pa-f" novalidate>'
      + campo('password', 'Nuova password (almeno 8 caratteri)', { type: 'password', ac: 'new-password' }) + '<p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">Salva e accedi</button></form></div></div>';
    var f = $('form', APP); legaModulo(f);
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return; attendi(f, true);
      api('reimposta', { token: token, password: valori(f).password }).then(function (r) {
        attendi(f, false); if (!r.ok) return erroreModulo(f, r);
        applica(r, true); history.replaceState(null, '', ACC + '#panoramica'); S.pronto = true; vista('Password aggiornata.');
      });
    };
  }
  function esci() { api('esci').then(function () { S.utente = null; ls('pdShopCart2', []); ls('pdShopFav', []); shopReload(); aggiornaHeader(); location.hash = 'accedi'; vista(); }); }

  function vPanoramica(m, banner) {
    var nc = carrelloLocale().reduce(function (a, l) { return a + (l.qty || 1); }, 0);
    m.innerHTML = banner + '<h2>Ciao ' + esc(S.utente.nome) + '</h2><p class="pa-sub">Cliente dal ' + dataIt(S.utente.creato) + '.</p>'
      + '<div class="pa-tiles"><a class="pa-tile" href="#ordini"><b>' + S.n_ordini + '</b><span>' + (S.n_ordini === 1 ? 'Ordine' : 'Ordini') + '</span></a>'
      + '<button type="button" class="pa-tile" data-cart><b>' + nc + '</b><span>Nel carrello</span></button><a class="pa-tile" href="#preferiti"><b>' + preferitiLocali().length + '</b><span>Preferiti</span></a></div><div data-ultimo></div>';
    $('[data-cart]', m).onclick = function () { if (window.PDShop && window.PDShop.apriCarrello) window.PDShop.apriCarrello(); else location.href = '/shop/'; };
    if (S.n_ordini) api('ordini').then(function (r) { if (r.ok && r.ordini.length) { var u = $('[data-ultimo]', m); if (u) { u.innerHTML = '<h3 class="pa-sec-t" style="margin:0 0 12px">Ultimo ordine</h3>'; u.appendChild(schedaOrdine(r.ordini[0], r.stati, false)); } } });
    else $('[data-ultimo]', m).innerHTML = '<div class="pa-empty">Non avete ancora inviato richieste d\'ordine.<br><a class="s-btn s-btn-p" href="/shop/">Scopri lo shop</a></div>';
  }
  function schedaOrdine(o, stati, aperto) {
    var d = document.createElement('details'); d.className = 'pa-ord'; d.open = !!aperto;
    var seq = ['ricevuto', 'confermato', 'produzione', 'spedito', 'consegnato'], pos = seq.indexOf(o.stato);
    var ind = o.indirizzo;
    d.innerHTML = '<summary><div><b>' + esc(o.numero) + '</b><small>' + dataIt(o.creato, true) + ' · ' + (function (n) { return n + (n === 1 ? ' pezzo' : ' pezzi'); })(o.righe.reduce(function (a, l) { return a + l.qty; }, 0)) + '</small></div>'
      + '<span class="pa-st ' + esc(o.stato) + '">' + esc(o.stato_nome || stati[o.stato] || o.stato) + '</span><span class="pa-tot">' + eur(o.totale) + '</span></summary>'
      + '<div class="pa-ord-b">' + (o.stato !== 'annullato' ? '<div class="pa-steps">' + seq.map(function (s, i) { return '<span class="' + (i <= pos ? 'on' : '') + '">' + esc(stati[s]) + '</span>'; }).join('') + '</div>' : '')
      + o.righe.map(function (l) { return '<div class="pa-line"><img src="' + esc(l.img || l.remote || '/pandoora_logo.webp') + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'"><div><b>' + l.qty + ' × ' + esc(l.name) + '</b><small>' + esc(l.sum) + (l.perc ? ' · −' + l.perc + '% ' + esc(l.why) : '') + (l.iva === 'escl' ? ' · IVA esclusa' : '') + '</small></div><b class="p">' + eur(l.gross - l.amount) + '</b></div>'; }).join('')
      + '<div class="pa-sums"><span>Subtotale ' + eur(o.subtotale) + '</span>' + (+o.sconto ? '<span style="color:var(--ok)">Sconti −' + eur(o.sconto) + (o.codice ? ' (codice ' + esc(o.codice) + ')' : '') + '</span>' : '') + '<b>Totale indicativo ' + eur(o.totale) + '</b></div>'
      + (o.pag_stato ? '<p style="font-size:14px;margin:14px 0 0"><b>' + (o.pag_modo === 'klarna' && o.pag_stato === 'pagato' ? 'Porte pagate per intero con Klarna' : { pagato: 'Anticipo pagato online', elaborazione: 'Anticipo in elaborazione', rimborsato: 'Anticipo rimborsato', rimborsato_parte: 'Anticipo rimborsato in parte' }[o.pag_stato] || 'Anticipo non ancora pagato') + ':</b> ' + eur(o.pag_importo) + ' su ' + eur(o.pag_totale) + ' (porte, IVA inclusa). Spedizione a parte.</p>' : '')
      + (ind ? '<p style="font-size:14px;margin:14px 0 0"><b>Consegna:</b> ' + esc(ind.nome || '') + ', ' + indirizzoBreve(ind) + '</p>' : '')
      + (o.note ? '<p style="font-size:14px;margin:6px 0 0;color:var(--ink2)"><b>Note:</b> ' + esc(o.note) + '</p>' : '')
      + (o.storia && o.storia.length ? '<ul class="pa-hist">' + o.storia.map(function (s) { return '<li><time>' + dataIt(s.ts, true) + '</time><b>' + esc(stati[s.stato] || s.stato) + '</b>' + (s.nota ? ' — ' + esc(s.nota) : '') + '</li>'; }).join('') + '</ul>' : '')
      + '<div class="s-btns" style="margin-top:14px"><button type="button" class="s-btn s-btn-o" data-riordina style="height:42px">Ordina di nuovo</button></div></div>';
    $('[data-riordina]', d).onclick = function () {
      var car = carrelloLocale();
      o.righe.forEach(function (l) { var ex = car.find(function (x) { return x.key === l.key; }); if (ex) ex.qty = Math.min(99, ex.qty + l.qty); else car.push({ key: l.key, id: l.id, type: l.type, name: l.name, img: l.img, remote: l.remote, sum: l.sum, unit: l.unit, iva: l.iva, qty: l.qty, bundle: '', bdisc: 0, bname: '' }); });
      ls('pdShopCart2', car); cambiato('pdShopCart2'); shopReload();
      this.textContent = 'Aggiunto al carrello ✓';
      if (window.PDShop && window.PDShop.apriCarrello) window.PDShop.apriCarrello();
    };
    return d;
  }
  function vOrdini(m, banner) {
    m.innerHTML = banner + '<h2>I miei ordini</h2><p class="pa-sub">Le richieste inviate dal carrello e il loro stato, aggiornato da noi passo per passo.</p><div data-l><p class="pa-sub">Caricamento…</p></div>';
    api('ordini').then(function (r) {
      var l = $('[data-l]', m); if (!l) return;
      if (!r.ok) { l.innerHTML = '<div class="pa-empty">' + esc(r.errore) + '</div>'; return; }
      if (!r.ordini.length) { l.innerHTML = '<div class="pa-empty">Nessun ordine per ora.<br><a class="s-btn s-btn-p" href="/shop/">Vai allo shop</a></div>'; return; }
      l.innerHTML = ''; r.ordini.forEach(function (o, i) { l.appendChild(schedaOrdine(o, r.stati, i === 0)); });
    });
  }
  function vIndirizzi(m, banner) {
    m.innerHTML = banner + '<h2>Indirizzi</h2><p class="pa-sub">Gli indirizzi di consegna che potete scegliere quando inviate un ordine.</p><div class="pa-addrs">'
      + S.indirizzi.map(function (i) {
        return '<div class="pa-addr' + (i.predefinito ? ' def' : '') + '"><span class="t">' + esc(i.etichetta || 'Indirizzo') + (i.predefinito ? ' · predefinito' : '') + '</span><b>' + esc(i.nome) + '</b>' + (i.azienda ? '<br>' + esc(i.azienda) : '')
          + '<br>' + esc(i.via) + '<br>' + esc(i.cap + ' ' + i.citta) + (i.provincia ? ' (' + esc(i.provincia) + ')' : '') + '<br>' + esc(i.paese) + (i.telefono ? '<br>Tel. ' + esc(i.telefono) : '')
          + '<div class="a"><button type="button" class="pa-link" data-mod="' + i.id + '">Modifica</button>' + (i.predefinito ? '' : '<button type="button" class="pa-link" data-def="' + i.id + '">Rendi predefinito</button>') + '<button type="button" class="pa-link" data-del="' + i.id + '">Elimina</button></div></div>';
      }).join('') + '<button type="button" class="pa-add" data-mod="0">' + IC.plus + 'Aggiungi indirizzo</button></div>';
    $$('[data-mod]', m).forEach(function (b) { b.onclick = function () { modificaIndirizzo(S.indirizzi.find(function (x) { return x.id === +b.dataset.mod; }) || null); }; });
    $$('[data-def]', m).forEach(function (b) { b.onclick = function () { var i = S.indirizzi.find(function (x) { return x.id === +b.dataset.def; }); api('indirizzo', Object.assign({}, i, { predefinito: true })).then(function (r) { if (r.ok) { S.indirizzi = r.indirizzi; vista(); } }); }; });
    $$('[data-del]', m).forEach(function (b) { b.onclick = function () { if (!confirm('Eliminare questo indirizzo?')) return; api('indirizzo_elimina', { id: +b.dataset.del }).then(function (r) { if (r.ok) { S.indirizzi = r.indirizzi; vista(); } }); }; });
  }
  function modificaIndirizzo(i) {
    i = i || { paese: 'Italia', nome: S.utente.nome + ' ' + S.utente.cognome, telefono: S.utente.telefono };
    var box = apriFinestra('<h2>' + (i.id ? 'Modifica indirizzo' : 'Nuovo indirizzo') + '</h2><form class="pa-f" novalidate style="margin-top:16px"><div class="pa-g">'
      + campo('etichetta', 'Nome dell\'indirizzo', { v: i.etichetta, ph: 'es. Casa, Ufficio, Cantiere', max: 60 }) + campo('nome', 'Destinatario', { v: i.nome, req: 1, max: 120 })
      + campo('azienda', 'Azienda (facoltativo)', { v: i.azienda, w: 1, max: 160 }) + campo('via', 'Via e numero civico', { v: i.via, w: 1, req: 1, ac: 'street-address' })
      + campo('cap', 'CAP', { v: i.cap, req: 1, max: 12, im: 'numeric' }) + campo('citta', 'Città', { v: i.citta, req: 1, max: 120 })
      + campo('provincia', 'Provincia', { v: i.provincia, max: 80, ph: 'es. TV' }) + campo('paese', 'Paese', { v: i.paese, max: 80 })
      + campo('telefono', 'Telefono per la consegna', { v: i.telefono, type: 'tel', w: 1, max: 40 }) + campo('note', 'Note per il corriere', { v: i.note, type: 'textarea', w: 1, max: 600, ph: 'Piano, citofono, orari…' }) + '</div>'
      + '<label class="pa-chk"><input type="checkbox" name="predefinito"' + (i.predefinito || !S.indirizzi.length ? ' checked' : '') + '> Indirizzo predefinito</label>'
      + '<p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">Salva indirizzo</button></form>');
    var f = $('form', box); legaModulo(f);
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return; attendi(f, true);
      api('indirizzo', Object.assign(valori(f), { id: i.id || 0 })).then(function (r) { attendi(f, false); if (!r.ok) return erroreModulo(f, r); S.indirizzi = r.indirizzi; chiudiFinestra(); vista(); });
    };
  }
  function vPreferiti(m, banner) {
    m.innerHTML = banner + '<h2>Preferiti</h2><p class="pa-sub">I prodotti che avete salvato con il cuore, su qualsiasi dispositivo.</p><div data-l></div>';
    prodotti().then(function (P) {
      var l = $('[data-l]', m); if (!l) return;
      var ids = preferitiLocali(), list = ids.map(function (id) { return P.find(function (p) { return p.id === id; }); }).filter(Boolean);
      if (!list.length) { l.innerHTML = '<div class="pa-empty">Non avete ancora salvato prodotti. Toccate il cuore su una scheda per ritrovarla qui.<br><a class="s-btn s-btn-p" href="/shop/">Scopri lo shop</a></div>'; return; }
      l.innerHTML = '<div class="pa-favs">' + list.map(function (p) {
        return '<a class="pa-fav" href="/shop/' + esc(p.cat) + '/' + esc(p.id) + '/">' + (p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : '<img src="/pandoora_logo.webp" alt="">') + '<b>' + esc(p.name) + '</b><small>' + esc(p.desc || '') + '</small><button type="button" data-tog="' + esc(p.id) + '" aria-label="Togli dai preferiti">' + IC.heart + '</button></a>';
      }).join('') + '</div>';
      $$('[data-tog]', l).forEach(function (b) { b.onclick = function (e) { e.preventDefault(); ls('pdShopFav', preferitiLocali().filter(function (x) { return x !== b.dataset.tog; })); cambiato('pdShopFav'); shopReload(); vista(); }; });
    });
  }
  function vDati(m, banner) {
    var u = S.utente;
    m.innerHTML = banner + '<h2>Dati personali</h2><p class="pa-sub">Li usiamo per i vostri ordini e, se siete un\'azienda, per la fattura.</p><div class="pa-card"><form class="pa-f" novalidate>' + anagraficaHTML(u, false)
      + '<label class="pa-chk"><input type="checkbox" name="newsletter"' + (u.newsletter ? ' checked' : '') + '> Ricevo la newsletter con offerte e novità</label><p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p">Salva le modifiche</button></form></div>'
      + '<div class="pa-sec"><h3>Email di accesso</h3><p class="pa-sub" style="margin:0 0 12px">Attuale: <b>' + esc(u.email) + '</b></p><form class="pa-f" novalidate data-email><div class="pa-g">' + campo('email', 'Nuova email', { type: 'email', req: 1 }) + campo('password', 'Password attuale', { type: 'password' }) + '</div><p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-o" style="width:auto">Cambia email</button></form></div>';
    var f = $('form', m); legaModulo(f);
    f.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(f)) return; attendi(f, true);
      api('profilo', valori(f)).then(function (r) { attendi(f, false); if (!r.ok) return erroreModulo(f, r); applica(r, false); var x = $('.pa-msg', f); x.className = 'pa-msg ok'; x.textContent = 'Salvato ✓'; });
    };
    var fe = $('[data-email]', m); legaModulo(fe);
    fe.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(fe)) return; attendi(fe, true);
      api('email', valori(fe)).then(function (r) { attendi(fe, false); if (!r.ok) return erroreModulo(fe, r); applica(r, false); vista('Email aggiornata: confermatela dal link che vi abbiamo mandato.'); });
    };
  }
  function vSicurezza(m, banner) {
    m.innerHTML = banner + '<h2>Password e privacy</h2><p class="pa-sub">Cambiate la password, scaricate i vostri dati o eliminate l\'account.</p>'
      + '<div class="pa-card"><form class="pa-f" novalidate data-pw><h3 style="margin:0;font:800 16px var(--body)">Cambia password</h3><div class="pa-g">' + campo('attuale', 'Password attuale', { type: 'password' }) + campo('nuova', 'Nuova password', { type: 'password', ac: 'new-password' }) + '</div>'
      + '<p class="pa-msg" role="alert"></p><button type="submit" class="s-btn s-btn-p" style="width:auto">Aggiorna password</button></form></div>'
      + '<div class="pa-sec"><h3>I miei dati</h3><p class="pa-sub" style="margin:0 0 12px">Scaricate in un file tutti i dati che conserviamo su di voi: profilo, indirizzi, preferiti, carrello, ordini.</p><button type="button" class="s-btn s-btn-o" data-exp style="height:44px">Scarica i miei dati</button></div>'
      + '<div class="pa-danger"><h3>Elimina account</h3><p class="pa-sub" style="margin:0 0 12px">Cancelliamo profilo, indirizzi, preferiti e carrello. Le richieste d\'ordine già inviate restano nel nostro archivio per gli obblighi di legge.</p>'
      + '<form class="pa-f" novalidate data-del><div class="pa-g">' + campo('password', 'Password per confermare', { type: 'password' }) + '</div><p class="pa-msg" role="alert"></p><button type="submit" class="pa-btn-d">Elimina definitivamente il mio account</button></form></div>';
    var fp = $('[data-pw]', m); legaModulo(fp);
    fp.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(fp)) return; attendi(fp, true);
      api('password', valori(fp)).then(function (r) { attendi(fp, false); if (!r.ok) return erroreModulo(fp, r); fp.reset(); var x = $('.pa-msg', fp); x.className = 'pa-msg ok'; x.textContent = 'Password aggiornata ✓ Siete stati scollegati dagli altri dispositivi.'; });
    };
    $('[data-exp]', m).onclick = function () {
      api('esporta').then(function (r) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(r, null, 2)], { type: 'application/json' })); a.download = 'i-miei-dati-pandoora.json'; document.body.appendChild(a); a.click(); a.remove(); });
    };
    var fd = $('[data-del]', m); legaModulo(fd);
    fd.onsubmit = function (e) {
      e.preventDefault(); if (!controllaPrima(fd)) return;
      if (!confirm('Eliminare definitivamente il vostro account? L\'operazione non si può annullare.')) return;
      attendi(fd, true);
      api('elimina', valori(fd)).then(function (r) { attendi(fd, false); if (!r.ok) return erroreModulo(fd, r); S.utente = null; ls('pdShopCart2', []); ls('pdShopFav', []); shopReload(); aggiornaHeader(); APP.innerHTML = '<div class="pa-auth"><h1 class="pa-h1">Account eliminato</h1><p class="pa-sub">I vostri dati sono stati cancellati. Grazie per essere stati con noi.</p><a class="s-btn s-btn-p" href="/shop/">Torna allo shop</a></div>'; });
    };
  }

  /* ---------------- interfaccia pubblica per shop.js ---------------- */
  window.PDA = {
    cambiato: cambiato,
    checkout: checkout,
    carrello: carrelloPaga,
    utente: function () { return S.utente; },
    pronto: quandoPronto
  };
  function init() {
    aggiornaHeader();
    avvio();
    if (document.body && document.body.dataset.page === 'account') paginaAccount();
    ritornoPagamento();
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
