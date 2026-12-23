/* Pan.door.a — "Hai trovato quello che cercavi?" (23/12/2026). Domanda facoltativa in fondo alle pagine di porte e pannelli:
   nessuna finestra che si apre, niente che copre la pagina. Le risposte arrivano nella private_area, scheda Centro. */
(function () {
  if (window.__pdVo) return; window.__pdVo = 1;
  var D = document, LG = String(D.documentElement.lang || 'it').slice(0, 2).toLowerCase();
  var T = {
    it: ['Hai trovato quello che cercavi?', 'Sì', 'Non del tutto', 'Che cosa manca?', ['Il prezzo', 'Le misure', 'Le foto', 'I tempi', 'Il prodotto che cerco', 'Altro'], 'Vuoi dirci di più? (facoltativo, senza dati personali)', 'Invia', 'Grazie, ci aiuta a migliorare.', 'Preferisco parlarne: richiamatemi'],
    en: ['Did you find what you were looking for?', 'Yes', 'Not quite', 'What is missing?', ['The price', 'The sizes', 'Photos', 'Lead times', 'The product I need', 'Something else'], 'Would you like to tell us more? (optional, no personal data)', 'Send', 'Thank you, this helps us improve.', 'I would rather talk: call me back'],
    de: ['Haben Sie gefunden, was Sie suchen?', 'Ja', 'Nicht ganz', 'Was fehlt?', ['Der Preis', 'Die Maße', 'Fotos', 'Lieferzeiten', 'Das gesuchte Produkt', 'Etwas anderes'], 'Möchten Sie mehr dazu sagen? (freiwillig, ohne persönliche Daten)', 'Senden', 'Danke, das hilft uns weiter.', 'Lieber persönlich: bitte zurückrufen'],
    fr: ['Avez-vous trouvé ce que vous cherchiez ?', 'Oui', 'Pas tout à fait', 'Que manque-t-il ?', ['Le prix', 'Les dimensions', 'Des photos', 'Les délais', 'Le produit que je cherche', 'Autre chose'], 'Souhaitez-vous préciser ? (facultatif, sans données personnelles)', 'Envoyer', 'Merci, cela nous aide à progresser.', 'Je préfère en parler : rappelez-moi'],
    es: ['¿Has encontrado lo que buscabas?', 'Sí', 'No del todo', '¿Qué falta?', ['El precio', 'Las medidas', 'Fotos', 'Los plazos', 'El producto que busco', 'Otra cosa'], '¿Quieres contarnos más? (opcional, sin datos personales)', 'Enviar', 'Gracias, nos ayuda a mejorar.', 'Prefiero hablarlo: llamadme'],
    hr: ['Jeste li pronašli što ste tražili?', 'Da', 'Ne sasvim', 'Što nedostaje?', ['Cijena', 'Mjere', 'Fotografije', 'Rokovi', 'Proizvod koji tražim', 'Nešto drugo'], 'Želite li reći više? (neobavezno, bez osobnih podataka)', 'Pošalji', 'Hvala, to nam pomaže da budemo bolji.', 'Radije bih razgovarao: nazovite me']
  }[LG];
  var MOT = ['prezzo', 'misure', 'foto', 'tempi', 'prodotto', 'altro'];
  /* chi ha escluso il browser dalle statistiche (e lo staff) non la vede: la risposta non partirebbe. Per vederla: ?voce=prova in fondo all'indirizzo */
  var prova = /[?&]voce=prova/.test(location.search); if (!T || (!window.pdEvento && !prova)) return; try { if (sessionStorage.getItem('pdVo') && !prova) return; } catch (e) {}
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var manda = function (x) { if (window.pdEvento) window.pdEvento('voce', x); try { sessionStorage.setItem('pdVo', '1'); } catch (e) {} };
  function via() {
    var m = D.querySelector('main') || D.querySelector('footer'), upd = D.querySelector('main .pd-upd'); if (!m || D.querySelector('.pd-voce')) return;
    var st = D.createElement('style'); st.textContent = '.pd-voce{max-width:1180px;margin:34px auto 10px;padding:0 20px}.pd-voce>div{border:1px solid #d5dbe6;border-radius:16px;background:#f7f9fc;color:#1b2433;padding:18px 20px;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center}.pd-voce p{margin:0;font-weight:600;font-size:17px;flex:1 1 260px}.pd-voce button{min-height:44px;padding:9px 18px;border:1px solid #8b95a9;border-radius:999px;background:#fff;color:#1b2433;font:inherit;font-size:15.5px;cursor:pointer}.pd-voce button:hover{border-color:#1f3f8f}.pd-voce button[aria-pressed=true],.pd-voce .pv-i{background:#1f3f8f;border-color:#1f3f8f;color:#fff}.pd-voce .pv-m{display:flex;flex-wrap:wrap;gap:8px;flex:1 1 100%}.pd-voce label{flex:1 1 100%;display:grid;gap:6px;font-size:14.5px}.pd-voce textarea{min-height:74px;padding:10px 12px;border:1px solid #8b95a9;border-radius:10px;font:inherit;font-size:16px;color:#1b2433;background:#fff}'; D.head.appendChild(st);
    var s = D.createElement('section'); s.className = 'pd-voce'; s.setAttribute('aria-label', T[0]);
    s.innerHTML = '<div><p>' + esc(T[0]) + '</p><button type="button" data-r="si">' + esc(T[1]) + '</button><button type="button" data-r="no">' + esc(T[2]) + '</button></div>';
    if (upd && upd.parentNode === m) m.insertBefore(s, upd); else if (m.tagName === 'MAIN') m.appendChild(s); else m.parentNode.insertBefore(s, m);
    var box = s.firstChild, scelti = {}, grazie = function (t) { box.innerHTML = '<p role="status" tabindex="-1">' + esc(t) + '</p>' + (window.pdRichiamo ? '<button type="button" data-rc>' + esc(window.pdRcTxt || T[8]) + '</button>' : ''); box.firstChild.focus({ preventScroll: true }); };
    s.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.r === 'si') { manda('sì'); grazie(T[7]); return; }
      if (b.dataset.r === 'no') {
        manda('no'); box.innerHTML = '<p tabindex="-1">' + esc(T[3]) + '</p><div class="pv-m">' + T[4].map(function (x, i) { return '<button type="button" data-m="' + i + '" aria-pressed="false">' + esc(x) + '</button>'; }).join('') + '</div><label>' + esc(T[5]) + '<textarea maxlength="160"></textarea></label><button type="button" class="pv-i">' + esc(T[6]) + '</button>' + (window.pdRichiamo ? '<button type="button" data-rc>' + esc(T[8]) + '</button>' : ''); box.firstChild.focus({ preventScroll: true }); return;
      }
      if (b.dataset.m) { var su = b.getAttribute('aria-pressed') === 'true'; b.setAttribute('aria-pressed', String(!su)); if (su) delete scelti[b.dataset.m]; else scelti[b.dataset.m] = 1; return; }
      if (b.className === 'pv-i') {
        // via email e numeri di telefono scritti per sbaglio: qui non servono
        var tx = s.querySelector('textarea').value.replace(/\S+@\S+/g, '[email]').replace(/\+?\d[\d\s.\-\/]{6,}\d/g, '[numero]').replace(/\s+/g, ' ').trim(), l = Object.keys(scelti).map(function (i) { return MOT[i]; });
        if (l.length || tx) manda('manca: ' + (l.join(', ') || 'altro') + (tx ? ' · ' + tx : '')); grazie(T[7]);
      }
    });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', via); else via();
})();
