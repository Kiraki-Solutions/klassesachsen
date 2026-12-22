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
    if (istBurg) return;
    var f = flaeche.getBoundingClientRect();
    var kopf = document.querySelector('.kopf');
    var oben = Math.max(f.top, kopf ? kopf.getBoundingClientRect().bottom : 0);
    /* Ortsschilder und die Marken selbst (Pillnitz über Chemnitz bei 320 px): kein Stadtname darunter */
    var schilder = Array.prototype.map.call(flaeche.querySelectorAll('.sw-ort .sw-schild, .sw-ort:not([hidden]), .sw-pin:not([hidden])'), function (q) { return q.getBoundingClientRect(); }).filter(function (q) { return q.width; });
    /* Hasel, ihre Blase und die Ortskarte: ein Name liegt nie halb dahinter („YERN“ am Computer) */
    var davor = [];
    document.querySelectorAll('.sw-figur--karte, .sw-blase--karte, .sw-seite > .sw-fund, .sw-karte-tafel:not([hidden])').forEach(function (q) {
      var r = q.getBoundingClientRect();
      if (!r.width) return;
      if (q.matches('.sw-karte-tafel')) r = { left: r.left, right: r.right, width: r.width, top: tafelOben(r), bottom: r.bottom, height: r.bottom - tafelOben(r) };
      /* Umriss des Bilds 3d/ruprecht.webp in drei Stufen (Höhe von, bis, rechter Rand): oben Kopf und Arm, darunter schmaler */
      (q.classList.contains('sw-figur--karte') ? [[0, 0.5, 1], [0.5, 0.86, 0.86], [0.86, 1, 0.93]] : [[0, 1, 1]]).forEach(function (u) {
        davor.push({ left: r.left, right: r.left + r.width * u[2] + 4, top: r.top + r.height * u[0], bottom: r.top + r.height * u[1] });
      });
    });
    var frei = function (r, liste) { return !liste.some(function (q) { return r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top; }); };
    flaeche.querySelectorAll('.k-nachbar, .k-stadt, .k-stadtname').forEach(function (n) {
      n.classList.remove('k-aus');
      /* data-lagen: Ersatzlagen im selben Land (bauteile.mjs), die erste freie gilt */
      var lagen = (n.getAttribute('data-lagen') || '').split(' ').filter(Boolean).map(function (w) { return w.split(',').map(Number); });
      var m = n.getBoundingClientRect(), x0 = Number(n.getAttribute('x')), y0 = Number(n.getAttribute('y')), gut = !m.width;
      (lagen.length ? lagen : [[x0, y0]]).some(function (w) {
        if (gut) return true;
        var dx = (w[0] - x0) * sicht.s, dy = (w[1] - y0) * sicht.s;
        var r = { left: m.left + dx, right: m.right + dx, top: m.top + dy, bottom: m.bottom + dy };
        /* auch Stadtnamen unter einem Ortsschild ausblenden */
        gut = frei(r, schilder) && frei(r, davor) && r.left >= f.left + 2 && r.right <= f.right - 2 && r.top >= oben + 2 && r.bottom <= f.bottom - 2;
        if (gut && (dx || dy)) { n.setAttribute('x', w[0]); n.setAttribute('y', w[1]); }
        return gut;
      });
      n.classList.toggle('k-aus', !gut);
    });
  }
  /* Oberkante der höchsten Ortskarte: die Karten sind verschieden hoch (Stolpen, Pillnitz mit Hinweis). Schilder und Ortsnamen rechnen
     immer mit der höchsten, sonst läge nach dem Antippen eines davon unter der Karte oder müsste springen (1366 × 768) */
  var hoechste = { mass: '', h: 0 };
  function tafelOben(r) {
    var mass = window.innerWidth + 'x' + window.innerHeight;
    if (hoechste.mass !== mass) {
      hoechste = { mass: mass, h: 0 };
      document.querySelectorAll('.sw-karte-tafel').forEach(function (t) {
        var zu = t.hidden;
        t.hidden = false;
        if (!t.hasAttribute('data-offen')) hoechste.h = Math.max(hoechste.h, t.offsetHeight);
        t.hidden = zu;
      });
    }
    return tafelUnten() ? r.top : Math.min(r.top, r.bottom - hoechste.h);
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
      return { p: p, x: x, y: y, l: x - halb, r: x + halb, t: y - oben, u: y - unten, gewaehlt: p.getAttribute('aria-pressed') === 'true' };
    });
    /* Reihenfolge: gewähltes Schild zuerst, dann die übrigen; jedes Schild meidet Marken und schon gesetzte Schilder */
    /* Sachsen-Karte: feste Reihenfolge, sonst tauschten Marken und Schilder bei jedem Antippen die Plätze */
    if (istBurg) kaesten.sort(function (a, c) { return (c.gewaehlt ? 1 : 0) - (a.gewaehlt ? 1 : 0); });
    var gesetzt = [];
    function schnitt(q, o) { return Math.max(0, Math.min(q.r, o.r) - Math.max(q.l, o.l)) * Math.max(0, Math.min(q.u, o.u) - Math.max(q.t, o.t)); }
    if (!istBurg) ausweichen(kaesten, k);
    /* Zoom-Spalte, Fundstück-Zähler und Umschalter über der Karte: kein Schild darunter (Stolpen bei 320 px) */
    var fr = flaeche.getBoundingClientRect();
    var knoepfe = Array.prototype.map.call(document.querySelectorAll('.sw-steuer, .sw-funde, .sw-umschalter' + (istBurg ? ', .sw-vermerk' : '')), function (el) {
      var r = el.getBoundingClientRect();
      return { l: r.left - fr.left, r: r.right - fr.left, t: r.top - fr.top, u: r.bottom - fr.top };
    }).filter(function (q) { return q.r > q.l; });
    /* Ortsnamen der Karte (Punkt und Schrift): kein Schild darüber (Dresden unter „Albrechtsburg“ bei 320 px) */
    /* die Karte gleitet noch: gerechnet wird mit ihrem Ziel (gleicher Maßstab) */
    var er = ebene.getBoundingClientRect(), rueckt = [sicht.tx - (er.left - fr.left), sicht.ty - (er.top - fr.top)];
    if (Math.abs(er.width - W * sicht.s) > 1) rueckt = [0, 0];
    var staedte = istBurg ? [] : Array.prototype.map.call(flaeche.querySelectorAll('.k-stadt'), function (el) {
      var r = el.getBoundingClientRect();
      if (window.getComputedStyle(el).visibility === 'hidden') return { l: 0, r: 0, t: 0, u: 0 };
      return { l: r.left - fr.left + rueckt[0], r: r.right - fr.left + rueckt[0], t: r.top - fr.top + rueckt[1], u: r.bottom - fr.top + rueckt[1] };
    }).filter(function (q) { return q.r > q.l; });
    if (!istBurg) {
      /* Computer: die Ortskarte steht nur unten rechts, darüber ist Platz für Schilder; Hasel und ihre Blase bleiben frei */
      if (!tafelUnten()) b.r = fr.width;
      document.querySelectorAll('.sw-karte-tafel:not([hidden]), .sw-figur--karte, .sw-blase--karte, .sw-seite > .sw-fund').forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width) knoepfe.push({ l: r.left - fr.left, r: r.right - fr.left, t: (el.matches('.sw-karte-tafel') ? tafelOben(r) : r.top) - fr.top, u: r.bottom - fr.top });
      });
      ortsSchilder(kaesten, b, k, knoepfe, staedte, schnitt);
      return;
    }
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
  /* Sachsen-Karte: jeder Ort trägt immer seinen Namen. Alle Schilder werden gemeinsam gesetzt, dazu der Platz der Ihr-Figur neben jedem
     Ort (karte-auswahl.js wirSetzen). Vorher nacheinander: „Albrechtsburg“ nahm am Handy den letzten freien Platz, „Stolpen“ blieb ohne
     Namen. Nichts verdeckt Marken, andere Schilder oder Knöpfe; ein Stadtname weicht nur, wenn es sonst
     nicht geht (namenKlemmen). Die Auswahl spielt keine Rolle, die Schilder bleiben beim Antippen stehen. */
  var SEITEN = ['rechts', 'links', 'unten', 'oben', 'links-tief', 'rechts-tief', 'links-hoch', 'rechts-hoch'];
  var schildStand = null;
  function ortsSchilder(kaesten, b, k, knoepfe, staedte, schnitt) {
    var e = k * U, luft = 3 * U, FIG = (parseFloat(window.getComputedStyle(document.querySelector('[data-wir]') || ebene).width) || 80 * U) * k;
    var flaecheVon = function (q) { return (q.r - q.l) * (q.u - q.t); };
    /* hart: verdeckt etwas oder ragt aus der freien Fläche; weich: ein Stadtname müsste weichen */
    var hart = function (q, dinge) { return dinge.reduce(function (n, o) { var v = schnitt(q, o); return n + (v > 0 ? 3000 + 10 * v : 0); }, 0); };
    var draussen = function (q) { var v = flaecheVon(q) - schnitt(q, b); return v > 1 ? 3000 + 10 * v : 0; };
    /* Steht ein Schild näher an einer fremden Marke als an der eigenen, liest man es als deren Namen (Stolpen über Pillnitz) */
    var abstand = function (q, o) { return Math.hypot(Math.max(0, o.l - q.r, q.l - o.r), Math.max(0, o.t - q.u, q.t - o.u)); };
    var fremdNah = function (q, m, fremde) { var d = abstand(q, m); return fremde.reduce(function (n, o) { return n + (abstand(q, o) < d + 10 * e ? 1200 : 0); }, 0); };
    var weich = function (q) { return staedte.reduce(function (n, o) { return n + (schnitt(q, o) > 0 ? 900 : 0); }, 0); };
    var orte = kaesten.map(function (m) {
      var schild = m.p.querySelector('.sw-schild'), breit = ((schild && schild.offsetWidth) || 120 * U) * k, hoch = ((schild && schild.offsetHeight) || 34 * U) * k;
      var mitte = (m.t + m.u) / 2, mx = (m.l + m.r) / 2, grund = m.p.getAttribute('data-seite-grund');
      var kasten = function (x, y, w, h) { return { l: x - w / 2 - luft, r: x + w / 2 + luft, t: y - h / 2 - luft, u: y + h / 2 + luft }; };
      var re = m.r + 8 * e + breit / 2, li = m.l - 8 * e - breit / 2;
      var fremde = kaesten.filter(function (o) { return o !== m; });
      var lagen = { rechts: [re, mitte], links: [li, mitte], unten: [mx, m.u + 22 * e + hoch / 2], oben: [mx, m.t - 6 * e - hoch / 2],
        'links-tief': [li, mitte + 36 * e], 'rechts-tief': [re, mitte + 36 * e], 'links-hoch': [li, mitte - 36 * e], 'rechts-hoch': [re, mitte - 36 * e] };
      var plaetze = SEITEN.map(function (seite, i) {
        /* Ragt das Schild über den Rand oder unter einen Knopf, rückt es seitlich (320 px: „Albrechtsburg“ stand 6 px über dem Rand):
           neben der Marke nur so weit, dass es sie nicht deckt, darüber und darunter bis fast zu seinem Ende */
        var darf = seite === 'oben' || seite === 'unten' ? breit / 2 - 10 * e : seite === 'links' || seite === 'rechts' ? 4 * e : 26 * e;
        var q0 = kasten(lagen[seite][0], lagen[seite][1], breit, hoch), wege = [0, b.l + 2 - q0.l, b.r - 2 - q0.r];
        knoepfe.forEach(function (o) { if (schnitt(q0, o) > 0) wege.push(o.l - 2 - q0.r, o.r + 2 - q0.l); });
        return wege.filter(function (w, n) { return !n || (Math.abs(w) <= darf && Math.abs(w) > 0.5); }).map(function (w) {
          var q = { l: q0.l + w, r: q0.r + w, t: q0.t, u: q0.u };
          return { seite: seite, q: q, dx: w, wert: hart(q, fremde) + hart(q, knoepfe) + draussen(q) + weich(q) + fremdNah(q, m, fremde) + (seite === grund ? 0 : 20 + 12 * i) + Math.abs(w) };
        }).sort(function (x, y) { return x.wert - y.wert; })[0];
      });
      /* Plätze der Ihr-Figur (Füße am Ort): über der Marke, daneben, darunter, über dem Schild */
      var gross = { l: m.l - 4 * e, r: m.r + 4 * e, t: m.t - 4 * e, u: m.u + 12 * e };
      var figuren = [[0, m.t - 12 * e - FIG / 2], [-1, m.u - FIG / 2], [1, m.u - FIG / 2], [0, m.u + 22 * e + FIG / 2], [0, m.t - 12 * e - hoch - 6 * e - FIG / 2], [-1, m.u + FIG * .2], [1, m.u + FIG * .2]].map(function (f, i) {
        var q = kasten(mx + f[0] * ((m.r - m.l) / 2 + 10 * e + FIG / 2), f[1], FIG * .8, FIG);
        return { q: q, wert: hart(q, fremde.concat([gross])) + hart(q, knoepfe) + draussen(q) + weich(q) + 30 * i };
      }).filter(function (f) { return f.wert < 9000; });
      return { p: m.p, plaetze: plaetze, figuren: figuren };
    });
    /* Die Namen stehen zueinander wie die Orte: „Pillnitz“ nie östlich oder nördlich von „Stolpen“ (Kindersicht 22.12.2026) */
    var kippt = function (i, q, j, o) {
      var ox = kaesten[i].x0 - kaesten[j].x0, oy = kaesten[i].y0 - kaesten[j].y0, sx = (q.l + q.r - o.l - o.r) / 2, sy = (q.t + q.u - o.t - o.u) / 2;
      return ox * sx + oy * sy < 0.25 * Math.hypot(ox, oy) * Math.hypot(sx, sy) ? 20000 : 0;
    };
    var bestes = null, alt = null, wahl = [];
    (function weiter(i, wert) {
      if (bestes && wert >= bestes.wert && !schildStand) return;
      if (i < orte.length) {
        orte[i].plaetze.forEach(function (pl) { wahl[i] = pl; weiter(i + 1, wert + pl.wert + wahl.slice(0, i).reduce(function (n, o, j) { return n + hart(pl.q, [o.q]) + kippt(i, pl.q, j, o.q); }, 0)); });
        return;
      }
      orte.forEach(function (o) {
        wert += o.figuren.reduce(function (n, f) { return n <= f.wert ? n : Math.min(n, f.wert + wahl.reduce(function (z, w) { return z + (schnitt(f.q, w.q) > 0 ? 2500 : 0); }, 0)); }, 4000);
      });
      var name = wahl.map(function (w) { return w.seite; }).join(' ');
      if (!bestes || wert < bestes.wert) bestes = { wert: wert, name: name, seiten: wahl.slice() };
      if (name === schildStand) alt = { wert: wert, name: name, seiten: wahl.slice() };
    })(0, 0);
    /* beim Schieben und Antippen bleibt die Anordnung, solange keine andere deutlich besser ist */
    var nimm = alt && alt.wert <= bestes.wert + 60 ? alt : bestes;
    schildStand = nimm.name;
    orte.forEach(function (o, i) {
      var w = nimm.seiten[i];
      if (w.seite === 'rechts') o.p.removeAttribute('data-seite'); else o.p.setAttribute('data-seite', w.seite);
      /* Versatz im Maß der Marke (Bildschirm = Marke × k) */
      if (w.dx) o.p.style.setProperty('--sx', (w.dx / k).toFixed(1) + 'px'); else o.p.style.removeProperty('--sx');
    });
  }
  /* Burg: Trefferfläche der nicht gewählten Stationen mittig um ihren Punkt, bis 44 px, aber nie über der Fläche einer anderen Station:
     liegen zwei Punkte näher beisammen, teilen sie den Platz in der Mitte (20.12.2026: bei 360 px überlappten die 52-px-Kästen über den
     Punkten, ein Tipp auf Station 1 traf Station 5). Neben der gewählten Marke endet die Fläche vor deren Kasten.
     Abstand (Lückenprüfung 20.12.2026 B6): zwischen zwei Trefferflächen bleiben mindestens 8 px frei, auch zur
     gewählten Marke; ein Tipp in die Lücke trifft keine Station. Wird eine Fläche dadurch schmaler als 24 px, wächst sie zur freien
     Gegenseite, nie in den Abstand. */
  function trefferSetzen() {
    if (!istBurg) return;
    var HALB = 22 * U, MIN = 24 * U, LUECKE = 8 * U + 0.5; // ein halbes Pixel Reserve: die Flächen werden auf Zehntel gerundet
    var punkte = pins.filter(function (p) { return !p.hidden; }).map(function (p) {
      return { p: p, x: sicht.tx + lage(p)[0] * sicht.s, y: sicht.ty + lage(p)[1] * sicht.s, l: HALB, r: HALB, t: HALB, u: HALB, fest: {}, gewaehlt: p.getAttribute('aria-pressed') === 'true' };
    });
    var offene = punkte.filter(function (q) { return !q.gewaehlt; }), marke = punkte.filter(function (q) { return q.gewaehlt; })[0];
    var kuerzen = function (a, seite, wert) { if (wert < a[seite]) { a[seite] = wert; a.fest[seite] = true; } };
    offene.forEach(function (a, i) {
      offene.slice(i + 1).forEach(function (b) {
        var dx = b.x - a.x, dy = b.y - a.y;
        if (Math.abs(dx) >= 2 * HALB + LUECKE || Math.abs(dy) >= 2 * HALB + LUECKE) return;
        if (Math.abs(dx) >= Math.abs(dy)) {
          var hx = (Math.abs(dx) - LUECKE) / 2;
          if (dx >= 0) { kuerzen(a, 'r', hx); kuerzen(b, 'l', hx); } else { kuerzen(a, 'l', hx); kuerzen(b, 'r', hx); }
        } else {
          var hy = (Math.abs(dy) - LUECKE) / 2;
          if (dy >= 0) { kuerzen(a, 'u', hy); kuerzen(b, 't', hy); } else { kuerzen(a, 't', hy); kuerzen(b, 'u', hy); }
        }
      });
      if (marke) {
        /* Kasten der gewählten Marke: 52 px breit, 16 bis 68 px über ihrem Punkt, dazu der Abstand; die Seite mit dem kleinsten Verlust weicht */
        var q = { l: marke.x - 26 * U - LUECKE, r: marke.x + 26 * U + LUECKE, t: marke.y - 68 * U - LUECKE, u: marke.y - 16 * U + LUECKE };
        if (a.x + a.r > q.l && a.x - a.l < q.r && a.y + a.u > q.t && a.y - a.t < q.u) {
          var wege = [['r', q.l - a.x], ['l', a.x - q.r], ['u', q.t - a.y], ['t', a.y - q.u]].sort(function (m, n) { return n[1] - m[1]; });
          kuerzen(a, wege[0][0], wege[0][1]);
        }
      }
    });
    /* Mindestmaß 24 px je Achse: die Fläche wächst zur Seite, die keine Nachbarin begrenzt */
    offene.forEach(function (a) {
      [['l', 'r'], ['t', 'u']].forEach(function (achse) {
        var fehlt = MIN - (a[achse[0]] + a[achse[1]]);
        if (fehlt <= 0) return;
        var frei = achse.filter(function (s) { return !a.fest[s]; });
        if (frei.length) frei.forEach(function (s) { a[s] += fehlt / frei.length; });
      });
    });
    offene.forEach(function (a) {
      a.p.setAttribute('data-treffer', '');
      [['--zl', a.l], ['--zr', a.r], ['--zt', a.t], ['--zu', a.u]].forEach(function (v) { a.p.style.setProperty(v[0], v[1].toFixed(1) + 'px'); });
    });
  }
  /* Sachsen-Karte: Marken, die sich auf dem Bildschirm decken (Pillnitz und Stolpen am Handy), rücken genau
     auf der Linie zwischen ihren echten Orten auseinander, jede um die Hälfte; ein Punkt mit kurzer Linie zeigt den echten Ort. Der
     Versatz hängt nur vom Maßstab ab, nie von Tafel, Auswahl oder Verschieben: eine Nadel bleibt an ihrem Platz auf dem Kartenbild
     (Kindersicht 22.12.2026: „Mehr“ setzte Pillnitz über Stolpen) */
  function ausweichen(kaesten, k) {
    var soll = 68 * k * U; /* zwei Marken von 58, eine davon gewählt und 14 % größer */
    kaesten.forEach(function (m) { m.x0 = m.x; m.y0 = m.y; });
    for (var runde = 0; runde < 12; runde++) {
      kaesten.forEach(function (a, i) {
        kaesten.slice(i + 1).forEach(function (c) {
          var fehlt = soll - Math.hypot(c.x - a.x, c.y - a.y), dx = c.x0 - a.x0, dy = c.y0 - a.y0, d = Math.hypot(dx, dy);
          if (fehlt < 0.1 || !d) return;
          a.x -= dx / d * fehlt / 2; a.y -= dy / d * fehlt / 2;
          c.x += dx / d * fehlt / 2; c.y += dy / d * fehlt / 2;
        });
      });
    }
    kaesten.forEach(function (m) {
      var dx = m.x - m.x0, dy = m.y - m.y0, weg = Math.hypot(dx, dy);
      if (weg < 1) { dx = 0; dy = 0; weg = 0; }
      m.l += dx; m.r += dx; m.t += dy; m.u += dy;
      if (weg) {
        m.p.style.setProperty('--ax', dx.toFixed(1) + 'px');
        m.p.style.setProperty('--ay', dy.toFixed(1) + 'px');
        /* Linie in Markenmaß (Bildschirm = Marke × k): Länge und Winkel zur echten Lage */
        m.p.style.setProperty('--fl', (weg / k).toFixed(1) + 'px');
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
        /* „Mehr“ offen: das Bild muss nur den Rest über der Tafel decken */
        var offen = a[0] === 'ty' && offeneTafel();
        if (offen) a[1] = Math.min(a[1], offen.getBoundingClientRect().top - f.top + 24 * U);
        if (ganz >= a[1]) sicht[a[0]] = klemmen(sicht[a[0]], a[1] - ganz - x0, offen && vorMehr ? Math.max(-x0, vorMehr.ty) : -x0); /* offen: oben so viel Umgebung wie zugeklappt, sonst lagen Marken unter dem Kopf (375 px) */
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
      var fund = document.querySelector('.sw-seite > .sw-fund:not([hidden])'), fr = fund && fund.getBoundingClientRect();
      if (tafelUnten()) b.u = Math.min(b.u, (fr && fr.height ? Math.min(fr.top, r.top) : r.top) - f.top - 8 * U);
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
    var offen = offeneTafel();
    if (offen) { /* Maßstab immer wie bei zugeklappter Tafel, danach rückt die Karte in das Band */
      offen.removeAttribute('data-offen');
      startansicht(false);
      offen.setAttribute('data-offen', '');
      vorMehr = null;
      bandHalten(gleiten);
      return;
    }
    if (!istBurg) {
      /* Ganz Sachsen in die freie Fläche (Handy: 10 px Rand, Computer: Sachsen füllt die Fläche, Platz für Hasel) */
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
        /* Ohne Zoom-Spalte: Sachsen ist hochkant breiter als das freie Band
           und füllte nur rund zwei Drittel seiner Höhe. Die Karte geht so weit heran, dass das Land rund 85 % des Bands
           zwischen Kopf und Ortskarte füllt (92 % des freien Bereichs ohne Rand) (mindestens 80 %); dafür reicht das Land links und
           rechts höchstens um je 16 % seiner
           Breite über den Rand hinaus. Alle drei Quest-Orte liegen in der Mitte und bleiben im Bild. */
        var schnitt = 0;
        if (beste === 10) {
          var fbs = freierBereich(), bwS = fbs.r - fbs.l - 20, bhS = fbs.u - fbs.t - 20;
          var sBreite = bwS / bb.width, sHoehe = 0.92 * bhS / bb.height;
          if (sHoehe > sBreite) schnitt = Math.min(0.16, (1 - bwS / (bb.width * sHoehe)) / 2);
        }
        einpassen(bb.x + bb.width * schnitt, bb.y, bb.x + bb.width * (1 - schnitt), bb.y + bb.height, { l: 10, t: beste > 10 ? 44 : 10, r: beste, u: 10 }, 9, gleiten);
      }
      else if (bb && bb.width) einpassen(bb.x - 12, bb.y - 12, bb.x + bb.width + 12, bb.y + bb.height + 12, { l: 16 * U, t: 8 * U, r: 16 * U, u: 16 * U }, 9, gleiten);
      else einpassen(0, 0, W, H, randGanz(), 9, gleiten);
      /* Kleine Handys quer (740 × 360): füllt Sachsen die Fläche, stand Stolpen unter der Ortskarte; dann geht die Karte näher heran und nach links */
      var fb = freierBereich(), weg = Math.max.apply(null, pins.map(function (p) { return sicht.tx + lage(p)[0] * sicht.s; })) + 40 * U - fb.r;
      /* ebenso am Computer mit größerer Schrift: die Ortskarte ist breiter, Stolpen und Pillnitz lagen halb darunter (22.12.2026) */
      var breiteTafel = !schmal() && !tafelUnten() && /gross/.test(document.documentElement.getAttribute('data-einst-schrift') || '');
      if (weg > 0 && (flach.matches || breiteTafel)) {
        /* so weit heran, dass das gemalte Bild rechts unter der Ortskarte noch reicht und alle Orte links daneben stehen */
        var ox = pins.map(function (p) { return lage(p)[0]; }), oy = pins.map(function (p) { return lage(p)[1]; }), ff = flaeche.getBoundingClientRect(), gr = grenzen();
        sicht.s = klemmen((ff.width - fb.r + 44 * U) / (WELT.x + WELT.w - Math.max.apply(null, ox)), gr.min, gr.max);
        sicht.tx = ff.width - (WELT.x + WELT.w) * sicht.s;
        sicht.ty = (fb.t + fb.u) / 2 + 30 * U - (Math.min.apply(null, oy) + Math.max.apply(null, oy)) / 2 * sicht.s;
        begrenzen(); anwenden(gleiten);
      }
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
    /* Handy, flaches Band (Hasels Satz zum Fundstück über der Tafel, sehr große Schrift): die gewählte Marke lag unter der Tafel
       (22.12.2026). Das Bild deckt die Fläche schon genau, darum so weit heran, dass die Marke am unteren Rand des Bands frei steht */
    var wahl = sichtbar.filter(function (p) { return p.getAttribute('aria-pressed') === 'true'; })[0];
    if (!schmal() || !wahl) return;
    var ort = lage(wahl), soll = freierBereich().u - 8 * U, x = sicht.tx + ort[0] * sicht.s;
    if (sicht.ty + ort[1] * sicht.s <= soll) return;
    sicht.s = klemmen(Math.max(sicht.s, (flaeche.getBoundingClientRect().height - soll) / (H - ort[1])), grenzen().min, grenzen().max);
    sicht.tx = x - ort[0] * sicht.s;
    sicht.ty = soll - ort[1] * sicht.s;
    begrenzen();
    anwenden(gleiten);
  }
  /* Seite in der Liste geöffnet: die Startansicht rechnete ohne Tafel, zurück auf der Karte lag die gewählte Marke darunter (22.12.2026).
     Beim Wechsel zur Karte neu einpassen, solange niemand geschoben oder gezoomt hat (karte-auswahl.js, resize) */
  if (window.MutationObserver) new MutationObserver(function () {
    if (body.getAttribute('data-sicht') === 'karte' && !benutzt) window.dispatchEvent(new Event('resize'));
  }).observe(body, { attributes: true, attributeFilter: ['data-sicht'] });
  /* „Ihr“-Figur: karte-auswahl.js wählt die Seite neben der Marke; am Rand der Fläche rückt sie danach ganz ins Bild (412 px: Hasel war
     links angeschnitten, 22.12.2026), höchstens 24 px, damit sie die Marke nicht deckt */
  (function figurHalten() {
    var wir = document.querySelector('[data-wir]'), figur = wir && wir.querySelector('.fg-figur'), warte = 0, versatz = 0;
    if (!figur || !window.MutationObserver) return;
    new MutationObserver(function () {
      window.clearTimeout(warte);
      warte = window.setTimeout(function () {
        var r = figur.getBoundingClientRect(), f = flaeche.getBoundingClientRect(), luft = 6 * U;
        if (!r.width) return;
        var links = f.left + luft - (r.left - versatz), rechts = r.right - versatz - (f.right - luft);
        versatz = links > 0 ? Math.min(links, 24 * U) : rechts > 0 ? -Math.min(rechts, 24 * U) : 0;
        ebene.style.setProperty('--wr', versatz.toFixed(1) + 'px');
      }, 320);
    }).observe(wir, { attributes: true, attributeFilter: ['style', 'data-seite', 'hidden'] });
  })();
  /* Handy quer (seit 20.12.2026 mit fester Spalte rechts, stil/quer.css): die Karte hat die volle Höhe für sich, die ganze Burg
     von den Domspitzen bis zum Hang steht darin. Rechts bündig, damit die Spitzen frei neben Zurück-Knopf und Zähler links oben stehen
     (vorher füllte die Burg die Breite und die Domspitzen lagen 168 px über dem Rand). */
  function burgFlach(x0, y0, x1, y1, gleiten) {
    var f = flaeche.getBoundingClientRect(), g = grenzen(), oben = 8 * U, rechts = 22 * U;
    /* Hasels Satz zum neuen Fundstück steht unten auf dem Hang: die ganze Burg darüber */
    var fund = document.querySelector('.sw-buehne > .sw-fund:not([hidden])'), hoch = fund ? fund.getBoundingClientRect().top - f.top : f.height;
    var s = klemmen(Math.min((hoch - 2 * oben) / Math.max(1, y1 - y0), (f.width - oben - rechts) / Math.max(1, x1 - x0)), g.min, g.max);
    sicht.s = s;
    sicht.tx = f.width - rechts - x1 * s;
    sicht.ty = (hoch - (y1 - y0) * s) / 2 - y0 * s;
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
  /* Sachsen-Karte, Tafel unten: „Mehr“ lässt nur ein schmales Band der Karte frei. Die Karte rückt darin hoch, bis alle Orte (sonst der
     gewählte) zu sehen sind, Maßstab und Nadeln bleiben; „Weniger“ oder ein anderer Ort holt sie zurück (Kindersicht 22.12.2026) */
  var vorMehr = null;
  function offeneTafel() { return !istBurg && tafelUnten() ? document.querySelector('.sw-karte-tafel[data-offen]:not([hidden])') : null; }
  function bandHalten(gleiten) {
    if (istBurg) return;
    if (!offeneTafel()) {
      var v = vorMehr;
      vorMehr = null;
      if (!v) return;
      if (v.s !== sicht.s) { if (!benutzt) startansicht(gleiten); return; }
      if (Math.abs(v.nach - sicht.ty) > 1 || Math.abs(v.tx - sicht.tx) > 1) { begrenzen(); anwenden(gleiten); return; } /* selbst verschoben: so lassen */
      sicht.ty = v.ty; /* ohne begrenzen(): das legte sie je nach Höhe der Tafel neu in die Mitte */
      anwenden(gleiten);
      return;
    }
    if (!vorMehr) vorMehr = { s: sicht.s, tx: sicht.tx, ty: sicht.ty, nach: sicht.ty };
    /* Marke 74 hoch über ihrem Ort, ein Name darunter 44; so wenig schieben wie nötig */
    var b = freierBereich(), k = klemmen(sicht.s / 1.1, 0.76, 1), hoch = 74 * k * U, name = 44 * k * U;
    var ys = pins.map(function (p) { return sicht.ty + lage(p)[1] * sicht.s + (parseFloat(p.style.getPropertyValue('--ay')) || 0); });
    var wahl = Math.max(0, pins.map(function (p) { return p.getAttribute('aria-pressed'); }).indexOf('true'));
    var weg = b.t - Math.min.apply(null, ys) + hoch, bis = b.u - Math.max.apply(null, ys);
    if (weg > bis) weg = klemmen(0, b.t + hoch - ys[wahl], Math.max(b.t + hoch, b.u) - ys[wahl]);
    else weg = klemmen(0, weg, Math.max(weg, bis - name));
    if (Math.abs(weg) < 1) { anwenden(false); return; }
    sicht.ty += weg;
    begrenzen();
    vorMehr.nach = sicht.ty;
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
    bandHalten(gleiten !== false);
    if (offeneTafel()) return;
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
    /* Sichtbare Marke nicht anfahren: die ganze Burg und ganz Sachsen bleiben stehen */
    if (markeSichtbar(pin)) return;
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
    if (istBurg) schilderSeite(); else { bandHalten(true); schilderSeite(); }
  });

  /* Leben in der Welt (Wolken, Glitzern, Vögel) steht, solange die Seite verborgen ist (stil/spielwelt-karte.css) */
  function verborgen() { document.documentElement.toggleAttribute('data-verborgen', document.hidden); }
  document.addEventListener('visibilitychange', verborgen);
  verborgen();

  window.klasseSachsenKarte = { sicht: sicht, startansicht: startansicht, zentrieren: zentrieren, freierBereich: freierBereich, lage: lage, zeigen: zeigen,
    pins: pins, istBurg: istBurg, sagen: sagen, schluessel: schluessel, schilder: schilderSeite, GESCHOSS_NAMEN: GESCHOSS_NAMEN, istBenutzt: function () { return benutzt; } };
  document.dispatchEvent(new CustomEvent('karte-bereit'));
})();
