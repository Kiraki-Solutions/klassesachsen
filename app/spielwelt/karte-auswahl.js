/* klasseSachsen · Quest-Karte, Auswahl und Zustände: Ort oder Station wählen (Tafel, Ruprechts Tipp), Stockwerke der Burg,
   Karte oder Liste, Zustand je Ort und Station aus dem Spielstand, Zähler, Zeit, Code vom Schild. Braucht spielwelt/karte.js. */
(function () {
  'use strict';
  var K = window.klasseSachsenKarte;
  if (!K) return;
  var body = document.body;
  var stand = window.klasseSachsenSpielstand;
  var ortId = body.getAttribute('data-ort');
  var gesamt = Number(body.getAttribute('data-orte-gesamt')) || 0;
  var seite = document.querySelector('[data-seite]');
  var tipps = {};
  try { tipps = JSON.parse(seite.getAttribute('data-tipps') || '{}'); } catch (fehler) { tipps = {}; }
  var tippFeld = document.querySelector('[data-tipp]');
  var burgbild = document.querySelector('[data-burgbild]');
  var BURG_ALT_GANZ = burgbild ? burgbild.getAttribute('aria-label') : '';
  var gewaehlt = null;
  var geschoss = 'ganz';
  var auswahlInAdresse = new URLSearchParams(window.location.search).has(K.istBurg ? 'station' : 'ort');

  var gespielt = function (ort, station) { return !!(stand && stand.stationGespielt(ort, station)); };
  var name = function (pin) { return (pin.getAttribute('aria-label') || '').split(':')[0]; };

  /* ---------- Zustände ---------- */
  function zustandOrt(pin) {
    var ids = (pin.getAttribute('data-stationen') || '').split(' ').filter(Boolean);
    var n = ids.filter(function (id) { return gespielt(K.schluessel(pin), id); }).length;
    if (!n) return { art: 'offen', text: 'offen', n: 0 };
    if (n < ids.length) return { art: 'gespielt', text: n + ' von ' + ids.length + ' gespielt', n: n };
    return { art: 'fertig', text: 'alle Fundstücke', n: n };
  }
  function zustandStation(pin) {
    return gespielt(ortId, K.schluessel(pin)) ? { art: 'fertig', text: 'Fundstück gefunden', n: 1 } : { art: 'offen', text: 'offen', n: 0 };
  }
  function zustaendeZeigen() {
    var besucht = 0;
    K.pins.forEach(function (pin) {
      var id = K.schluessel(pin);
      var z = K.istBurg ? zustandStation(pin) : zustandOrt(pin);
      if (z.n) besucht += 1;
      pin.setAttribute('data-zustand', z.art);
      pin.setAttribute('aria-label', name(pin) + ': ' + z.text);
      document.querySelectorAll('[data-' + (K.istBurg ? 'stationskarte' : 'ortkarte') + '="' + id + '"] [data-zustand-text], [data-listen-'
        + (K.istBurg ? 'station' : 'ort') + '="' + id + '"] [data-zustand-text]').forEach(function (feld) {
        feld.textContent = z.text;
        feld.setAttribute('data-zustand', z.art);
      });
    });
    var zaehler = document.querySelector('[data-zaehler-text]');
    if (zaehler) zaehler.textContent = K.istBurg ? besucht + '/' + K.pins.length + ' Stationen' : besucht + ' von ' + gesamt + ' Orten besucht';
    document.querySelectorAll('.sw-eichel').forEach(function (e, i) { e.classList.toggle('ist-voll', i < besucht); });
    /* Alle Stationen der Burg gespielt: die Hauptaktion jeder Tafel führt zum Bildbeitrag;
       „Von zuhause“ bleibt zum Wiederholen */
    var fertig = K.istBurg && K.pins.length && besucht >= K.pins.length;
    document.querySelectorAll('.sw-karte-tafel .sw-knoepfe .haupt[data-vor-ort]').forEach(function (a) {
      if (!a.hasAttribute('data-ziel-ort')) a.setAttribute('data-ziel-ort', a.getAttribute('href'));
      if (!a.hasAttribute('data-text-ort')) a.setAttribute('data-text-ort', a.innerHTML);
      a.toggleAttribute('data-finale', !!fertig);
      a.setAttribute('href', fertig ? 'collage.html' : a.getAttribute('data-ziel-ort'));
      a.innerHTML = fertig ? a.getAttribute('data-text-ort').replace(/Wir sind da/, 'Bildbeitrag gestalten') : a.getAttribute('data-text-ort');
    });
  }

  /* ---------- Auswahl ---------- */
  function waehlen(id, art) {
    var pin = K.pins.filter(function (p) { return K.schluessel(p) === id; })[0];
    if (!pin) return;
    gewaehlt = id;
    K.pins.forEach(function (p) { p.setAttribute('aria-pressed', p === pin ? 'true' : 'false'); });
    if (K.schilder) K.schilder();
    var attr = K.istBurg ? 'data-stationskarte' : 'data-ortkarte';
    document.querySelectorAll('[' + attr + ']').forEach(function (karte) { karte.hidden = karte.getAttribute(attr) !== id; });
    hauptSetzen();
    if (tippFeld && tipps[id]) {
      tippFeld.textContent = tipps[id];
      document.dispatchEvent(new CustomEvent('vorlesen-stopp'));
    }
    if (art !== 'still') {
      K.zeigen(pin);
      K.sagen(name(pin) + ' gewählt');
    }
    if (art === 'klick') adresse('push');
  }
  K.pins.forEach(function (pin) {
    pin.addEventListener('click', function () { waehlen(K.schluessel(pin), 'klick'); });
  });

  /* ---------- Stockwerke ---------- */
  /* Handy: Stockwerke hinter einem kleinen Knopf „Stockwerk: …“, die Liste klappt darunter auf */
  var wahl = document.querySelector('[data-geschoss-wahl]');
  var geschosse = document.querySelector('.sw-geschosse');
  function wahlZu() {
    if (!wahl || !geschosse) return;
    wahl.setAttribute('aria-expanded', 'false');
    geschosse.removeAttribute('data-offen');
  }
  if (wahl && geschosse) {
    wahl.addEventListener('click', function () {
      var auf = wahl.getAttribute('aria-expanded') !== 'true';
      wahl.setAttribute('aria-expanded', auf ? 'true' : 'false');
      if (auf) geschosse.setAttribute('data-offen', ''); else geschosse.removeAttribute('data-offen');
      if (auf) { var an = geschosse.querySelector('[aria-pressed="true"]'); if (an) an.focus(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && wahl.getAttribute('aria-expanded') === 'true') { wahlZu(); wahl.focus(); } });
  }
  function stockwerk(g, art) {
    geschoss = g;
    document.querySelectorAll('[data-geschoss]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-geschoss') === g ? 'true' : 'false'); });
    var wahlText = document.querySelector('[data-geschoss-wahl-text]');
    if (wahlText) wahlText.textContent = g === 'ganz' ? 'Alle' : K.GESCHOSS_NAMEN[g];
    wahlZu();
    if (burgbild) {
      burgbild.setAttribute('data-burgbild', g);
      burgbild.setAttribute('aria-label', g === 'ganz' ? BURG_ALT_GANZ : 'Die Albrechtsburg ohne Dach, aufgeschnitten: ' + K.GESCHOSS_NAMEN[g]);
    }
    var sichtbar = 0;
    K.pins.forEach(function (pin) {
      var auf = (pin.getAttribute('data-geschosse') || '').split(' ').indexOf(g) > -1;
      pin.hidden = !auf;
      if (!auf) return;
      sichtbar += 1;
      var lagen = JSON.parse(pin.getAttribute('data-lagen') || '{}');
      if (lagen[g]) { pin.style.left = (lagen[g][0] * 100).toFixed(2) + '%'; pin.style.top = (lagen[g][1] * 100).toFixed(2) + '%'; }
    });
    var gewaehlterPin = K.pins.filter(function (p) { return K.schluessel(p) === gewaehlt; })[0];
    if (gewaehlterPin && gewaehlterPin.hidden) {
      var erster = K.pins.filter(function (p) { return !p.hidden; })[0];
      if (erster) waehlen(K.schluessel(erster), 'still');
    }
    if (art !== 'still') {
      K.sagen(K.GESCHOSS_NAMEN[g] + ': ' + sichtbar + (sichtbar === 1 ? ' Station' : ' Stationen'));
      adresse('push');
    }
  }
  document.querySelectorAll('[data-geschoss]').forEach(function (b) {
    b.addEventListener('click', function () { stockwerk(b.getAttribute('data-geschoss')); });
  });
  /* Pfeiltasten wandern durch die Stockwerke und wählen sie; Pos1 und Ende springen an die Enden */
  var reiter = Array.prototype.slice.call(document.querySelectorAll('[data-geschoss]'));
  reiter.forEach(function (b, i) {
    b.addEventListener('keydown', function (e) {
      var ziel = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: reiter.length - 1 }[e.key];
      if (ziel === undefined) return;
      e.preventDefault();
      var neu = reiter[(ziel + reiter.length) % reiter.length];
      var offen = wahl && wahl.getAttribute('aria-expanded') === 'true';
      stockwerk(neu.getAttribute('data-geschoss'));
      if (offen) { wahl.setAttribute('aria-expanded', 'true'); geschosse.setAttribute('data-offen', ''); }
      neu.focus();
    });
  });

  /* Genau eine Hauptaktion: in der Karte „Wir sind da“ der gewählten Tafel, in der Liste derselbe Knopf beim gewählten Eintrag */
  function hauptSetzen() {
    var liste = body.getAttribute('data-sicht') === 'liste';
    var attr = K.istBurg ? 'data-stationskarte' : 'data-ortkarte';
    var eintrag = K.istBurg ? 'data-listen-station' : 'data-listen-ort';
    document.querySelectorAll('[data-hauptaktion]').forEach(function (el) { el.removeAttribute('data-hauptaktion'); });
    document.querySelectorAll('[' + eintrag + '] .sw-listen-knoepfe a:first-child').forEach(function (a) {
      var ist = liste && a.closest('[' + eintrag + ']').getAttribute(eintrag) === gewaehlt;
      a.classList.toggle('haupt', ist);
      a.classList.toggle('neben', !ist);
      if (ist) a.setAttribute('data-hauptaktion', '');
    });
    if (!liste) {
      var haupt = document.querySelector('[' + attr + '="' + gewaehlt + '"] .haupt');
      if (haupt) haupt.setAttribute('data-hauptaktion', '');
    }
  }

  /* ---------- Karte oder Liste ---------- */
  function ansicht(art, still) {
    body.setAttribute('data-sicht', art);
    hauptSetzen();
    document.querySelectorAll('[data-ansicht]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-ansicht') === art ? 'true' : 'false'); });
    if (!still) { K.sagen(art === 'liste' ? 'Liste' : 'Karte'); adresse('push'); }
  }
  document.querySelectorAll('[data-ansicht]').forEach(function (b) {
    b.addEventListener('click', function () { ansicht(b.getAttribute('data-ansicht')); });
  });

  /* ---------- Adresse ---------- */
  function adresse(art) {
    var p = new URLSearchParams(window.location.search);
    p.delete('spielstand');
    p.set(K.istBurg ? 'station' : 'ort', gewaehlt);
    if (K.istBurg && geschoss !== 'ganz') p.set('stockwerk', geschoss); else p.delete('stockwerk');
    if (body.getAttribute('data-sicht') === 'liste') p.set('ansicht', 'liste'); else p.delete('ansicht');
    var url = window.location.pathname + '?' + p.toString();
    if (url === window.location.pathname + window.location.search) return;
    if (art === 'push') history.pushState(null, '', url); else history.replaceState(null, '', url);
  }
  function ausAdresse() {
    var p = new URLSearchParams(window.location.search);
    var id = p.get(K.istBurg ? 'station' : 'ort');
    var g = p.get('stockwerk');
    if (K.istBurg) stockwerk(K.GESCHOSS_NAMEN[g] ? g : 'ganz', 'still');
    var erster = K.pins.filter(function (pin) { return !pin.hidden && pin.getAttribute('data-zustand') !== 'fertig'; })[0] || K.pins[0];
    var gueltig = K.pins.some(function (pin) { return K.schluessel(pin) === id && !pin.hidden; });
    waehlen(gueltig ? id : K.schluessel(erster), 'still');
    ansicht(p.get('ansicht') === 'liste' ? 'liste' : 'karte', true);
  }
  window.addEventListener('popstate', function () { ausAdresse(); K.zeigen(K.pins.filter(function (p) { return K.schluessel(p) === gewaehlt; })[0]); });

  /* ---------- Zeit und Code vom Schild ---------- */
  function zeitZeigen() {
    var feld = document.querySelector('[data-zeit-text]');
    if (!feld || !stand) return;
    /* Besuchszeit nur mit Ablauf der Lehrkraft (Schulklasse); Familien spielen ohne Zeitvorgabe */
    var plakette = feld.closest('[data-zeit]');
    var g = stand.gruppe();
    if (plakette) plakette.hidden = !!(g && g.art === 'familie');
    var z = stand.zeitStarten(120);
    var rest = stand.zeitRest();
    /* Herkunft sichtbar: Ablauf der Lehrkraft und ihr Rahmen */
    var ablauf = z && z.ablauf ? z.ablauf + ': ' : 'Besuchszeit: ';
    feld.textContent = rest > 0 ? ablauf + 'noch ' + rest + ' von ' + z.minuten + ' Min.' : ablauf + 'Zeit ist um';
    if (plakette && z) plakette.title = 'Ablauf eurer Lehrkraft' + (z.ablauf ? ': ' + z.ablauf : '') + ', ' + z.minuten + ' Minuten geplant, '
      + Math.max(0, z.minuten - rest) + ' Minuten vorbei';
  }
  /* Ersatzvariante ohne Ort (Grobkonzept 2.1): Schulklasse „Im Klassenzimmer“, Familie „Von zuhause“ */
  function ersatzSetzen() {
    var g = stand && stand.gruppe();
    var familie = !!(g && g.art === 'familie');
    var symbol = document.querySelector('#i-' + (familie ? 'haus' : 'schule')) ? (familie ? 'haus' : 'schule') : 'haus';
    document.querySelectorAll('[data-ersatz]').forEach(function (a) {
      a.setAttribute('href', a.getAttribute('data-ersatz') + '?von=' + (familie ? 'zuhause' : 'klassenzimmer'));
      var t = a.querySelector('[data-ersatz-text]'); if (t) t.textContent = familie ? 'Von zuhause' : 'Im Klassenzimmer';
      var sy = a.querySelector('[data-ersatz-symbol] use'); if (sy) sy.setAttribute('href', '#i-' + symbol);
    });
  }
  ersatzSetzen();
  var ortVon = function (form) { return ortId || form.getAttribute('data-ort-id'); };
  /* „Wir sind da“: erst den Code oder QR-Code vom Schild am Eingang (Grobkonzept 2.1, LV Abnahme a); heute schon bestätigt: direkt weiter */
  document.querySelectorAll('.sw-karte-tafel .sw-knoepfe .haupt[data-vor-ort]').forEach(function (knopf) {
    var tafel = knopf.closest('.sw-karte-tafel');
    var qr = tafel && tafel.querySelector('.sw-qr');
    if (!qr) return;
    knopf.addEventListener('click', function (e) {
      if (knopf.hasAttribute('data-finale')) return;
      var form = qr.querySelector('[data-qr-form]');
      if (stand && form && stand.ortBestaetigt(ortVon(form))) return;
      e.preventDefault();
      qr.open = true;
      var meldung = qr.querySelector('.sw-code-meldung');
      meldung.removeAttribute('data-art');
      meldung.textContent = 'Seid ihr vor Ort? Tippt den Code vom Schild am Eingang ein.';
      var feld = qr.querySelector('input');
      feld.focus();
      feld.scrollIntoView({ block: 'nearest' });
    });
  });
  document.querySelectorAll('[data-qr-form]').forEach(function (form) {
    /* Ort schon bestätigt oder dort schon gespielt: kein Codefeld mehr */
    var qrFeld = form.closest('.sw-qr');
    if (qrFeld && stand && stand.ortBestaetigt(ortVon(form))) qrFeld.hidden = true;
    var eingabe = form.querySelector('input');
    eingabe.addEventListener('input', function () {
      eingabe.removeAttribute('aria-invalid');
      var m = form.querySelector('.sw-code-meldung');
      if (m.getAttribute('data-art') === 'fehler') { m.textContent = ''; m.removeAttribute('data-art'); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var feld = form.querySelector('input');
      var meldung = form.querySelector('.sw-code-meldung');
      var wert = feld.value.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^([A-Z]+)(\d+)$/, '$1-$2');
      if (wert === form.getAttribute('data-code')) {
        if (stand) stand.ortBestaetigen(ortVon(form));
        meldung.setAttribute('data-art', 'gut');
        meldung.textContent = 'Ort bestätigt. Das Spiel startet.';
        window.setTimeout(function () { window.location.href = form.getAttribute('action'); }, 500);
        return;
      }
      meldung.setAttribute('data-art', 'fehler');
      feld.setAttribute('aria-invalid', 'true');
      meldung.textContent = wert ? 'Dieser Code passt nicht zu dieser Station. Schaut noch mal auf das Schild.'
        : 'Tippt den Code vom Schild ein. Er hat drei Buchstaben und eine Zahl.';
      feld.focus();
    });
  });

  /* ---------- Start ---------- */
  zustaendeZeigen();
  ausAdresse();
  zeitZeigen();
  adresse('replace');
  document.addEventListener('spielstand-geaendert', zustaendeZeigen);
  window.setInterval(zeitZeigen, 30000);
  window.requestAnimationFrame(function () {
    K.startansicht(false);
    if (auswahlInAdresse) K.zeigen(K.pins.filter(function (p) { return K.schluessel(p) === gewaehlt; })[0], false);
  });
  var zeitgeber = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(zeitgeber);
    zeitgeber = window.setTimeout(function () { if (!K.istBenutzt()) K.startansicht(false); }, 150);
  });
})();
