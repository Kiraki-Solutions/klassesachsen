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
  /* Ausdehnung des gemalten Sachsenbilds im Kartenmaß (karte.html <image class="k-gemalt">: x -300, y -210, 1600 × 1200) */
  var WELT = (function () {
    var bild = flaeche.querySelector('.k-gemalt');
    var zahl = function (n, ersatz) { var w = bild ? parseFloat(bild.getAttribute(n)) : NaN; return isFinite(w) ? w : ersatz; };
    return { x: zahl('x', 0), y: zahl('y', 0), w: zahl('width', W), h: zahl('height', H) };
  })();
  var stand = window.klasseSachsenSpielstand;
  var ansage = document.querySelector('[data-ansage]');
  var bewegungAus = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sicht = { s: 1, tx: 0, ty: 0 };
  var benutzt = false;
  var pins = Array.prototype.slice.call(document.querySelectorAll(istBurg ? '.sw-pin' : '.sw-ort'));
  var GESCHOSS_NAMEN = { ganz: 'Überblick', '3og': '3. Stock', '2og': '2. Stock', '1og': '1. Stock', eg: 'Erdgeschoss', '1keller': '1. Keller', '2keller': '2. Keller' };

  var klemmen = function (w, a, b) { return Math.max(a, Math.min(b, w)); };
  /* Handy quer (stil/quer.css): Schiene links und Tafel rechts wie am Computer, auch unter 768 px Breite */
  var flach = window.matchMedia('(orientation: landscape) and (max-height: 500px)');
  var schmal = function () { return window.innerWidth < 768 && !flach.matches; };
  /* Maßeinheit der Oberfläche (--e, spielwelt.css): ab 1440 px wachsen Marken, Schilder und Ränder mit dem Fenster */
  var U = 1;
  var einheit = function () { U = window.swEinheit ? window.swEinheit() : 1; };
  einheit();
  window.addEventListener('resize', einheit);
  /* Tafel unten: Handy und Tablet hoch; sonst steht sie rechts */
  var tafelUnten = function () { return schmal() || (!flach.matches && window.matchMedia('(orientation: portrait)').matches); };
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
    /* Ortsschilder und die Marken selbst (Pillnitz über Chemnitz bei 320 px): kein Stadtname darunter */
    var schilder = Array.prototype.map.call(flaeche.querySelectorAll('.sw-ort .sw-schild, .sw-ort:not([hidden]), .sw-pin:not([hidden])'), function (q) { return q.getBoundingClientRect(); }).filter(function (q) { return q.width; });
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
    trefferSetzen();
    var b = freierBereich();
    /* Maße der Marke wie im CSS (.sw-ort 58 px, Spitze 16 px unter dem Kasten; .sw-pin 52 px), Bildschirmmaßstab k */
    var k = istBurg ? 1 : klemmen(sicht.s / 1.1, 0.76, 1), halb = (istBurg ? 26 : 29) * k * U, oben = (istBurg ? 68 : 74) * k * U, unten = 16 * k * U;
    /* Burg: nur die gewählte Station steht auf dem Bild, die übrigen sind ausgeblendet und kein Hindernis */
    var kaesten = pins.filter(function (p) { return !p.hidden && (!istBurg || p.getAttribute('aria-pressed') === 'true'); }).map(function (p) {
      var x = sicht.tx + lage(p)[0] * sicht.s, y = sicht.ty + lage(p)[1] * sicht.s;
      return { p: p, l: x - halb, r: x + halb, t: y - oben, u: y - unten, gewaehlt: p.getAttribute('aria-pressed') === 'true' };
    });
    /* Reihenfolge: gewähltes Schild zuerst, dann die übrigen; jedes Schild meidet Marken und schon gesetzte Schilder */
    kaesten.sort(function (a, c) { return (c.gewaehlt ? 1 : 0) - (a.gewaehlt ? 1 : 0); });
    var gesetzt = [];
    function schnitt(q, o) { return Math.max(0, Math.min(q.r, o.r) - Math.max(q.l, o.l)) * Math.max(0, Math.min(q.u, o.u) - Math.max(q.t, o.t)); }
    if (!istBurg) ausweichen(kaesten, b, k, schnitt);
    /* Zoom-Spalte, Fundstück-Zähler und Umschalter über der Karte: kein Schild darunter (Stolpen bei 320 px) */
    var fr = flaeche.getBoundingClientRect();
    var knoepfe = Array.prototype.map.call(document.querySelectorAll('.sw-steuer, .sw-funde, .sw-umschalter' + (istBurg ? ', .sw-vermerk' : '')), function (el) {
      var r = el.getBoundingClientRect();
      return { l: r.left - fr.left, r: r.right - fr.left, t: r.top - fr.top, u: r.bottom - fr.top };
    }).filter(function (q) { return q.r > q.l; });
    /* Ortsnamen der Karte (Punkt und Schrift): kein Schild darüber (Dresden unter „Albrechtsburg“ bei 320 px) */
    var staedte = istBurg ? [] : Array.prototype.map.call(flaeche.querySelectorAll('.k-stadt'), function (el) {
      var r = el.getBoundingClientRect();
      return { l: r.left - fr.left, r: r.right - fr.left, t: r.top - fr.top, u: r.bottom - fr.top };
    }).filter(function (q) { return q.r > q.l; });
    /* Burg: leise Punkte der übrigen Stationen; das Schild legt sich lieber daneben, fällt ihretwegen aber nie weg */
    var punkte = !istBurg ? [] : pins.filter(function (p) { return !p.hidden && p.getAttribute('aria-pressed') !== 'true'; }).map(function (p) {
      var x = sicht.tx + lage(p)[0] * sicht.s, y = sicht.ty + lage(p)[1] * sicht.s;
      return { l: x - 12 * U, r: x + 12 * U, t: y - 12 * U, u: y + 12 * U };
    });
    kaesten.forEach(function (m) {
      var schild = m.p.querySelector('.sw-schild');
      /* ausgeblendetes Schild (data-seite aus) misst 0: Breite dann aus der Textlänge schätzen statt pauschal 200 px (sonst bleibt es aus) */
      var breit = (schild && schild.offsetWidth ? schild.offsetWidth : (schild ? (schild.textContent.length * 9.5 + 28) * U : 200 * U)) * k, hoch = (schild && schild.offsetHeight ? schild.offsetHeight : 34 * U) * k;
      var mitte = (m.t + m.u) / 2, mx = (m.l + m.r) / 2;
      var lagen = {
        rechts: { l: m.r + 8 * k * U, r: m.r + 8 * k * U + breit, t: mitte - hoch / 2, u: mitte + hoch / 2 },
        links: { l: m.l - 8 * k * U - breit, r: m.l - 8 * k * U, t: mitte - hoch / 2, u: mitte + hoch / 2 },
        unten: { l: mx - breit / 2, r: mx + breit / 2, t: m.u + 22 * k * U, u: m.u + 22 * k * U + hoch },
        oben: { l: mx - breit / 2, r: mx + breit / 2, t: m.t - 6 * k * U - hoch, u: m.t - 6 * k * U }
      };
      /* Vorzug: die Seite aus den Daten (data-seite-grund), dann am Handy unten, sonst rechts, links, unten, oben */
      var folge = schmal() ? ['unten', 'rechts', 'links', 'oben'] : ['rechts', 'links', 'unten', 'oben'];
      var reihe = [m.p.getAttribute('data-seite-grund') || folge[0]].concat(folge);
      /* Wertung: verdeckte Marken und Schilder plus doppelt gewichtete Fläche außerhalb der freien Fläche; die erste Seite mit 0 gewinnt */
      var bestes = null;
      reihe.forEach(function (seite) {
        var q = lagen[seite], aussen = (q.r - q.l) * (q.u - q.t) - schnitt(q, b);
        var wert = kaesten.reduce(function (n, o) { return o === m ? n : n + 3 * schnitt(q, o); }, 0)
          + gesetzt.reduce(function (n, o) { return n + schnitt(q, o); }, 0) + 2 * aussen
          + knoepfe.reduce(function (n, o) { return n + 2 * schnitt(q, o); }, 0)
          + staedte.reduce(function (n, o) { return n + 2 * schnitt(q, o); }, 0);
        var leise = punkte.reduce(function (n, o) { return n + schnitt(q, o) / 2; }, 0);
        if (!bestes || wert + leise < bestes[2]) bestes = [seite, wert, wert + leise];
      });
      /* Handy: verdeckt jede Seite etwas, entfällt das Schild (der Name steht groß in der Tafel darunter); auf der
         Sachsen-Karte bleibt das Schild des gewählten Orts stehen (große Marken, Pins der Burg liegen enger) */
      /* Handy quer wie Handy: lieber ohne Schild als ein Schild über einem anderen */
      var seite = bestes[1] > 0 && (schmal() || flach.matches) && !(m.gewaehlt && !istBurg && !flach.matches) ? 'aus' : bestes[0];
      if (seite !== 'aus') gesetzt.push(lagen[seite]);
      if (seite === 'rechts') m.p.removeAttribute('data-seite'); else m.p.setAttribute('data-seite', seite);
    });
  }
  /* Burg: Trefferfläche der nicht gewählten Stationen mittig um ihren Punkt, bis 44 px, aber nie über der Fläche einer anderen Station:
     liegen zwei Punkte näher beisammen, teilen sie den Platz in der Mitte (20.12.2026: bei 360 px überlappten die 52-px-Kästen über den
     Punkten, ein Tipp auf Station 1 traf Station 5). Neben der gewählten Marke endet die Fläche an deren Kasten, mindestens 24 px bleiben. */
  function trefferSetzen() {
    if (!istBurg) return;
    var HALB = 22 * U, MIN = 24 * U;
    var punkte = pins.filter(function (p) { return !p.hidden; }).map(function (p) {
      return { p: p, x: sicht.tx + lage(p)[0] * sicht.s, y: sicht.ty + lage(p)[1] * sicht.s, l: HALB, r: HALB, t: HALB, u: HALB, gewaehlt: p.getAttribute('aria-pressed') === 'true' };
    });
    var offene = punkte.filter(function (q) { return !q.gewaehlt; }), marke = punkte.filter(function (q) { return q.gewaehlt; })[0];
    offene.forEach(function (a, i) {
      offene.slice(i + 1).forEach(function (b) {
        var dx = b.x - a.x, dy = b.y - a.y;
        if (Math.abs(dx) >= 2 * HALB || Math.abs(dy) >= 2 * HALB) return;
        if (Math.abs(dx) >= Math.abs(dy)) {
          if (dx >= 0) { a.r = Math.min(a.r, dx / 2); b.l = Math.min(b.l, dx / 2); } else { a.l = Math.min(a.l, -dx / 2); b.r = Math.min(b.r, -dx / 2); }
        } else if (dy >= 0) { a.u = Math.min(a.u, dy / 2); b.t = Math.min(b.t, dy / 2); } else { a.t = Math.min(a.t, -dy / 2); b.u = Math.min(b.u, -dy / 2); }
      });
      if (marke) {
        /* Kasten der gewählten Marke: 52 px breit, 16 bis 68 px über ihrem Punkt; die Seite mit dem kleinsten Verlust weicht */
        var q = { l: marke.x - 26 * U, r: marke.x + 26 * U, t: marke.y - 68 * U, u: marke.y - 16 * U };
        if (a.x + a.r > q.l && a.x - a.l < q.r && a.y + a.u > q.t && a.y - a.t < q.u) {
          var wege = [['r', q.l - a.x], ['l', a.x - q.r], ['u', q.t - a.y], ['t', a.y - q.u]].sort(function (m, n) { return n[1] - m[1]; });
          var seite = wege[0][0], gegen = { r: 'l', l: 'r', u: 't', t: 'u' }[seite];
          a[seite] = Math.max(MIN - a[gegen], 0, Math.min(a[seite], wege[0][1]));
        }
      }
    });
    offene.forEach(function (a) {
      a.p.setAttribute('data-treffer', '');
      [['--zl', a.l], ['--zr', a.r], ['--zt', a.t], ['--zu', a.u]].forEach(function (v) { a.p.style.setProperty(v[0], v[1].toFixed(1) + 'px'); });
    });
  }
  /* Sachsen-Karte: Marken, die sich auf dem Bildschirm decken (Pillnitz unter Stolpen und Dresden bei 390 px),
     rücken zur Seite; eine Führungslinie zeigt vom versetzten Pin auf den echten Ort. Gewählte Marke zuerst, sie bleibt stehen. */
  function ausweichen(kaesten, b, k, schnitt) {
    var platz = [];
    var schildVorzug = function (o) {
      var sch = o.p.querySelector('.sw-schild');
      var br = (sch && sch.offsetWidth ? sch.offsetWidth : (sch ? (sch.textContent.length * 9.5 + 28) * U : 120 * U)) * k, ho = (sch && sch.offsetHeight ? sch.offsetHeight : 34 * U) * k;
      var seite = o.p.getAttribute('data-seite-grund') || (schmal() ? 'unten' : 'rechts');
      var mx = (o.l + o.r) / 2, mi = (o.t + o.u) / 2;
      if (seite === 'unten') return { l: mx - br / 2, r: mx + br / 2, t: o.u + 22 * k * U, u: o.u + 22 * k * U + ho };
      if (seite === 'links') return { l: o.l - 8 * k * U - br, r: o.l - 8 * k * U, t: mi - ho / 2, u: mi + ho / 2 };
      if (seite === 'oben') return { l: mx - br / 2, r: mx + br / 2, t: o.t - 6 * k * U - ho, u: o.t - 6 * k * U };
      return { l: o.r + 8 * k * U, r: o.r + 8 * k * U + br, t: mi - ho / 2, u: mi + ho / 2 };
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
            var x = d[0] / len * w * f, y = d[1] / len * (hh + 16 * k * U) * f;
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
    /* Burg: Heranzoomen wie vor der Erweiterung bis 2,4 × „altes Bild deckt die Fläche“, nicht weniger, weil das Bild größer wurde */
    var naeher = istBurg ? Math.max(f.width / 2360, f.height / 1640) * 2.4 : deckend * 2.4;
    /* gemalte Karte: 2,56 Bildpunkte je Kartenpunkt, darüber würde sie weich; sehr schmale Handys dürfen weiter heraus (ganz Sachsen links der Zoom-Spalte) */
    /* Sachsen: das gemalte Bild füllt die Fläche
       (cover); nur wo ganz Sachsen sonst nicht hineinpasst (Handy hochkant), darf es bis „ganz Sachsen“ kleiner werden, der Rand
       darüber und darunter ist dann die unscharfe Umgebung (spielwelt-karte.css .sw-karte--sachsen .sw-flaeche::before) */
    if (!istBurg) {
      var land = flaeche.querySelector('.k-land'), bb = land && land.getBBox ? land.getBBox() : null;
      var passt = bb && bb.width ? Math.min((f.width - 80) / (bb.width + 24), (f.height - 60) / (bb.height + 24)) : 0.3;
      return { min: Math.min(Math.max(f.width / WELT.w, f.height / WELT.h), passt), max: 1.5 };
    }
    /* Handy: die Burg deckt mindestens die volle Breite und das freie Band, sonst stünde ein kleines Bild mit harten Kanten da */
    /* Tablet hochkant (820 × 1180): wie am Handy, sonst schneidet „cover“ die Burg links und rechts ab */
    /* Das erweiterte Bild ist so hoch, dass es auch hochkant die ganze Fläche deckt (cover) und die Burg samt Domspitzen trotzdem
       in das freie Band passt; nie mehr unscharfe oder blaue Fläche über und unter dem Bild */
    if (tafelUnten()) return { min: deckend, max: naeher };
    /* Computer und Tablet: die Burg deckt immer die
       ganze Fläche neben der Leiste (cover), nie ein Bildrand mit leerer Fläche daneben */
    return { min: deckend, max: naeher };
  }
  function begrenzen() {
    var f = flaeche.getBoundingClientRect();
    var g = grenzen();
    sicht.s = klemmen(sicht.s, g.min, g.max);
    [['tx', f.width, W], ['ty', f.height, H]].forEach(function (a) {
      var inhalt = a[2] * sicht.s;
      /* Sachsen: an den Rand des gemalten Bilds gebunden (WELT, größer als die Kartenfläche); ist das Bild auf einer Achse
         kleiner als die Fläche, bleibt es ganz im Bild */
      if (!istBurg) {
        var x0 = (a[0] === 'tx' ? WELT.x : WELT.y) * sicht.s, ganz = (a[0] === 'tx' ? WELT.w : WELT.h) * sicht.s;
        if (ganz >= a[1]) sicht[a[0]] = klemmen(sicht[a[0]], a[1] - ganz - x0, -x0);
        else {
          /* kleiner als die Fläche (Handy hochkant, ganz herausgezoomt): mittig im freien Band zwischen Leisten und Tafel, nicht verschiebbar */
          var fbw = freierBereich(), mitte = a[0] === 'tx' ? (fbw.l + fbw.r) / 2 : (fbw.t + fbw.u) / 2;
          sicht[a[0]] = mitte - ganz / 2 - x0;
        }
      }
      /* Burg (auch Handy und Tablet hochkant): das erweiterte Bild deckt immer die ganze Fläche, Verschieben nur bis zum Bildrand;
         die Startansicht legt die Burg samt Marken in das freie Band zwischen Leisten und Tafel */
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
      if (!schmal() && sel === '.sw-geschosse') b.l = Math.max(b.l, r.right - f.left + 12 * U);
      else b.t = Math.max(b.t, r.bottom - f.top + 10 * U);
    });
    /* Handy quer: Zoom-Spalte steht links unter den Anzeigen, kein Ortsname darunter (Sachsen-Karte; die Burg braucht die
       ganze Breite links der Tafel, ihre Marken liegen rechts der Spalte) */
    var zoomSpalte = flach.matches && !istBurg && document.querySelector('.sw-steuer');
    if (zoomSpalte && zoomSpalte.getBoundingClientRect().width) b.l = Math.max(b.l, zoomSpalte.getBoundingClientRect().right - f.left + 8);
    var tafel = document.querySelector('.sw-karte-tafel:not([hidden])');
    if (tafel && body.getAttribute('data-sicht') !== 'liste') {
      var r = tafel.getBoundingClientRect();
      if (tafelUnten()) b.u = Math.min(b.u, r.top - f.top - 8 * U);
      else b.r = Math.min(b.r, r.left - f.left - 16 * U);
    }
    /* Lizenzvermerk über der Karte (kleine Handys): kein Pin darunter */
    var vermerk = document.querySelector('body.sw-karte .sw-vermerk');
    /* Burg: der kleine „i“-Knopf liegt über dem Hang, er verkleinert die Burg nicht (320 × 640: sonst stand sie daumennagelgroß da) */
    if (vermerk && schmal() && !istBurg) {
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
  /* Wie viele Ortsmarken und Ortsnamen (Punkt und Schrift) liegen unter einem Bedienelement über der Karte (Zähler, Zoom-Spalte) oder außerhalb? */
  function verdeckteMarken() {
    var fl = flaeche.getBoundingClientRect();
    return Array.prototype.filter.call(flaeche.querySelectorAll('.sw-ort:not([hidden]), .sw-pin:not([hidden]), .k-stadt'), function (el) {
      var r = el.getBoundingClientRect();
      if (!r.width) return false;
      return [[r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2]].some(function (p) {
        if (p[0] < fl.left || p[0] >= fl.right || p[1] < fl.top || p[1] >= fl.bottom) return true;
        var oben = document.elementFromPoint(p[0], p[1]);
        return !!oben && !oben.closest('.sw-flaeche') && !!oben.closest('.sw-steuer, .sw-hud, .sw-umschalter, .sw-funde');
      });
    }).length;
  }
  var randGanz = function () { return { l: 16 * U, t: 16 * U, r: 16 * U, u: 16 * U }; };
  function lage(pin) {
    return [parseFloat(pin.style.left) / 100 * W, parseFloat(pin.style.top) / 100 * H];
  }
  /* Burggebäude im gemalten Bild (altes Inhaltsmaß 2360 × 1640): links der dunkle Turm, oben die Domspitzen (sie reichen im erweiterten Bild
     bis 760 px über den alten Bildrand), unten der Sockel am Hang,
     rechts der Ostflügel bis zur Marke Schlosshof. Das Bild ist erweitert (data-burg-rand: links, oben), daher hier verschoben */
  var BURG_RAHMEN = (function () {
    var r = (flaeche.getAttribute('data-burg-rand') || '0 0').split(' ').map(Number);
    return [350 + r[0], -760 + r[1], 1700 + r[0], 1400 + r[1]];
  })();
  function startansicht(gleiten) {
    if (!istBurg) {
      /* Ganz Sachsen in die freie Fläche (Handy: 10 px Rand, Computer: Sachsen füllt die Fläche, Platz für Ruprecht) */
      var land = flaeche.querySelector('.k-land');
      var bb = land && land.getBBox ? land.getBBox() : null;
      if (bb && bb.width && schmal()) {
        /* Handy: liegt eine Ortsmarke oder ein Ortsname unter Zähler oder Zoom-Spalte (kleine Handys), Sachsen links neben die Spalte und
           etwas tiefer (Platz für das Schild über der gewählten Marke) */
        var steuer = document.querySelector('.sw-steuer'), fr = flaeche.getBoundingClientRect();
        var raender = [10];
        if (steuer && steuer.getBoundingClientRect().width) raender.push(Math.round(fr.right - steuer.getBoundingClientRect().left) + 6);
        var vorher = { s: sicht.s, tx: sicht.tx, ty: sicht.ty }, beste = 10, wenigste = Infinity;
        raender.forEach(function (r) {
          if (wenigste === 0) return;
          einpassen(bb.x, bb.y, bb.x + bb.width, bb.y + bb.height, { l: 10, t: r > 10 ? 44 : 10, r: r, u: 10 }, 9, false);
          var n = verdeckteMarken();
          if (n < wenigste) { wenigste = n; beste = r; }
        });
        if (gleiten) { sicht.s = vorher.s; sicht.tx = vorher.tx; sicht.ty = vorher.ty; anwenden(false); void flaeche.offsetWidth; }
        einpassen(bb.x, bb.y, bb.x + bb.width, bb.y + bb.height, { l: 10, t: beste > 10 ? 44 : 10, r: beste, u: 10 }, 9, gleiten);
      }
      else if (bb && bb.width) einpassen(bb.x - 12, bb.y - 12, bb.x + bb.width + 12, bb.y + bb.height + 12, { l: 16 * U, t: 8 * U, r: 16 * U, u: 16 * U }, 9, gleiten);
      else einpassen(0, 0, W, H, randGanz(), 9, gleiten);
      return;
    }
    /* Burg: die ganze
       Burg mit Dächern, Türmen und Mauern samt allen Marken in die freie Fläche einpassen (Inhaltsmaß BURG_RAHMEN), aus der Größe der
       Fläche gerechnet; „cover“ (grenzen) bleibt die Untergrenze, damit nie ein leerer Streifen neben dem Bild steht */
    var sichtbar = pins.filter(function (p) { return !p.hidden; });
    var xs = sichtbar.map(function (p) { return lage(p)[0]; }).concat([BURG_RAHMEN[0], BURG_RAHMEN[2]]);
    var ys = sichtbar.map(function (p) { return lage(p)[1]; }).concat([BURG_RAHMEN[1], BURG_RAHMEN[3]]);
    var rand = schmal() ? { l: 8, t: 8, r: 8, u: 4 } : { l: 12 * U, t: 12 * U, r: 12 * U, u: 12 * U };
    if (flach.matches) {
      burgFlach(Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys), gleiten);
      return;
    }
    /* Handy: rechts steht die Zoom-Spalte über der Karte, keine Marke darunter */
    var steuer = document.querySelector('.sw-steuer');
    if (schmal() && steuer && steuer.getBoundingClientRect().width) rand.r = Math.round(flaeche.getBoundingClientRect().right - steuer.getBoundingClientRect().left) + 6;
    einpassen(Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys), rand, 9, gleiten);
  }
  /* Handy quer (seit 20.12.2026 mit fester Spalte rechts, stil/quer.css): die Karte hat die volle Höhe für sich, die ganze Burg
     von den Domspitzen bis zum Hang steht darin. Rechts bündig, damit die Spitzen frei neben Zurück-Knopf und Zähler links oben stehen
     (vorher füllte die Burg die Breite und die Domspitzen lagen 168 px über dem Rand). */
  function burgFlach(x0, y0, x1, y1, gleiten) {
    var f = flaeche.getBoundingClientRect(), g = grenzen(), oben = 8 * U, rechts = 22 * U;
    var s = klemmen(Math.min((f.height - 2 * oben) / Math.max(1, y1 - y0), (f.width - oben - rechts) / Math.max(1, x1 - x0)), g.min, g.max);
    sicht.s = s;
    sicht.tx = f.width - rechts - x1 * s;
    sicht.ty = (f.height - (y1 - y0) * s) / 2 - y0 * s;
    begrenzen();
    anwenden(gleiten);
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
  /* Burg ab Tabletbreite: um die gewählte Marke Platz für Namensschild (rechts) und Ihr-Figur (oben oder unten), frei von Zähler,
     Stockwerken und Stationskarte. Deckt das Bild die Fläche schon und lässt sich nicht weiter schieben, geht die Ansicht näher heran
     (1024 px: Marke lag halb unter dem Stockwerk-Kasten) */
  var um = function () { return { l: 40 * U, t: 100 * U, r: 180 * U, u: 180 * U }; };
  function burgFrei(p, b) {
    var UM = um();
    var sx = sicht.tx + p[0] * sicht.s, sy = sicht.ty + p[1] * sicht.s;
    return sx - UM.l >= b.l && sx + UM.r <= b.r && sy - UM.t >= b.t && sy + UM.u <= b.u;
  }
  /* Marke ganz in der Fläche und nicht unter Kopfleiste, Stockwerken, Knöpfen oder Tafel */
  function markeSichtbar(pin) {
    var m = (pin.querySelector('.sw-medaille') || pin).getBoundingClientRect(), fl = flaeche.getBoundingClientRect();
    if (m.left < fl.left || m.top < fl.top || m.right > fl.right || m.bottom > fl.bottom) return false;
    return [[m.left + 3, m.top + 3], [m.right - 3, m.top + 3], [m.left + 3, m.bottom - 3], [m.right - 3, m.bottom - 3]].every(function (q) {
      var oben = document.elementFromPoint(q[0], q[1]);
      return !oben || !!oben.closest('.sw-flaeche');
    });
  }
  function zeigen(pin, gleiten) {
    if (!pin) return;
    var p = lage(pin);
    var b = freierBereich();
    /* Burg ab Tabletbreite: nie heranzoomen (sonst ist nur ein Teil der Burg sichtbar). Liegt die Marke frei, bleibt die Ansicht;
       sonst nur verschieben, soweit das Bild es zulässt */
    if (istBurg && !schmal()) {
      if (burgFrei(p, b) || markeSichtbar(pin)) return;
      var UM = um();
      sicht.tx = (b.l + UM.l + b.r - UM.r) / 2 - p[0] * sicht.s;
      sicht.ty = (b.t + UM.t + b.u - UM.u) / 2 - p[1] * sicht.s;
      begrenzen();
      anwenden(gleiten !== false);
      return;
    }
    /* Burg am Handy: sichtbare Marke nicht anfahren, die ganze Burg bleibt im Bild */
    if (istBurg && markeSichtbar(pin)) return;
    var sx = sicht.tx + p[0] * sicht.s;
    var sy = sicht.ty + p[1] * sicht.s;
    var rechts = schmal() ? 150 : 190 * U, r48 = 48 * U, r90 = 90 * U, r24 = 24 * U;
    /* nur die Achse verschieben, auf der der Pin herausragt: sonst rutscht beim Direktaufruf (?station=&stockwerk=) das Schild
       der gewählten Station unter die Kopfleiste, obwohl nur die Tafel rechts im Weg war */
    var ausX = sx < b.l + r48 || sx > b.r - rechts, ausY = sy < b.t + r90 || sy > b.u - r24;
    if (!ausX && !ausY) return;
    if (ausX) sicht.tx = (b.l + b.r - rechts + r48) / 2 - p[0] * sicht.s;
    if (ausY) sicht.ty = (b.t + r90 + b.u - r24) / 2 - p[1] * sicht.s;
    begrenzen();
    anwenden(gleiten !== false);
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
    var schritt = 80 * U;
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
      else if (istBurg) startansicht(true); /* „Ganze Burg zeigen“: die Burg samt Domspitzen, nicht die ganze erweiterte Fläche */
      else einpassen(0, 0, W, H, randGanz(), 9, true);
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
