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
  }
  /* „Zur Karte“ prüft den eingetippten Code selbst (Probespiel 21.12.2026: gültiger Code, trotzdem „Prüft zuerst euren Code“);
     Familien brauchen keinen Code */
  var codeGeprueft = false;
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
      codeGeprueft = false;
      meldung.removeAttribute('data-art');
      feld.removeAttribute('aria-invalid');
    });
  }
  function weiter(ziel) {
    window.setTimeout(function () { window.location.href = ziel; }, 900);
  }
  if (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); codePruefen(); });
    /* Probecode mit einem Tipp: niemand muss ihn abschreiben (Kindersicht 22.12.2026) */
    var probe = form.querySelector('[data-probecode]');
    if (probe) probe.addEventListener('click', function () { feld.value = probe.getAttribute('data-probecode'); codePruefen(); });
  }
  function codePruefen() {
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
    /* Acht Ziffern sind der Zugangscode der Website aus dem Angebot (Gruppencodes haben immer Buchstaben): wer ihn hier eintippt,
       ist schon durch den Zugang und kommt als Probegruppe hinein */
    if (CODES.length && /^\d{4}-\d{4}$/.test(code)) {
      code = CODES[0];
      feld.value = code;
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
    meldung.setAttribute('data-art', 'gut');
    meldung.textContent = 'Geschafft! Ihr seid die Gruppe ' + (gruppe && gruppe.name ? gruppe.name : code) + '.';
    weiter(form.getAttribute('action'));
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
      if (art === 'schulklasse' && form && !codeGeprueft) { e.preventDefault(); codePruefen(); return; }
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

  /* Figur für die Los-Tafel schon jetzt holen, damit sie beim ersten Tippen sofort dasteht */
  window.addEventListener('load', function () { new Image().src = 'bild/figur/grund.webp'; });

  /* „So geht’s“ steht am Ende der Tafel: beim Öffnen rollt der Ablauf ins Bild, sonst sähe man am Handy nicht, dass etwas aufging */
  var so = document.querySelector('.sw-so');
  if (so) so.addEventListener('toggle', function () { if (so.open) so.closest('.sw-los-tafel').scrollTop = so.offsetTop - 12; });

  var p = new URLSearchParams(window.location.search);
  if (p.get('art') === 'familie' || (weiterspielen && gruppeJetzt && gruppeJetzt.art === 'familie')) wahl('familie'); else wahl('schulklasse');
  if (p.get('schritt') === 'los' || p.get('code')) schritt('los', false);
  /* QR-Code der Gruppenkarte: index.html?code=… trägt den Code schon ein */
  if (p.get('code') && feld) feld.value = ordnen(p.get('code'));
})();

/* Hasels Blase und größere Textabstände (WCAG 1.4.12, 21.12.2026): Die Blase steht unten an Hasel und wächst nach oben. Stellt
   jemand Zeilen-, Buchstaben- oder Wortabstand größer, würde sie Untertitel und Schriftzug überdecken. Dann rückt sie unter den
   Titelblock; reicht der Platz bis zu den Knöpfen nicht, wird die Bühne so hoch wie nötig und die Seite rollt.
   Bei normalen Abständen ändert sich nichts. */
(function () {
  'use strict';
  var blase = document.querySelector('.sw-blase--start');
  var titel = document.querySelector('.sw-titelblock');
  if (!blase || !titel) return;
  var buehne = blase.offsetParent && blase.closest('.sw-buehne');
  var unten = document.querySelector('.sw-start-unten');
  var vermerk = document.querySelector('.sw-start .sw-vermerk');
  var einst = document.querySelector('.sw-start .sw-einst-knopf');
  var ABSTAND = 12;
  function ueber(a, b, luft) { return a.top < b.bottom + luft && a.bottom > b.top && a.left < b.right && a.right > b.left; }
  function frei() {
    blase.style.top = ''; blase.style.bottom = '';
    if (vermerk) vermerk.style.top = '';
    if (einst) einst.style.top = '';
    blase.classList.remove('sw-blase--eng');
    if (buehne) buehne.style.height = '';
    document.body.classList.remove('sw-start--lang');
  }
  function passen() {
    frei();
    if (!buehne || getComputedStyle(blase).display === 'none' || !blase.offsetParent) return;
    var b = blase.getBoundingClientRect();
    var t = titel.getBoundingClientRect();
    var e = buehne.getBoundingClientRect();
    var unterTitel = t.bottom;
    /* „i“-Knopf der Bildquelle und Einstellungen (Handy) stehen fest unter dem Kopf; wächst der Titel, rücken sie darunter */
    [vermerk, einst].forEach(function (k) {
      if (!k || getComputedStyle(k).display === 'none') return;
      var v = k.getBoundingClientRect();
      if (v.width && ueber(v, t, 4)) { k.style.top = Math.round(t.bottom + 4 - e.top) + 'px'; v = k.getBoundingClientRect(); }
      if (v.width && v.left < b.right && v.right > b.left && b.top < v.bottom + 4) unterTitel = Math.max(unterTitel, v.bottom);
    });
    if (!(b.top < unterTitel + ABSTAND && b.left < t.right && b.right > t.left)) return;
    var oben = unterTitel + ABSTAND - e.top;
    var rest = 16;
    if (unten) {
      var u = unten.getBoundingClientRect();
      if (u.left < b.right && u.right > b.left) rest = e.bottom - u.top + ABSTAND;
    }
    blase.classList.add('sw-blase--eng');
    blase.style.top = Math.round(oben) + 'px';
    blase.style.bottom = 'auto';
    var noetig = Math.ceil(oben + blase.offsetHeight + rest);
    if (noetig > e.height) {
      buehne.style.height = noetig + 'px';
      document.body.classList.add('sw-start--lang');
    }
  }
  var warte = 0;
  function spaeter() { if (warte) return; warte = requestAnimationFrame(function () { warte = 0; passen(); }); }
  passen();
  window.addEventListener('resize', spaeter);
  window.addEventListener('load', spaeter);
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(spaeter);
    ro.observe(titel);
    blase.querySelectorAll('p').forEach(function (p) { ro.observe(p); });
  }
})();
