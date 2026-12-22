/* klasseSachsen · Quest-Karte, Auswahl und Zustände: Ort oder Station wählen (Tafel, Hasels Tipp), Stockwerke der Burg,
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
    /* „Wir sind da“ (Weg zum Spielen) bleibt immer Hauptknopf. Ein Satz sagt, was hier zu tun ist; „Bild bauen“ steht
       erst darunter, wenn der Ort fertig ist und das Bild offen ist (finale Quest geschafft, spielwelt/finale.js) */
    var F = window.klasseSachsenFinale, burgFertig = !!F && F.stand().geschafft;
    if (!K.istBurg) K.pins.forEach(function (pin) { ortErklaeren(pin, F ? F.wege() : []); });
    var zaehler = document.querySelector('[data-zaehler-text]');
    /* Sachsen: gezählt wird ein Ort erst mit allen Stationen; „besucht“ stimmte nicht, wenn an der Albrechtsburg noch eine fehlt */
    var ganz = K.pins.filter(function (pin) { return pin.getAttribute('data-zustand') === 'fertig'; }).length;
    if (zaehler) zaehler.textContent = K.istBurg ? besucht + '/' + K.pins.length : ganz + ' von ' + gesamt + ' Orten';
    /* Schlusswort eigens: am Handy hochkant steht es nur für Vorleseprogramme, damit die Fundstücke in derselben Zeile Platz haben */
    if (zaehler) {
      var wort = document.createElement('span');
      wort.className = 'sw-zaehler-wort'; wort.textContent = K.istBurg ? ' Stationen' : ' geschafft';
      zaehler.appendChild(wort);
    }
    document.querySelectorAll('.sw-eichel').forEach(function (e, i) { e.classList.toggle('ist-voll', i < besucht); });
    /* Fundstücke im Kopf */
    var funde = stand ? stand.items().length : 0;
    document.querySelectorAll('[data-funde-zahl]').forEach(function (f) { f.textContent = String(funde); });
    document.querySelectorAll('[data-funde-wort]').forEach(function (f) { f.textContent = ' ' + (funde === 1 ? 'Fundstück' : 'Fundstücke'); });
    document.querySelectorAll('[data-funde-sr]').forEach(function (f) { f.textContent = ' ' + (funde === 1 ? 'Fundstück' : 'Fundstücke') + ', zur Sammlung'; });
    /* Burg:
       jede Station bleibt spielbar, gespielt heißt der Knopf „Noch mal spielen“; sind alle geschafft, steht der Bildbeitrag als eigener
       Knopf zusätzlich in der Tafel, nie statt der Station */
    if (K.istBurg) {
      K.pins.forEach(function (pin) {
        var id = K.schluessel(pin), ja = gespielt(ortId, id);
        document.querySelectorAll('[data-stationskarte="' + id + '"] [data-vor-ort], [data-listen-station="' + id + '"] [data-vor-ort]').forEach(function (a) {
          var offen = a.querySelector('[data-text-offen]'), wieder = a.querySelector('[data-text-gespielt]');
          if (offen) offen.hidden = ja;
          if (wieder) wieder.hidden = !ja;
        });
        /* Satz unter dem Stationsnamen: wozu die Station da ist, danach wo das Fundstück liegt (Familientest 21.12.2026) */
        var karte = document.querySelector('[data-stationskarte="' + id + '"]');
        if (!karte) return;
        karte.querySelector('[data-lohn-offen]').hidden = ja; karte.querySelector('[data-lohn-gespielt]').hidden = !ja;
        /* alle geschafft: das Band „Alle 5 Stationen geschafft!“ sagt es, der Satz darüber entfällt */
        karte.querySelector('.sw-lohn-satz').hidden = burgFertig;
      });
    }
    document.querySelectorAll('[data-finale-tafel]').forEach(function (f) { f.hidden = !burgFertig; });
  }
  /* Ortstafel: Satz je Stand (Sätze: _quelle/spielwelt/seiten.mjs ortSaetze), Fundstücke mit Haken, „Bild bauen“ mit Erklärung.
     wege = Orte, die bis zum Bild noch fehlen (finale.js); leer heißt: das Bild ist dran */
  function ortErklaeren(pin, wege) {
    var id = K.schluessel(pin), tafel = document.querySelector('[data-ortkarte="' + id + '"]');
    if (!tafel) return;
    var offen = [];
    tafel.querySelectorAll('[data-fund-station]').forEach(function (li) {
      var ja = gespielt(id, li.getAttribute('data-fund-station'));
      if (!ja) offen.push(li.getAttribute('data-fund-name'));
      li.setAttribute('data-gefunden', ja ? 'ja' : 'nein');
      li.querySelector('[data-fund-stand]').textContent = ja ? ', gefunden' : ', noch offen';
    });
    stationsZiel(id, tafel);
    var alle = tafel.querySelectorAll('[data-fund-station]').length;
    var art = !offen.length ? 'fertig' : offen.length === alle ? 'offen' : offen.length === 1 ? 'letzte' : 'teils';
    var satz = tafel.querySelector('[data-ort-saetze]'), bauen = tafel.querySelector('[data-bauen]');
    var fassung = document.documentElement.getAttribute('data-einst-sprache') === 'einfach' ? 1 : 0;
    satz.textContent = JSON.parse(satz.getAttribute('data-ort-saetze'))[art === 'fertig' && wege.length > 1 ? 'weiter' : art][fassung]
      .replace('{n}', offen.length).replace('{name}', offen[0] || '').replace('{ziel}', wege.length ? wege[0].name : 'Albrechtsburg');
    bauen.hidden = !(art === 'fertig' && !wege.length);
    satz.hidden = !bauen.hidden;
  }
  /* Orte ohne eigene Ansicht (Stolpen, Pillnitz): „Wir sind da“, „Im Klassenzimmer“ und der Code vom Schild öffnen in Tafel und Liste die
     erste offene Station, nicht wieder die schon gespielte; ist alles gespielt, die erste (22.12.2026) */
  function stationsZiel(id, tafel) {
    var li = tafel.querySelector('[data-fund-ziel][data-gefunden="nein"]') || tafel.querySelector('[data-fund-ziel]');
    if (!li) return;
    var ziel = li.getAttribute('data-fund-ziel');
    [tafel, document.querySelector('[data-listen-ort="' + id + '"]')].forEach(function (teil) {
      if (!teil) return;
      teil.querySelectorAll('[data-vor-ort]').forEach(function (a) { a.setAttribute('href', ziel); });
      teil.querySelectorAll('[data-qr-form]').forEach(function (form) { form.setAttribute('action', ziel); });
      teil.querySelectorAll('[data-ersatz]').forEach(function (a) {
        a.setAttribute('data-ersatz', ziel);
        a.setAttribute('href', a.getAttribute('href').replace(/^[^?]*/, ziel));
      });
    });
  }

  /* Figur der Gruppe steht neben dem gewählten Ort bzw. der gewählten Station und läuft beim Wechsel mit */
  function wirSetzen() {
    var wir = document.querySelector('[data-wir]');
    if (!wir) return;
    var pin = K.pins.filter(function (p) { return K.schluessel(p) === gewaehlt; })[0];
    var warVerborgen = wir.hidden;
    wir.hidden = !pin || pin.hidden;
    if (wir.hidden) return;
    /* Gemessen wird am Ziel ohne Übergang, danach läuft die Figur vom alten Platz dorthin */
    var altL = wir.style.left, altT = wir.style.top, altSeite = wir.getAttribute('data-seite'), altWx = wir.style.getPropertyValue('--wx') || '0px', altWy = wir.style.getPropertyValue('--wy') || '0px';
    wir.style.transition = 'none';
    wir.style.left = pin.style.left;
    wir.style.top = pin.style.top;
    /* Seite gegenüber dem Namensschild; am linken Rand der Fläche zuerst rechts, damit die Figur nicht aus dem Bild ragt */
    var schild = pin.getAttribute('data-seite');
    var U = window.swEinheit ? window.swEinheit() : 1;
    var amRand = pin.getBoundingClientRect().left < 120 * U;
    var erste = schild === 'links' ? 'rechts' : amRand ? (schild === 'unten' ? 'rechts' : 'unten') : 'links';
    /* Sachsen-Karte: auch die Seite des Schilds, die Figur steht dann darüber; die Wertung unten hält das Schild frei */
    var seiten = [erste].concat(['rechts', 'links', 'unten', 'oben', 'unten-links'].filter(function (s) { return s !== erste && (s !== schild || !K.istBurg); }));
    /* Hindernisse: andere Marken, Ortsnamen der Karte (Punkt und Schrift), Schilder; die Figur verdeckt keines davon */
    var hindernisse = [];
    /* auch die gewählte Marke selbst: die Figur rückt fein zur Seite, darf sie aber nie verdecken */
    K.pins.forEach(function (p) { if (!p.hidden && p !== pin) hindernisse.push(p); });
    document.querySelectorAll('.k-stadt, .k-nachbar:not(.k-aus), .sw-schild').forEach(function (el) { hindernisse.push(el); });
    var rechtecke = hindernisse.map(function (el) { return el.getBoundingClientRect(); })
      .filter(function (r) { return r.width > 0 && r.height > 0; });
    /* die gewählte Marke in voller Größe mit gelbem Ring (scale 1,14 und 7 Einheiten), auch wenn sie gerade erst wächst */
    var eigen = pin.getBoundingClientRect(), ring = eigen.width * 0.2;
    rechtecke.push({ left: eigen.left - ring, right: eigen.right + ring, top: eigen.top - ring, bottom: eigen.bottom + ring });
    function ueberlapp(a, b) {
      var w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      return w > 0 && h > 0 ? w * h : 0;
    }
    /* Je Seite auch fein versetzt (Bildschirm-px über --wx/--wy): auf engen Karten (320 px) passt die Figur oft nur zwischen
       Ortsnamen und Marken. Wertung: Verdecktes stark, dazu der Abstand zur Marke, damit die Figur beim aktuellen Ort steht
       und nicht frei am Kartenrand (Sichtprüfung 17.12.2026: „Ihr“ links neben Leipzig/Plauen, weit weg von der Albrechtsburg). */
    var bw = window.innerWidth, bh = window.innerHeight, beste = [erste, 0, 0], besteKosten = Infinity;
    var mr = (pin.querySelector('.sw-medaille') || pin).getBoundingClientRect(), mx = (mr.left + mr.right) / 2, my = (mr.top + mr.bottom) / 2;
    var versatz = [[0, 0]];
    [-36, -24, -12, 0, 12, 24, 36].forEach(function (dx) { [-36, -24, -12, 0, 12, 24, 36].forEach(function (dy) { if (dx || dy) versatz.push([dx * U, dy * U]); }); });
    function bewerten(f) {
      var kosten = rechtecke.reduce(function (s, r) { return s + ueberlapp(f, r); }, 0);
      /* außerhalb des Bildschirms zählt doppelt, die Figur soll ganz sichtbar bleiben */
      kosten += 2 * (f.width * f.height - ueberlapp(f, { left: 0, top: 0, right: bw, bottom: bh }));
      /* unter Kopfleiste, Zähler, Knöpfen oder Tafel verdeckt zählt ebenso doppelt (Stichproben im Raster 5 × 5) */
      for (var gx = 0; gx < 5; gx++) for (var gy = 0; gy < 5; gy++) {
        var px = f.left + f.width * (gx + 0.5) / 5, py = f.top + f.height * (gy + 0.5) / 5;
        if (px < 0 || py < 0 || px >= bw || py >= bh) continue;
        var oben = document.elementFromPoint(px, py);
        if (oben && !oben.closest('.sw-flaeche')) kosten += 2 * f.width * f.height / 25;
      }
      return kosten;
    }
    wir.style.removeProperty('--wx'); wir.style.removeProperty('--wy');
    for (var i = 0; i < seiten.length; i++) {
      wir.setAttribute('data-seite', seiten[i]);
      var g = wir.getBoundingClientRect(), gs = wir.querySelector('.sw-wir-schild'), gu = gs ? Math.max(g.bottom, gs.getBoundingClientRect().bottom) : g.bottom;
      g = { left: g.left, right: g.right, top: g.top, bottom: gu, width: g.width, height: gu - g.top };
      versatz.forEach(function (v) {
        var f = { left: g.left + v[0], right: g.right + v[0], top: g.top + v[1], bottom: g.bottom + v[1], width: g.width, height: g.height };
        var kosten = 10 * bewerten(f) + Math.hypot((f.left + f.right) / 2 - mx, (f.top + f.bottom) / 2 - my) + (v[0] || v[1] ? 4 : 0);
        if (kosten < besteKosten - 0.5) { besteKosten = kosten; beste = [seiten[i], v[0], v[1]]; }
      });
    }
    var setzen = function () {
      wir.setAttribute('data-seite', beste[0]);
      if (beste[1] || beste[2]) { wir.style.setProperty('--wx', beste[1] + 'px'); wir.style.setProperty('--wy', beste[2] + 'px'); }
      else { wir.style.removeProperty('--wx'); wir.style.removeProperty('--wy'); }
    };
    setzen();
    if (warVerborgen || !altL) { wir.style.transition = ''; return; }
    var ziel = { l: wir.style.left, t: wir.style.top };
    wir.style.left = altL; wir.style.top = altT;
    if (altSeite) wir.setAttribute('data-seite', altSeite);
    wir.style.setProperty('--wx', altWx); wir.style.setProperty('--wy', altWy);
    void wir.offsetWidth;
    wir.style.transition = '';
    wir.style.left = ziel.l; wir.style.top = ziel.t;
    setzen();
  }

  /* ---------- Auswahl ---------- */
  function waehlen(id, art) {
    var pin = K.pins.filter(function (p) { return K.schluessel(p) === id; })[0];
    if (!pin) return;
    var schon = gewaehlt === id;
    gewaehlt = id;
    K.pins.forEach(function (p) { p.setAttribute('aria-pressed', p === pin ? 'true' : 'false'); });
    if (K.schilder) K.schilder();
    var attr = K.istBurg ? 'data-stationskarte' : 'data-ortkarte';
    document.querySelectorAll('[' + attr + ']').forEach(function (karte) { karte.hidden = karte.getAttribute(attr) !== id; });
    hauptSetzen();
    wirSetzen();
    if (K.weg) K.weg(id, geschoss);
    if (tippFeld && tipps[id]) {
      tippFeld.textContent = tipps[id];
      document.dispatchEvent(new CustomEvent('vorlesen-stopp'));
    }
    if (art !== 'still') {
      K.zeigen(pin);
      window.setTimeout(wirSetzen, 300);
      K.sagen(name(pin) + (schon ? ' ist schon gewählt' : ' gewählt'));
      /* Schon gewählter Ort noch einmal angetippt: am Handy zur Tafel unter der Karte rollen; ab Tabletbreite steht die Tafel schon
         neben der Karte, die Seite rollt dort nie */
      if (schon && art === 'klick' && window.innerWidth < 768 && !window.matchMedia('(orientation: landscape) and (max-height: 500px)').matches) {
        var tafel = document.querySelector('[' + attr + '="' + id + '"]');
        if (tafel) tafel.scrollIntoView({ block: 'center' });
      }
    }
    if (art === 'klick') adresse('push');
  }
  K.pins.forEach(function (pin) {
    pin.addEventListener('click', function () { waehlen(K.schluessel(pin), 'klick'); });
  });
  /* Pfeile in der Stationskarte: vorherige/nächste Station; liegt sie in einem anderen Stockwerk, zeigt die Karte wieder alle */
  document.querySelectorAll('[data-blaettern]').forEach(function (knopf) {
    knopf.addEventListener('click', function () {
      var id = knopf.getAttribute('data-blaettern');
      var pin = K.pins.filter(function (p) { return K.schluessel(p) === id; })[0];
      if (!pin) return;
      if (pin.hidden) stockwerk('ganz', 'still');
      waehlen(id, 'klick');
      var vor = knopf.classList.contains('sw-blaettern-vor');
      var neu = document.querySelector('[data-stationskarte="' + id + '"] .sw-blaettern [data-blaettern]' + (vor ? '.sw-blaettern-vor' : ':not(.sw-blaettern-vor)'));
      if (neu) neu.focus({ preventScroll: true });
    });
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
      if (auf) { var an = geschosse.querySelector('[aria-pressed="true"]'); if (an) an.focus({ preventScroll: true }); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && wahl.getAttribute('aria-expanded') === 'true') { wahlZu(); wahl.focus({ preventScroll: true }); } });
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
    } else if (gewaehlt && K.weg) K.weg(gewaehlt, g);
    if (K.schilder) K.schilder(); /* Schild und Trefferflächen folgen der Lage im neuen Stockwerk */
    wirSetzen();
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
      neu.focus({ preventScroll: true });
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
  /* Zähler „4/5 Stationen“ ist ein Knopf: öffnet die Liste, noch einmal tippen führt zurück zur Karte (Familientest 21.12.2026) */
  document.querySelectorAll('[data-liste-auf]').forEach(function (b) {
    b.addEventListener('click', function () { ansicht(body.getAttribute('data-sicht') === 'liste' ? 'karte' : 'liste'); });
  });

  /* ---------- Adresse ---------- */
  function adresse(art) {
    var p = new URLSearchParams(window.location.search);
    p.delete('spielstand');
    p.delete('nach');
    p.delete('fund');
    p.set(K.istBurg ? 'station' : 'ort', gewaehlt);
    if (K.istBurg && geschoss !== 'ganz') p.set('stockwerk', geschoss); else p.delete('stockwerk');
    if (body.getAttribute('data-sicht') === 'liste') p.set('ansicht', 'liste'); else p.delete('ansicht');
    var url = window.location.pathname + '?' + p.toString();
    if (url === window.location.pathname + window.location.search) return;
    if (art === 'push') history.pushState(null, '', url); else history.replaceState(null, '', url);
  }
  /* Sachsen-Karte: wer mit geschafftem Ort aus einer Station kommt, findet den nächsten offenen Ort gewählt, nicht wieder den
     fertigen. Nur beim Betreten; Zurück-Taste und Neuladen behalten die eigene Wahl. data-ort-geschafft
     schaltet Hasels Satz um (spielwelt/finale.js, Sätze BLASE_KARTE in _quelle/spielwelt/seiten.mjs). */
  var eintritt = (window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation') : [])[0];
  var frisch = !eintritt || eintritt.type === 'navigate';
  /** Derselbe Ort, den die Tafel als Nächstes nennt: er bringt noch Fundstücke fürs Bild (finale.js wege) */
  function zielOrt() {
    var weg = window.klasseSachsenFinale ? window.klasseSachsenFinale.wege()[0] : null;
    return weg ? weg.id : null;
  }
  function naechsterOrt(id) {
    var ids = K.pins.map(K.schluessel), ab = ids.indexOf(id);
    if (ab < 0 || K.pins[ab].getAttribute('data-zustand') !== 'fertig') return null;
    document.documentElement.setAttribute('data-ort-geschafft', id);
    return zielOrt() || K.pins.slice(ab + 1).concat(K.pins.slice(0, ab)).filter(function (pin) { return pin.getAttribute('data-zustand') !== 'fertig'; }).map(K.schluessel)[0] || null;
  }
  function ausAdresse() {
    var p = new URLSearchParams(window.location.search);
    var id = p.get(K.istBurg ? 'station' : 'ort');
    var g = p.get('stockwerk');
    if (K.istBurg) stockwerk(K.GESCHOSS_NAMEN[g] ? g : 'ganz', 'still');
    var erster = K.pins.filter(function (pin) { return !pin.hidden && pin.getAttribute('data-zustand') !== 'fertig'; })[0] || K.pins[0];
    /* Karte ohne Ort in der Adresse: ist schon ein Ort geschafft, liegt der nächste nötige Ort vorn */
    if (!K.istBurg && K.pins.some(function (pin) { return pin.getAttribute('data-zustand') === 'fertig'; })) {
      erster = K.pins.filter(function (pin) { return K.schluessel(pin) === zielOrt(); })[0] || erster;
    }
    var gueltig = K.pins.some(function (pin) { return K.schluessel(pin) === id && !pin.hidden; });
    if (!K.istBurg && frisch) id = naechsterOrt(p.get('nach') || id) || id;
    if (!K.istBurg) gueltig = K.pins.some(function (pin) { return K.schluessel(pin) === id; });
    /* Zurück aus einer fertig gespielten Station (?nach=<station>): die nächste
       offene Station in der Reihenfolge der Burg; sind alle gespielt, bleibt die Auswahl dort: „Noch mal spielen“ und daneben der Knopf
       zum Bildbeitrag */
    var nach = p.get('nach');
    if (K.istBurg && nach && !id) {
      var reihe = K.pins.map(K.schluessel), ab = reihe.indexOf(nach);
      var offen = reihe.slice(ab + 1).concat(reihe.slice(0, ab + 1)).filter(function (sid) {
        var pin = K.pins.filter(function (x) { return K.schluessel(x) === sid; })[0];
        return pin && pin.getAttribute('data-zustand') !== 'fertig';
      })[0];
      if (offen) {
        var zielPin = K.pins.filter(function (x) { return K.schluessel(x) === offen; })[0];
        if (zielPin.hidden) stockwerk('ganz', 'still');
        id = offen;
      } else id = nach;
      gueltig = K.pins.some(function (pin) { return K.schluessel(pin) === id && !pin.hidden; });
    }
    waehlen(gueltig ? id : K.schluessel(erster), 'still');
    ansicht(p.get('ansicht') === 'liste' ? 'liste' : 'karte', true);
  }
  window.addEventListener('popstate', function () { frisch = false; ausAdresse(); K.zeigen(K.pins.filter(function (p) { return K.schluessel(p) === gewaehlt; })[0]); });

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
    /* Ablaufname und Rahmen als eigene Teile: ab Tabletbreite stehen sie nur für Vorleseprogramme, sichtbar „noch 50 Min.“ */
    function teil(text, lang) { var s = document.createElement('span'); if (lang) s.className = 'sw-zeit-lang'; s.textContent = text; return s; }
    feld.replaceChildren(teil(ablauf, true), teil(rest > 0 ? 'noch ' + rest : 'Zeit ist um', false));
    if (rest > 0) { feld.appendChild(teil(' von ' + z.minuten, true)); feld.appendChild(teil(' Min.', false)); }
    if (plakette && z) plakette.title = 'Ablauf eurer Lehrkraft' + (z.ablauf ? ': ' + z.ablauf : '') + ', ' + z.minuten + ' Minuten geplant, '
      + Math.max(0, z.minuten - rest) + ' Minuten vorbei';
  }
  /* Ersatzvariante ohne Ort: Schulklasse „Im Klassenzimmer“, Familie „Von zuhause“ */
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
  /* Burg über „Im Klassenzimmer“ oder „Von zuhause“ geöffnet (?von=): „Station spielen“ geht ohne Code vom Schild weiter */
  var vonErsatz = K.istBurg ? (/^(klassenzimmer|zuhause)$/.exec(new URLSearchParams(window.location.search).get('von') || '') || [])[1] : '';
  if (vonErsatz) document.querySelectorAll('[data-stationskarte] [data-vor-ort], [data-listen-station] [data-vor-ort]').forEach(function (a) { a.setAttribute('href', a.getAttribute('href') + '?von=' + vonErsatz); });
  var ortVon = function (form) { return ortId || form.getAttribute('data-ort-id'); };
  /* „Wir sind da“: erst den Code oder QR-Code vom Schild am Eingang; heute schon bestätigt: direkt weiter */
  document.querySelectorAll('.sw-karte-tafel .sw-knoepfe [data-vor-ort]').forEach(function (knopf) {
    var tafel = knopf.closest('.sw-karte-tafel');
    var qr = tafel && tafel.querySelector('.sw-qr');
    if (!qr) return;
    knopf.addEventListener('click', function (e) {
      var form = qr.querySelector('[data-qr-form]');
      if (vonErsatz || (stand && form && stand.ortBestaetigt(ortVon(form)))) return;
      e.preventDefault();
      qr.open = true;
      var meldung = qr.querySelector('.sw-code-meldung');
      meldung.removeAttribute('data-art');
      meldung.textContent = 'Seid ihr vor Ort? Scannt den QR-Code vom Schild am Eingang oder tippt den Code ein.';
      /* Scan-Knopf zuerst (spielwelt/ortpruefung.js); ohne ihn das Eingabefeld */
      var feld = qr.querySelector('[data-scan-start]') || qr.querySelector('input');
      feld.focus({ preventScroll: true });
      /* nur in der Tafel bzw. am Handy bis zur Tafel rollen; am Computer rollt die Seite nicht */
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
      /* Einordnen wie beim Scan: fremde QR-Inhalte, Codes anderer Orte, Gruppencodes */
      var OP = window.klasseSachsenOrtpruefung;
      var einord = OP ? OP.einordnen(form, feld.value) : null;
      var wert = einord ? (einord.art === 'eigen' ? einord.code : '') : feld.value.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^([A-Z]+)(\d+)$/, '$1-$2');
      if (wert && wert === form.getAttribute('data-code')) {
        if (stand) stand.ortBestaetigen(ortVon(form));
        meldung.setAttribute('data-art', 'gut');
        meldung.textContent = 'Ort bestätigt. Das Spiel startet.';
        window.setTimeout(function () { window.location.href = form.getAttribute('action'); }, 500);
        return;
      }
      meldung.setAttribute('data-art', 'fehler');
      feld.setAttribute('aria-invalid', 'true');
      meldung.textContent = einord ? OP.meldung(einord, form) : (wert ? 'Dieser Code passt nicht zu dieser Station. Schaut noch mal auf das Schild.'
        : 'Tippt den Code vom Schild ein. Er hat drei Buchstaben und eine Zahl.');
      feld.focus({ preventScroll: true });
    });
  });

  /* Roter Faden: mit einem Fundstück zurück auf Burg oder Karte sagt Hasel, wofür es im Bildbeitrag steht (Sätze: _quelle/spielwelt/
     seiten.mjs fundBlase). Sachsen-Karte am Computer: in seiner vorhandenen Blase (finale.js); Burg am Computer und am Handy quer:
     links unten auf dem Hang, die Burg bleibt frei; sonst als Zeile über der Tafel. Der Satz bleibt stehen, bis die Gruppe die Seite
     verlässt, beim Antippen springt nichts. */
  function fundZeigen() {
    var fund = document.querySelector('[data-fund]');
    var p = new URLSearchParams(window.location.search), id = p.get('fund') || (K.istBurg ? p.get('nach') : null);
    if (!fund || !id) return;
    var saetze = JSON.parse(fund.getAttribute('data-fund-saetze')), da = !!stand && Object.keys(stand.lesen().stationen).some(function (s) { return s.split('/')[1] === id; });
    if (!saetze[id] || !da) return;
    fund.querySelector('#blase-fund').textContent = saetze[id];
    if (!K.istBurg) document.documentElement.setAttribute('data-fundsatz', saetze[id]);
    var gross = window.matchMedia('(min-width: 1024px) and (min-aspect-ratio: 1/1)' + (K.istBurg ? ', (orientation: landscape) and (max-height: 500px)' : ''));
    var platz = document.createComment('fund'), spalte = document.querySelector('.sw-seite');
    fund.parentNode.insertBefore(platz, fund);
    var legen = function () { if (gross.matches) platz.parentNode.insertBefore(fund, platz); else spalte.insertBefore(fund, spalte.firstChild); };
    legen();
    gross.addEventListener('change', legen);
    fund.hidden = false;
  }

  /* ---------- Start ---------- */
  /* Ortsbilder der verdeckten Karten nach dem Laden holen: beim Antippen eines Orts steht sein Bild sofort da */
  window.addEventListener('load', function () { document.querySelectorAll('.sw-karte-tafel img[loading="lazy"]').forEach(function (b) { b.loading = 'eager'; }); });
  fundZeigen();
  zustaendeZeigen();
  ausAdresse();
  zeitZeigen();
  /* erst nach allen Skripten der Seite: auftrag.js liest ?nach= und ?fund= noch und lässt „So geht’s“ dann zu */
  if (document.readyState === 'complete') adresse('replace'); else document.addEventListener('DOMContentLoaded', function () { adresse('replace'); });
  document.addEventListener('spielstand-geaendert', function () { zustaendeZeigen(); hauptSetzen(); });
  /* Zurück-Taste aus dem Zwischenspeicher des Browsers (bfcache) oder Spielstand aus einem anderen Tab: Zähler und Zustände neu lesen,
     sonst zeigt die Sachsen-Karte „4 von 5 gespielt“, während die Burg schon „5/5“ zählt */
  window.addEventListener('pageshow', function (e) { if (e.persisted) { zustaendeZeigen(); hauptSetzen(); } });
  window.addEventListener('storage', function (e) { if (e.key === 'klassesachsen-spielstand') zustaendeZeigen(); });
  window.setInterval(zeitZeigen, 30000);
  window.requestAnimationFrame(function () {
    K.startansicht(false);
    /* Burg: die Startansicht zeigt schon die ganze Burg mit allen Marken, kein Heranfahren an die gewählte Station */
    if (auswahlInAdresse && !K.istBurg) K.zeigen(K.pins.filter(function (p) { return K.schluessel(p) === gewaehlt; })[0], false);
    wirSetzen();
    bereit();
  });
  /* Karte erst nach dem Einpassen zeigen (spielwelt-karte.css data-bereit), spätestens nach 1,5 s */
  function bereit() { var e = document.querySelector('[data-ebene-inhalt]'); if (e) e.setAttribute('data-bereit', ''); }
  window.setTimeout(bereit, 1500);
  var zeitgeber = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(zeitgeber);
    zeitgeber = window.setTimeout(function () { if (!K.istBenutzt()) K.startansicht(false); wirSetzen(); }, 150);
  });
})();
