/* klasseSachsen · Startansicht: Wahl Schulklasse oder Familie, Schritt „Los geht’s“ (Gruppen-Code ohne Konto, drei Schritte).
   Der Schritt steht in der Adresse (?schritt=los), die Zurück-Taste schließt ihn wieder. Ohne JavaScript steht die Tafel
   unter dem ersten Bildschirm (stil/spielwelt.css, scripting: none). */
(function () {
  'use strict';
  var body = document.body;
  var stand = window.klasseSachsenSpielstand;
  var tafel = document.querySelector('[data-los-tafel]');
  var kicker = document.querySelector('[data-los-kicker]');
  var form = document.querySelector('[data-code-form]');
  var familie = document.querySelector('[data-familie]');
  var feld = document.getElementById('gruppen-code');
  var meldung = document.getElementById('code-meldung');
  var art = 'schulklasse';
  var MUSTER = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/;
  var CODES = form ? (form.getAttribute('data-codes') || '').split(' ') : [];
  /* Spielstand einer Gruppe auf diesem Gerät (finale.js setzt data-weiterspielen vor dem ersten Zeichnen): Weiterspielen mit Gruppenname
     führt direkt zur Karte, „Andere Gruppe“ zum Code (20.12.2026) */
  var weiterspielen = document.documentElement.hasAttribute('data-weiterspielen');
  var gruppeJetzt = stand && stand.gruppe();
  if (weiterspielen && gruppeJetzt) {
    document.querySelectorAll('[data-weiter-gruppe]').forEach(function (n) { n.textContent = gruppeJetzt.name || ''; });
    document.querySelectorAll('[data-weiterspielen-knopf]').forEach(function (k) { k.setAttribute('data-hauptaktion', ''); });
    document.querySelectorAll('.sw-start-unten [data-los]').forEach(function (k) { k.removeAttribute('data-hauptaktion'); });
  }

  function wahl(neu) {
    art = neu;
    document.querySelectorAll('[data-art]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-art') === art ? 'true' : 'false'); });
    if (kicker) kicker.textContent = art === 'familie' ? 'Familie' : 'Schulklasse';
    if (form) form.hidden = art === 'familie';
    if (familie) familie.hidden = art !== 'familie';
    weiterFrei(art === 'familie' || codeGeprueft);
  }
  /* „Zur Karte“ erst nach „Code prüfen“ (Schulklasse); Familien brauchen keinen Code */
  var codeGeprueft = false;
  function weiterFrei(an) {
    var k = document.querySelector('[data-los-weiter]');
    if (!k) return;
    if (an) k.removeAttribute('aria-disabled'); else k.setAttribute('aria-disabled', 'true');
  }
  document.querySelectorAll('[data-art]').forEach(function (b) {
    b.addEventListener('click', function () { wahl(b.getAttribute('data-art')); });
  });

  function schritt(neu, push) {
    body.setAttribute('data-schritt', neu);
    /* mit Spielstand ist „Weiterspielen“ die Hauptaktion des ersten Bildschirms, sonst „Losspielen“ */
    var los = document.querySelector(weiterspielen ? '[data-weiterspielen-knopf]' : '[data-los]');
    var weiterKnopf = document.querySelector('[data-los-weiter]');
    if (los && weiterKnopf) {
      if (neu === 'los') { los.removeAttribute('data-hauptaktion'); weiterKnopf.setAttribute('data-hauptaktion', ''); }
      else { weiterKnopf.removeAttribute('data-hauptaktion'); los.setAttribute('data-hauptaktion', ''); }
    }
    if (push) {
      var url = window.location.pathname + (neu === 'los' ? '?schritt=los' : '');
      history.pushState({ schritt: neu }, '', url);
    }
    if (neu === 'los' && tafel) tafel.focus();
  }
  document.querySelectorAll('[data-los]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      schritt('los', true);
    });
  });
  window.addEventListener('popstate', function () {
    schritt(new URLSearchParams(window.location.search).get('schritt') === 'los' ? 'los' : 'start', false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && body.getAttribute('data-schritt') === 'los') history.back();
  });

  /* Code der Lehrkraft: 8 Zeichen, Großbuchstaben, Strich nach dem vierten (wie auf der Gruppenkarte, z. B. C4X6-QSVK) */
  function ordnen(wert) {
    var roh = wert.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    return roh.length > 4 ? roh.slice(0, 4) + '-' + roh.slice(4) : roh;
  }
  if (feld) {
    feld.addEventListener('input', function () {
      var ende = feld.selectionStart === feld.value.length;
      var neu = ordnen(feld.value);
      if (neu !== feld.value && ende) feld.value = neu;
      meldung.textContent = '';
      meldung.removeAttribute('data-art');
      feld.removeAttribute('aria-invalid');
    });
  }
  function weiter(ziel) {
    window.setTimeout(function () { window.location.href = ziel; }, 900);
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var code = ordnen(feld.value);
      feld.value = code;
      if (!MUSTER.test(code)) {
        meldung.setAttribute('data-art', 'fehler');
        feld.setAttribute('aria-invalid', 'true');
        meldung.textContent = code ? 'Der Code hat 8 Zeichen. Er steht auf eurer Gruppenkarte.'
          : 'Tippt den Code von eurer Lehrkraft ein.';
        feld.focus();
        return;
      }
      if (CODES.length && CODES.indexOf(code) < 0) {
        meldung.setAttribute('data-art', 'fehler');
        feld.setAttribute('aria-invalid', 'true');
        meldung.textContent = 'Diesen Code gibt es nicht. Schaut noch mal genau auf eure Gruppenkarte.';
        feld.focus();
        return;
      }
      feld.removeAttribute('aria-invalid');
      var gruppe = stand ? stand.gruppeSetzen('schulklasse', code) : null;
      codeGeprueft = true;
      weiterFrei(true);
      meldung.setAttribute('data-art', 'gut');
      meldung.textContent = 'Geschafft! Ihr seid die Gruppe ' + (gruppe && gruppe.name ? gruppe.name : code) + '.';
      weiter(form.getAttribute('action'));
    });
  }
  /* Teamname der Familie: das Feld ist mit einem zufälligen
     Vorschlag aus der Wortliste vorbelegt, „Anderer Vorschlag“ tauscht ihn, ein eigener Name wird geprüft (Länge, Zeichen, keine echten
     Namen, keine Schimpfwörter); leer geht es nicht weiter, der Fehler steht am Feld */
  var namenFeld = document.querySelector('.sw-name');
  var namen = namenFeld ? namenFeld.getAttribute('data-namen').split('|') : [];
  var eigen = document.getElementById('team-name');
  var nameMeldung = document.getElementById('name-meldung');
  var VORNAMEN = ['anna', 'ben', 'emil', 'emma', 'finn', 'hannah', 'jonas', 'leon', 'lea', 'lena', 'lina', 'luca', 'luis', 'mia', 'max',
    'noah', 'paul', 'sophie', 'marie', 'felix', 'elias', 'ella', 'clara', 'tim', 'tom', 'lukas', 'laura', 'julia', 'jan', 'nina'];
  var SCHIMPF = ['doof', 'blöd', 'idiot', 'arsch', 'scheiß', 'scheiss', 'kacke', 'depp', 'opfer', 'dumm', 'hure', 'fick', 'nazi'];
  function vorschlag() {
    if (!namen.length || !eigen) return;
    var jetzt = eigen.value.trim(), neu = jetzt;
    for (var i = 0; i < 6 && neu === jetzt; i++) neu = namen[Math.floor(Math.random() * namen.length)];
    eigen.value = neu;
    nameFehler('');
  }
  function namePruefen(wert) {
    var w = wert.replace(/\s+/g, ' ').trim();
    var klein = w.toLowerCase();
    if (!w) return 'Gebt euch einen Teamnamen. Tippt auf „Anderer Vorschlag“ oder schreibt einen eigenen.';
    if (w.length < 3 || w.length > 20) return 'Der Name braucht 3 bis 20 Zeichen.';
    if (!/^[A-Za-zÄÖÜäöüß0-9 -]+$/.test(w)) return 'Bitte nur Buchstaben, Zahlen und Leerzeichen.';
    if (SCHIMPF.some(function (s) { return klein.indexOf(s) > -1; })) return 'Dieser Name geht nicht. Sucht euch einen netten Namen aus.';
    if (klein.split(/[ -]/).some(function (teil) { return VORNAMEN.indexOf(teil) > -1; })) return 'Bitte keine echten Namen. Nehmt lieber einen Fantasienamen.';
    return '';
  }
  function nameFehler(text) {
    if (!nameMeldung) return;
    nameMeldung.textContent = text;
    if (text) { nameMeldung.setAttribute('data-art', 'fehler'); eigen.setAttribute('aria-invalid', 'true'); }
    else { nameMeldung.removeAttribute('data-art'); eigen.removeAttribute('aria-invalid'); }
  }
  if (namen.length && eigen) {
    vorschlag();
    document.querySelector('[data-name-mehr]').addEventListener('click', vorschlag);
    eigen.addEventListener('input', function () { nameFehler(''); });
  }
  document.querySelectorAll('[data-ohne-code], [data-los-weiter]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (a.getAttribute('aria-disabled') === 'true') {
        e.preventDefault();
        if (meldung) { meldung.setAttribute('data-art', 'fehler'); meldung.textContent = 'Prüft zuerst euren Code. Dann geht es zur Karte.'; }
        if (feld) feld.focus();
        return;
      }
      if (!stand) return;
      if (art === 'familie' && eigen) {
        var eigenerName = eigen.value.replace(/\s+/g, ' ').trim();
        var fehler = namePruefen(eigenerName);
        if (fehler) { e.preventDefault(); nameFehler(fehler); eigen.focus(); return; }
        stand.gruppeSetzen('familie', null, eigenerName);
        return;
      }
      if (!(stand.gruppe() && stand.gruppe().code)) stand.gruppeSetzen(art, null);
    });
  });

  var p = new URLSearchParams(window.location.search);
  if (p.get('art') === 'familie' || (weiterspielen && gruppeJetzt && gruppeJetzt.art === 'familie')) wahl('familie'); else wahl('schulklasse');
  if (p.get('schritt') === 'los' || p.get('code')) schritt('los', false);
  /* QR-Code der Gruppenkarte: index.html?code=… trägt den Code schon ein */
  if (p.get('code') && feld) feld.value = ordnen(p.get('code'));
})();
