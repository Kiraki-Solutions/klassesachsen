/* klasseSachsen · Quest-Karte (Sachsen-Karte und Albrechtsburg): Zoomen und Verschieben (Knöpfe, Mausrad, Ziehen, zwei Finger,
   Tastatur), Auswahl eines Orts oder einer Station mit Tafel, Stockwerke der Burg, Karte oder Liste, Zustände aus dem Spielstand,
   Zeitanzeige, Code vom Schild. Zustand in der Adresse (?ort=, ?station=, ?stockwerk=, ?ansicht=liste), Zurück-Taste stellt ihn her. */
(function () {
  'use strict';
  var body = document.body;
  var flaeche = document.querySelector('[data-flaeche]');
  var ebene = document.querySelector('[data-ebene-inhalt]');
  if (!flaeche || !ebene) return;
  body.classList.add('sw-js');
  /* Burg: Pins und Blase erst, wenn das Bild der Burg steht; nie Pins über leerer Fläche */
  (function bildAbwarten() {
    var bild = document.querySelector('.sw-burgbild');
    if (!bild) { body.setAttribute('data-bild-da', ''); return; }
    var m = /url\(["']?([^"')]+)["']?\)/.exec(window.getComputedStyle(bild).backgroundImage || '');
    var fertig = function () { body.setAttribute('data-bild-da', ''); };
    if (!m) { fertig(); return; }
    var probe = new Image();
    probe.onload = fertig;
    probe.onerror = fertig;
    probe.src = m[1];
    window.setTimeout(fertig, 2500);
  })();
  var istBurg = body.getAttribute('data-ebene') === 'burg';
  var W = Number(flaeche.getAttribute('data-breite-inhalt'));
  var H = Number(flaeche.getAttribute('data-hoehe-inhalt'));
  var stand = window.klasseSachsenSpielstand;
  var ansage = document.querySelector('[data-ansage]');
  var bewegungAus = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sicht = { s: 1, tx: 0, ty: 0 };
  var benutzt = false;
  var pins = Array.prototype.slice.call(document.querySelectorAll(istBurg ? '.sw-pin' : '.sw-ort'));
  var GESCHOSS_NAMEN = { ganz: 'Überblick', '3og': '3. Stock', '2og': '2. Stock', '1og': '1. Stock', eg: 'Erdgeschoss', '1keller': '1. Keller', '2keller': '2. Keller' };

  var klemmen = function (w, a, b) { return Math.max(a, Math.min(b, w)); };
  var schmal = function () { return window.innerWidth < 768; };
  /* Tafel unten: Handy und Tablet hoch; sonst steht sie rechts */
  var tafelUnten = function () { return schmal() || window.matchMedia('(orientation: portrait)').matches; };
  var sagen = function (text) { if (ansage) ansage.textContent = text; };
  var schluessel = function (pin) { return pin.getAttribute(istBurg ? 'data-station' : 'data-ort'); };

  /* ---------- Darstellung ---------- */
  function anwenden(gleiten) {
    ebene.classList.toggle('gleitet', !!gleiten && !bewegungAus);
    var k = istBurg ? 1 : klemmen(sicht.s / 1.1, 0.76, 1);
    ebene.style.setProperty('--s', String(sicht.s));
    ebene.style.setProperty('--k', String(k));
    ebene.style.setProperty('--tx', sicht.tx.toFixed(1) + 'px');
    ebene.style.setProperty('--ty', sicht.ty.toFixed(1) + 'px');
    schilderSeite();
    if (!istBurg) window.requestAnimationFrame(namenKlemmen);
  }
  /* Länder- und Stadtnamen, die über den Rand oder unter den Kopf ragen, ausblenden statt abschneiden */
  function namenKlemmen() {
    var f = flaeche.getBoundingClientRect();
    var kopf = document.querySelector('.kopf');
    var oben = Math.max(f.top, kopf ? kopf.getBoundingClientRect().bottom : 0);
    var schilder = Array.prototype.map.call(flaeche.querySelectorAll('.sw-ort .sw-schild'), function (q) { return q.getBoundingClientRect(); }).filter(function (q) { return q.width; });
    flaeche.querySelectorAll('.k-nachbar, .k-stadt, .k-stadtname').forEach(function (n) {
      n.classList.remove('k-aus');
      var r = n.getBoundingClientRect();
      if (!r.width) return;
      /* auch Stadtnamen unter einem Ortsschild ausblenden (Stolpen über Görlitz bei 390 px) */
      var unterSchild = schilder.some(function (q) { return r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top; });
      n.classList.toggle('k-aus', unterSchild || r.left < f.left + 2 || r.right > f.right - 2 || r.top < oben + 2 || r.bottom > f.bottom - 2);
    });
  }
  /* Burg: Schild links vom Pin, wenn es rechts an die Tafel oder den Rand stoßen würde */
  /* Schild rechts, links oder unter dem Pin: die erste Seite, die in die freie Fläche passt und keinen anderen Pin verdeckt */
  function schilderSeite() {
    var b = freierBereich();
    /* Maße der Marke wie im CSS (.sw-ort 58 px, Spitze 16 px unter dem Kasten; .sw-pin 52 px), Bildschirmmaßstab k */
    var k = istBurg ? 1 : klemmen(sicht.s / 1.1, 0.76, 1), halb = (istBurg ? 26 : 29) * k, oben = (istBurg ? 68 : 74) * k, unten = 16 * k;
    var kaesten = pins.filter(function (p) { return !p.hidden; }).map(function (p) {
      var x = sicht.tx + lage(p)[0] * sicht.s, y = sicht.ty + lage(p)[1] * sicht.s;
      return { p: p, l: x - halb, r: x + halb, t: y - oben, u: y - unten, gewaehlt: p.getAttribute('aria-pressed') === 'true' };
    });
    /* Reihenfolge: gewähltes Schild zuerst, dann die übrigen; jedes Schild meidet Marken und schon gesetzte Schilder */
    kaesten.sort(function (a, c) { return (c.gewaehlt ? 1 : 0) - (a.gewaehlt ? 1 : 0); });
    var gesetzt = [];
    function schnitt(q, o) { return Math.max(0, Math.min(q.r, o.r) - Math.max(q.l, o.l)) * Math.max(0, Math.min(q.u, o.u) - Math.max(q.t, o.t)); }
    if (!istBurg) ausweichen(kaesten, b, k, schnitt);
    /* Zoom-Knöpfe rechts über der Karte: kein Schild darunter (Stolpen bei 320 px) */
    var fr = flaeche.getBoundingClientRect();
    var knoepfe = Array.prototype.map.call(document.querySelectorAll('.sw-steuer .rund'), function (el) {
      var r = el.getBoundingClientRect();
      return { l: r.left - fr.left, r: r.right - fr.left, t: r.top - fr.top, u: r.bottom - fr.top };
    }).filter(function (q) { return q.r > q.l; });
    kaesten.forEach(function (m) {
      var schild = m.p.querySelector('.sw-schild');
      /* ausgeblendetes Schild (data-seite aus) misst 0: Breite dann aus der Textlänge schätzen statt pauschal 200 px (sonst bleibt es aus) */
      var breit = (schild && schild.offsetWidth ? schild.offsetWidth : (schild ? schild.textContent.length * 9.5 + 28 : 200)) * k, hoch = (schild && schild.offsetHeight ? schild.offsetHeight : 34) * k;
      var mitte = (m.t + m.u) / 2, mx = (m.l + m.r) / 2;
      var lagen = {
        rechts: { l: m.r + 8 * k, r: m.r + 8 * k + breit, t: mitte - hoch / 2, u: mitte + hoch / 2 },
        links: { l: m.l - 8 * k - breit, r: m.l - 8 * k, t: mitte - hoch / 2, u: mitte + hoch / 2 },
        unten: { l: mx - breit / 2, r: mx + breit / 2, t: m.u + 22 * k, u: m.u + 22 * k + hoch },
        oben: { l: mx - breit / 2, r: mx + breit / 2, t: m.t - 6 * k - hoch, u: m.t - 6 * k }
      };
      /* Vorzug: die Seite aus den Daten (data-seite-grund), dann am Handy unten, sonst rechts, links, unten, oben */
      var folge = schmal() ? ['unten', 'rechts', 'links', 'oben'] : ['rechts', 'links', 'unten', 'oben'];
      var reihe = [m.p.getAttribute('data-seite-grund') || folge[0]].concat(folge);
      /* Wertung: verdeckte Marken und Schilder plus doppelt gewichtete Fläche außerhalb der freien Fläche; die erste Seite mit 0 gewinnt */
      var bestes = null;
      reihe.forEach(function (seite) {
        var q = lagen[seite], aussen = (q.r - q.l) * (q.u - q.t) - schnitt(q, b);
        var wert = kaesten.reduce(function (n, o) { return o === m ? n : n + schnitt(q, o); }, 0)
          + gesetzt.reduce(function (n, o) { return n + schnitt(q, o); }, 0) + 2 * aussen
          + knoepfe.reduce(function (n, o) { return n + 2 * schnitt(q, o); }, 0);
        if (!bestes || wert < bestes[1]) bestes = [seite, wert];
      });
      /* Handy: verdeckt jede Seite etwas, entfällt das Schild (der Name steht groß in der Tafel darunter); auf der
         Sachsen-Karte bleibt das Schild des gewählten Orts stehen (große Marken, Pins der Burg liegen enger) */
      var seite = bestes[1] > 0 && schmal() && !(m.gewaehlt && !istBurg) ? 'aus' : bestes[0];
      if (seite !== 'aus') gesetzt.push(lagen[seite]);
      if (seite === 'rechts') m.p.removeAttribute('data-seite'); else m.p.setAttribute('data-seite', seite);
    });
  }
  /* Sachsen-Karte: Marken, die sich auf dem Bildschirm decken (Pillnitz unter Stolpen und Dresden bei 390 px),
     rücken zur Seite; eine Führungslinie zeigt vom versetzten Pin auf den echten Ort. Gewählte Marke zuerst, sie bleibt stehen. */
  function ausweichen(kaesten, b, k, schnitt) {
    var platz = [];
    var schildVorzug = function (o) {
      var sch = o.p.querySelector('.sw-schild');
      var br = (sch && sch.offsetWidth ? sch.offsetWidth : (sch ? sch.textContent.length * 9.5 + 28 : 120)) * k, ho = (sch && sch.offsetHeight ? sch.offsetHeight : 34) * k;
      var seite = o.p.getAttribute('data-seite-grund') || (schmal() ? 'unten' : 'rechts');
      var mx = (o.l + o.r) / 2, mi = (o.t + o.u) / 2;
      if (seite === 'unten') return { l: mx - br / 2, r: mx + br / 2, t: o.u + 22 * k, u: o.u + 22 * k + ho };
      if (seite === 'links') return { l: o.l - 8 * k - br, r: o.l - 8 * k, t: mi - ho / 2, u: mi + ho / 2 };
      if (seite === 'oben') return { l: mx - br / 2, r: mx + br / 2, t: o.t - 6 * k - ho, u: o.t - 6 * k };
      return { l: o.r + 8 * k, r: o.r + 8 * k + br, t: mi - ho / 2, u: mi + ho / 2 };
    };
    var richtungen = [[0, 1], [1, 1], [-1, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [0, -1]];
    kaesten.forEach(function (m) {
      var dx = 0, dy = 0;
      /* auch das Schild der schon gesetzten Marke an seiner Vorzugsseite (Handy unten, sonst rechts) freihalten */
      var verdeckt = function (q) { return platz.reduce(function (n, o) { return n + schnitt(q, o) + schnitt(q, schildVorzug(o)); }, 0); };
      if (verdeckt(m) > 0) {
        var w = m.r - m.l, hh = m.u - m.t, bestes = null;
        [1.15, 1.6, 2.1].forEach(function (f) {
          richtungen.forEach(function (d) {
            var len = Math.sqrt(d[0] * d[0] + d[1] * d[1]);
            var x = d[0] / len * w * f, y = d[1] / len * (hh + 16 * k) * f;
            var q = { l: m.l + x, r: m.r + x, t: m.t + y, u: m.u + y };
            var aussen = (q.r - q.l) * (q.u - q.t) - schnitt(q, b);
            var wert = verdeckt(q) * 3 + aussen + f;
            if (!bestes || wert < bestes[2]) bestes = [x, y, wert];
          });
        });
        dx = bestes[0]; dy = bestes[1];
        m.l += dx; m.r += dx; m.t += dy; m.u += dy;
      }
      platz.push(m);
      if (dx || dy) {
        m.p.style.setProperty('--ax', dx.toFixed(1) + 'px');
        m.p.style.setProperty('--ay', dy.toFixed(1) + 'px');
        /* Linie in Markenmaß (Bildschirm = Marke × k): Länge und Winkel zur echten Lage */
        m.p.style.setProperty('--fl', (Math.sqrt(dx * dx + dy * dy) / k).toFixed(1) + 'px');
        m.p.style.setProperty('--fw', (Math.atan2(-dy, -dx) * 180 / Math.PI).toFixed(1) + 'deg');
        m.p.setAttribute('data-ausweich', '');
      } else {
        ['--ax', '--ay', '--fl', '--fw'].forEach(function (v) { m.p.style.removeProperty(v); });
        m.p.removeAttribute('data-ausweich');
      }
    });
  }
  function grenzen() {
    var f = flaeche.getBoundingClientRect();
    var deckend = Math.max(f.width / W, f.height / H);
    if (!istBurg) return { min: 0.3, max: 1.5 }; /* gemalte Karte: 2,56 Bildpunkte je Kartenpunkt, darüber würde sie weich */
    /* Handy: die Burg deckt mindestens die volle Breite und das freie Band, sonst stünde ein kleines Bild mit harten Kanten da */
    if (schmal()) { var fb = freierBereich(); return { min: Math.max(f.width / W, (fb.u - fb.t) / H), max: deckend * 2.4 }; }
    return { min: Math.min(f.width / W, f.height / H) * 0.9, max: deckend * 2.4 };
  }
  function begrenzen() {
    var f = flaeche.getBoundingClientRect();
    var g = grenzen();
    sicht.s = klemmen(sicht.s, g.min, g.max);
    [['tx', f.width, W], ['ty', f.height, H]].forEach(function (a) {
      var inhalt = a[2] * sicht.s;
      if (!istBurg) sicht[a[0]] = klemmen(sicht[a[0]], a[1] * 0.4 - inhalt, a[1] * 0.6);
      /* Handy: die Burg deckt nur das freie Band zwischen Leisten und Tafel; darüber und darunter liegt der unscharfe Hintergrund.
         So liegt kein Pin unter Zähler, Stockwerken oder Tafel. */
      else if (a[0] === 'ty' && schmal()) {
        var fb = freierBereich();
        sicht.ty = klemmen(sicht.ty, Math.min(fb.u - inhalt, fb.t), Math.max(fb.u - inhalt, fb.t));
      }
      else if (inhalt >= a[1]) sicht[a[0]] = klemmen(sicht[a[0]], a[1] - inhalt, 0);
      else sicht[a[0]] = klemmen(sicht[a[0]], 0, a[1] - inhalt);
    });
  }
  /* Freie Fläche: ohne HUD oben, Stockwerke links (breit), Tafel rechts (breit) oder unten (schmal) */
  function freierBereich() {
    var f = flaeche.getBoundingClientRect();
    var b = { l: 0, t: 0, r: f.width, u: f.height };
    ['.sw-hud', '.sw-umschalter', '.sw-geschosse', '.sw-geschoss-wahl'].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (!schmal() && sel === '.sw-geschosse') b.l = Math.max(b.l, r.right - f.left + 12);
      else b.t = Math.max(b.t, r.bottom - f.top + 10);
    });
    var tafel = document.querySelector('.sw-karte-tafel:not([hidden])');
    if (tafel && body.getAttribute('data-sicht') !== 'liste') {
      var r = tafel.getBoundingClientRect();
      if (tafelUnten()) b.u = Math.min(b.u, r.top - f.top - 8);
      else b.r = Math.min(b.r, r.left - f.left - 16);
    }
    /* Lizenzvermerk über der Karte (kleine Handys): kein Pin darunter */
    var vermerk = document.querySelector('body.sw-karte .sw-vermerk');
    if (vermerk && schmal()) {
      var v = vermerk.getBoundingClientRect();
      if (v.height && v.top - f.top > b.t && v.top - f.top < b.u) b.u = v.top - f.top - 8;
    }
    if (b.u - b.t < 120) b.u = b.t + 120;
    return b;
  }
  function zentrieren(x, y, s, gleiten) {
    var b = freierBereich();
    sicht.s = s;
    sicht.tx = (b.l + b.r) / 2 - x * s;
    sicht.ty = (b.t + b.u) / 2 - y * s;
    begrenzen();
    anwenden(gleiten);
  }
  /* Bereich (Inhaltsmaß) in die freie Fläche legen; rand in Bildschirmpunkten je Seite, weil Pins und Schilder nicht mitskalieren */
  function einpassen(x0, y0, x1, y1, rand, sMax, gleiten) {
    var b = freierBereich();
    var bw = b.r - b.l - rand.l - rand.r;
    var bh = b.u - b.t - rand.t - rand.u;
    var g = grenzen();
    var s = klemmen(Math.min(bw / Math.max(1, x1 - x0), bh / Math.max(1, y1 - y0), sMax || 9), g.min, g.max);
    sicht.s = s;
    sicht.tx = b.l + rand.l + (bw - (x1 - x0) * s) / 2 - x0 * s;
    sicht.ty = b.t + rand.t + (bh - (y1 - y0) * s) / 2 - y0 * s;
    begrenzen();
    anwenden(gleiten);
  }
  var RAND_GANZ = { l: 16, t: 16, r: 16, u: 16 };
  function lage(pin) {
    return [parseFloat(pin.style.left) / 100 * W, parseFloat(pin.style.top) / 100 * H];
  }
  function startansicht(gleiten) {
    if (!istBurg) {
      /* Ganz Sachsen in die freie Fläche (Handy: 10 px Rand, Computer: Sachsen füllt die Fläche, Platz für Ruprecht) */
      var land = flaeche.querySelector('.k-land');
      var bb = land && land.getBBox ? land.getBBox() : null;
      if (bb && bb.width && schmal()) einpassen(bb.x, bb.y, bb.x + bb.width, bb.y + bb.height, { l: 10, t: 10, r: 10, u: 10 }, 9, gleiten);
      else if (bb && bb.width) einpassen(bb.x - 12, bb.y - 12, bb.x + bb.width + 12, bb.y + bb.height + 12, { l: 16, t: 8, r: 16, u: 16 }, 9, gleiten);
      else einpassen(0, 0, W, H, RAND_GANZ, 9, gleiten);
      return;
    }
    var sichtbar = pins.filter(function (p) { return !p.hidden; });
    var xs = sichtbar.map(function (p) { return lage(p)[0]; });
    var ys = sichtbar.map(function (p) { return lage(p)[1]; });
    var f = flaeche.getBoundingClientRect();
    var deckend = Math.max(f.width / W, f.height / H);
    var rand = schmal() ? { l: 36, t: 84, r: 36, u: 16 } : { l: 48, t: 96, r: 190, u: 32 };
    einpassen(Math.min.apply(null, xs) - 80, Math.min.apply(null, ys) - 80, Math.max.apply(null, xs) + 80, Math.max.apply(null, ys) + 80, rand, deckend * 1.05, gleiten);
  }
  function zoomen(faktor, px, py, gleiten) {
    var b = freierBereich();
    if (px === undefined) { px = (b.l + b.r) / 2; py = (b.t + b.u) / 2; }
    var g = grenzen();
    var neu = klemmen(sicht.s * faktor, g.min, g.max);
    sicht.tx = px - (px - sicht.tx) * (neu / sicht.s);
    sicht.ty = py - (py - sicht.ty) * (neu / sicht.s);
    sicht.s = neu;
    benutzt = true;
    begrenzen();
    anwenden(gleiten);
  }
  function verschieben(dx, dy, gleiten) {
    sicht.tx += dx;
    sicht.ty += dy;
    benutzt = true;
    begrenzen();
    anwenden(gleiten);
  }
  /* Gewählten Pin samt Schild sichtbar halten; nur verschieben, wenn er am Rand oder unter einer Tafel liegt */
  function zeigen(pin, gleiten) {
    if (!pin) return;
    var p = lage(pin);
    var b = freierBereich();
    var sx = sicht.tx + p[0] * sicht.s;
    var sy = sicht.ty + p[1] * sicht.s;
    var rechts = schmal() ? 150 : 190;
    if (sx < b.l + 48 || sx > b.r - rechts || sy < b.t + 90 || sy > b.u - 24) zentrieren(p[0], p[1], sicht.s, gleiten !== false);
  }

  /* ---------- Bedienung der Fläche ---------- */
  var zeiger = {};
  var zug = null;
  var gezogen = false;
  flaeche.addEventListener('pointerdown', function (e) {
    zeiger[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(zeiger);
    zug = { x: e.clientX, y: e.clientY, tx: sicht.tx, ty: sicht.ty, abstand: 0, s: sicht.s, aktiv: false };
    if (ids.length === 2) {
      var a = zeiger[ids[0]], c = zeiger[ids[1]];
      zug.abstand = Math.hypot(a.x - c.x, a.y - c.y);
      zug.aktiv = true;
    }
    gezogen = false;
  });
  flaeche.addEventListener('pointermove', function (e) {
    if (!zug || !zeiger[e.pointerId]) return;
    zeiger[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(zeiger);
    var f = flaeche.getBoundingClientRect();
    if (ids.length === 2 && zug.abstand) {
      var a = zeiger[ids[0]], c = zeiger[ids[1]];
      zoomen(Math.hypot(a.x - c.x, a.y - c.y) / zug.abstand * zug.s / sicht.s, (a.x + c.x) / 2 - f.left, (a.y + c.y) / 2 - f.top);
      gezogen = true;
      return;
    }
    var dx = e.clientX - zug.x, dy = e.clientY - zug.y;
    if (!zug.aktiv && Math.hypot(dx, dy) < 7) return;
    if (!zug.aktiv) { zug.aktiv = true; flaeche.setPointerCapture(e.pointerId); }
    gezogen = true;
    sicht.tx = zug.tx + dx;
    sicht.ty = zug.ty + dy;
    benutzt = true;
    begrenzen();
    anwenden(false);
  });
  function loslassen(e) {
    delete zeiger[e.pointerId];
    if (!Object.keys(zeiger).length) zug = null;
  }
  flaeche.addEventListener('pointerup', loslassen);
  flaeche.addEventListener('pointercancel', loslassen);
  flaeche.addEventListener('click', function (e) {
    if (gezogen) { e.stopPropagation(); e.preventDefault(); gezogen = false; }
  }, true);
  flaeche.addEventListener('wheel', function (e) {
    e.preventDefault();
    var f = flaeche.getBoundingClientRect();
    zoomen(Math.exp(-e.deltaY * 0.0016), e.clientX - f.left, e.clientY - f.top, false);
  }, { passive: false });
  flaeche.addEventListener('keydown', function (e) {
    if (e.target !== flaeche) return;
    var schritt = 80;
    var tasten = { ArrowLeft: [schritt, 0], ArrowRight: [-schritt, 0], ArrowUp: [0, schritt], ArrowDown: [0, -schritt] };
    if (tasten[e.key]) { verschieben(tasten[e.key][0], tasten[e.key][1], true); e.preventDefault(); }
    else if (e.key === '+' || e.key === '=') { zoomen(1.35, undefined, undefined, true); e.preventDefault(); }
    else if (e.key === '-') { zoomen(1 / 1.35, undefined, undefined, true); e.preventDefault(); }
    else if (e.key === '0') { startansicht(true); e.preventDefault(); }
  });
  document.querySelectorAll('[data-zoom]').forEach(function (knopf) {
    knopf.addEventListener('click', function () {
      var art = knopf.getAttribute('data-zoom');
      if (art === 'rein') zoomen(1.4, undefined, undefined, true);
      else if (art === 'raus') zoomen(1 / 1.4, undefined, undefined, true);
      else if (istBurg) { var f = flaeche.getBoundingClientRect(); einpassen(0, 0, W, H, RAND_GANZ, Math.min(f.width / W, f.height / H) * 1.6, true); }
      else einpassen(0, 0, W, H, RAND_GANZ, 9, true);
      sagen(art === 'rein' ? 'Näher heran' : art === 'raus' ? 'Weiter weg' : (istBurg ? 'Ganze Burg' : 'Ganz Sachsen'));
    });
  });

  /* Tafel am Handy eingeklappt: Titel und Hauptaktion; „Mehr“ zeigt Satz, Dauer und Code */
  document.addEventListener('click', function (e) {
    var k = e.target && e.target.closest ? e.target.closest('[data-mehr]') : null;
    if (!k) return;
    var tafel = k.closest('.sw-karte-tafel');
    var offen = tafel.hasAttribute('data-offen');
    if (offen) tafel.removeAttribute('data-offen'); else tafel.setAttribute('data-offen', '');
    k.setAttribute('aria-expanded', offen ? 'false' : 'true');
    k.textContent = offen ? 'Mehr' : 'Weniger';
    schilderSeite();
  });

  window.klasseSachsenKarte = { sicht: sicht, startansicht: startansicht, zentrieren: zentrieren, freierBereich: freierBereich, lage: lage, zeigen: zeigen,
    pins: pins, istBurg: istBurg, sagen: sagen, schluessel: schluessel, schilder: schilderSeite, GESCHOSS_NAMEN: GESCHOSS_NAMEN, istBenutzt: function () { return benutzt; } };
  document.dispatchEvent(new CustomEvent('karte-bereit'));
})();
