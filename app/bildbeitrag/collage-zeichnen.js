/* klasseSachsen · Bildbeitrag: regelbasierte Item-Collage auf Canvas (Regelversion item-collage-1).
   Ein Bauplan (Vorlage, Anordnung, Größe, Farbstimmung, Items je Feld, eigene Lagen) ergibt in jeder Größe dasselbe Bild.
   Kein Text, kein Name im Bild. Genutzt von Editor (collage.js), Freigabe und Galerie (freigabe.js). */
(function () {
  'use strict';
  var REGEL = 'item-collage-1';
  var FELDER = ['macht', 'raum', 'begegnung', 'glaube', 'kultur', 'innovation'];

  var STIMMUNG = {
    sandstein: { grund: '#F1E6CC', grund2: '#E3D0A6', a: '#B5432F', b: '#F2D48A', herz: '#2F5470', linie: '#2A1E17',
      gold: '#C69A33', stein: '#D8C49A', teller: '#FBF7EC', deko: '#2F5470' },
    elbe: { grund: '#E2ECEA', grund2: '#C9DAD6', a: '#2C6B8F', b: '#D3E6E8', herz: '#E2A53C', linie: '#15303F',
      gold: '#B98E2E', stein: '#C3CFCC', teller: '#FAFCFB', deko: '#2C6B8F' },
    abendrot: { grund: '#2C2142', grund2: '#3B2C58', a: '#7A2E63', b: '#F2894A', herz: '#F5CC3A', linie: '#150E21',
      gold: '#E0B347', stein: '#5B4B74', teller: '#F6EEE4', deko: '#7A2E63' },
    porzellan: { grund: '#ECF0F6', grund2: '#D6DFEC', a: '#1E4C9A', b: '#FAFAF6', herz: '#C9A646', linie: '#122C57',
      gold: '#C9A646', stein: '#D5DCE8', teller: '#FFFFFF', deko: '#1E4C9A' },
  };

  // Spiegel- und Drehfolge der sechs Plätze je Vorlage
  var SPIEGEL = { wappen: [1, 0, 3, 2, 5, 4], burgfenster: [2, 1, 0, 5, 4, 3], teller: [0, 5, 4, 3, 2, 1] };

  function plaetze(vorlage) {
    if (vorlage === 'burgfenster') {
      var xs = [[0.19, 0.3833], [0.4033, 0.5967], [0.6167, 0.81]], p = [];
      for (var r = 0; r < 2; r++) for (var c = 0; c < 3; c++) {
        var x0 = xs[c][0], x1 = xs[c][1], oben = r === 0;
        p.push({ x0: x0, x1: x1, y0: oben ? 0.47 : 0.71, y1: oben ? 0.69 : 0.905, mx: (x0 + x1) / 2, my: oben ? 0.605 : 0.808,
          mass: 0.168, spitz: oben });
      }
      return { felder: p, herz: { mx: 0.5, my: 0.262, r: 0.132, mass: 0.17 } };
    }
    if (vorlage === 'teller') {
      var t = [];
      for (var k = 0; k < 6; k++) {
        var w = (-90 + 60 * k) * Math.PI / 180, mx = 0.5 + 0.245 * Math.cos(w), my = 0.5 + 0.245 * Math.sin(w);
        t.push({ mx: mx, my: my, r: 0.11, mass: 0.17, x0: mx - 0.11, x1: mx + 0.11, y0: my - 0.11, y1: my + 0.11 });
      }
      return { felder: t, herz: { mx: 0.5, my: 0.5, r: 0.115, mass: 0.17 } };
    }
    return { // Wappen
      felder: [
        { x0: 0.15, x1: 0.5, y0: 0.075, y1: 0.365, mx: 0.33, my: 0.222, mass: 0.225 },
        { x0: 0.5, x1: 0.85, y0: 0.075, y1: 0.365, mx: 0.67, my: 0.222, mass: 0.225 },
        { x0: 0.15, x1: 0.5, y0: 0.365, y1: 0.655, mx: 0.282, my: 0.51, mass: 0.2 },
        { x0: 0.5, x1: 0.85, y0: 0.365, y1: 0.655, mx: 0.718, my: 0.51, mass: 0.2 },
        { x0: 0.15, x1: 0.5, y0: 0.655, y1: 0.955, mx: 0.375, my: 0.765, mass: 0.19 },
        { x0: 0.5, x1: 0.85, y0: 0.655, y1: 0.955, mx: 0.625, my: 0.765, mass: 0.19 },
      ],
      herz: { mx: 0.5, my: 0.505, x0: 0.4, x1: 0.6, y0: 0.39, y1: 0.635, mass: 0.15 },
    };
  }

  /** Lage jedes Feldes (Einheitskoordinaten 0..1) nach Vorlage und Anordnung, für Zeichnen und Bedienflächen. */
  function lage(vorlage, anordnung) {
    var p = plaetze(vorlage), aus = {};
    FELDER.forEach(function (f, i) {
      var platz = i;
      if (anordnung === 'gespiegelt') platz = SPIEGEL[vorlage][i];
      else if (anordnung === 'gedreht') platz = (i + 2) % 6;
      // Farbe hängt am Platz (Schachbrett), nicht am Item: die Anordnung bewegt Items, das Muster bleibt ruhig
      var spalten = vorlage === 'burgfenster' ? 3 : 2;
      var farbe = vorlage === 'teller' ? (platz % 2 ? 'b' : 'a') : ((Math.floor(platz / spalten) + platz % spalten) % 2 ? 'b' : 'a');
      aus[f] = Object.assign({ platz: platz, farbe: farbe }, p.felder[platz]);
    });
    aus.minderheit = p.herz;
    return aus;
  }

  // --------------------------------------------------------------- Formen
  function wappenPfad(c, S, l, r, t, sy, py) {
    c.beginPath();
    c.moveTo(l * S, t * S); c.lineTo(r * S, t * S); c.lineTo(r * S, sy * S);
    c.bezierCurveTo(r * S, (sy + (py - sy) * 0.6) * S, (0.5 + (r - 0.5) * 0.4) * S, (py - (py - sy) * 0.15) * S, 0.5 * S, py * S);
    c.bezierCurveTo((0.5 - (0.5 - l) * 0.4) * S, (py - (py - sy) * 0.15) * S, l * S, (sy + (py - sy) * 0.6) * S, l * S, sy * S);
    c.closePath();
  }
  function spitzbogen(c, S, l, r, sp, rad, unten) {
    var mx = (l + r) / 2, cl = l + rad, cr = r - rad, dy = Math.sqrt(Math.max(rad * rad - (mx - cl) * (mx - cl), 0));
    var a1 = Math.atan2(-dy, mx - cl), a2 = Math.atan2(-dy, mx - cr);
    c.beginPath(); c.moveTo(l * S, unten * S); c.lineTo(l * S, sp * S);
    c.arc(cl * S, sp * S, rad * S, Math.PI, a1 + 2 * Math.PI, false);
    c.arc(cr * S, sp * S, rad * S, a2, 0, false);
    c.lineTo(r * S, unten * S); c.closePath();
  }
  function kreis(c, S, x, y, r) { c.beginPath(); c.arc(x * S, y * S, r * S, 0, Math.PI * 2); c.closePath(); }

  function zufall(saat) { var x = saat >>> 0 || 1; return function () { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; }; }

  function koernung(c, S, farbe, menge, alpha) {
    var z = zufall(1873); c.save(); c.fillStyle = farbe; c.globalAlpha = alpha;
    for (var i = 0; i < menge; i++) { var g = (0.6 + z() * 1.4) * S / 1024; c.fillRect(z() * S, z() * S, g, g); }
    c.restore();
  }
  function glanz(c, S, x, y, r, staerke) {
    var g = c.createRadialGradient((x - r * 0.35) * S, (y - r * 0.45) * S, 0, x * S, y * S, r * 1.25 * S);
    g.addColorStop(0, 'rgba(255,255,255,' + staerke + ')'); g.addColorStop(0.55, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,' + (staerke * 0.55) + ')');
    c.fillStyle = g; c.fill();
  }

  // --------------------------------------------------------------- Items
  function itemZeichnen(c, S, bild, mx, my, mass, faktor, grad, hoch) {
    if (!bild || !bild.complete || !bild.naturalWidth) return;
    var d = mass * faktor * S * (hoch ? 1.05 : 1), tief = hoch ? 2.4 : 1; // hoch: gerade angefasst, etwas größer mit längerem Schatten
    c.save();
    c.shadowColor = 'rgba(24,14,6,.38)'; c.shadowBlur = S * 0.014 * tief; c.shadowOffsetY = S * 0.007 * tief;
    if (grad) { c.translate(mx * S, my * S); c.rotate(grad * Math.PI / 180); c.drawImage(bild, -d / 2, -d / 2, d, d); }
    else c.drawImage(bild, mx * S - d / 2, my * S - d / 2, d, d);
    c.restore();
  }

  // --------------------------------------------------------------- Eigene Lage eines Fundstücks (schieben, größer, kleiner, drehen)
  // plan.lagen[feld] = { id, x, y, g, w, z }: Abstand vom Platz des Feldes (Anteil der Bildbreite), Größe, Winkel in Grad, Reihenfolge.
  // Gilt nur für das Fundstück, das gerade im Feld liegt. Welches Fundstück ins Feld kommt, entscheidet weiter allein die Abstimmung;
  // die Mitte (Platz zwei) hat immer ihren festen Platz und liegt obenauf. Ohne eigene Lagen ist das Bild dasselbe wie zuvor.
  var KLEIN = 0.55, GROSS = 1.6, RAND = 0.012;
  function zwischen(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function eigen(plan, f) { var l = plan.lagen && plan.lagen[f], e = plan.felder && plan.felder[f]; return l && e && l.id === e.id ? l : null; }
  /** Mitte, Durchmesser, Größe und Winkel eines Fundstücks im Bild; mit eigener Lage immer ganz innerhalb des Bildes. */
  function teil(plan, f, L) {
    var p = (L || lage(plan.vorlage, plan.anordnung))[f], e = eigen(plan, f), g = e ? zwischen(e.g, KLEIN, GROSS) : 1, d = p.mass * faktor(plan) * g, h = d / 2 + RAND;
    return e ? { x: zwischen(p.mx + e.x, h, 1 - h), y: zwischen(p.my + e.y, h, 1 - h), d: d, g: g, w: e.w || 0, eigen: true }
      : { x: p.mx, y: p.my, d: d, g: 1, w: 0, eigen: false };
  }
  /** Setzt die Mitte eines Fundstücks mit eigener Lage; am Bildrand ist Schluss. */
  function hin(plan, f, x, y, L) {
    var p = (L || lage(plan.vorlage, plan.anordnung))[f], e = eigen(plan, f); e.x = x - p.mx; e.y = y - p.my;
    var t = teil(plan, f, L); e.x = t.x - p.mx; e.y = t.y - p.my;
  }
  /** Jedes Fundstück bleibt zu sehen: Liegt das bewegte zu weit auf einem anderen oder auf der Mitte, rutscht es an die nächste freie Stelle.
   *  Gesucht wird in Ringen um die gewünschte Stelle; ist nirgends ganz Platz, gilt die Stelle mit der kleinsten Überdeckung. */
  function ausweichen(plan, f) {
    var L = lage(plan.vorlage, plan.anordnung), m = L.minderheit, t = teil(plan, f, L), h = t.d / 2 + RAND, beste = null;
    var nah = FELDER.filter(function (x) { return x !== f && belegt(plan, x); }).map(function (x) { var a = teil(plan, x, L); return { x: a.x, y: a.y, ab: Math.max(a.d, t.d) * 0.5 }; })
      .concat({ x: m.mx, y: m.my, ab: (m.r || 0.115) + t.d * 0.22 });
    for (var ring = 0; ring < 90 && !(beste && beste.eng === 0); ring++) {
      for (var k = 0; k < (ring ? 24 : 1); k++) {
        var w = k * Math.PI / 12, x = zwischen(t.x + Math.cos(w) * ring * 0.01, h, 1 - h), y = zwischen(t.y + Math.sin(w) * ring * 0.01, h, 1 - h);
        var eng = nah.reduce(function (s, a) { return s + Math.max(0, a.ab - Math.hypot(x - a.x, y - a.y)); }, 0);
        if (!beste || eng < beste.eng - 0.002) beste = { x: x, y: y, eng: eng, ring: ring };
      }
    }
    if (!beste.ring) return false;
    hin(plan, f, beste.x, beste.y, L); return true;
  }
  /** Fundstücke mit eigener Lage liegen wie Aufkleber obenauf, das zuletzt bewegte zuoberst. */
  function bewegte(plan, ohne) {
    return FELDER.filter(function (f) { return f !== ohne && eigen(plan, f); }).sort(function (a, b) { return plan.lagen[a].z - plan.lagen[b].z; });
  }
  function teilZeichnen(c, S, plan, f, bilder, hoch, L) { var t = teil(plan, f, L); itemZeichnen(c, S, feldBild(plan, f, bilder), t.x, t.y, t.d, 1, t.w, hoch); }
  function imPlatz(plan, f, opt) { return !eigen(plan, f) && opt.ohne !== f; }
  function leerZeichnen(c, S, f, P) {
    c.save(); c.globalAlpha = 0.55; c.setLineDash([S * 0.012, S * 0.01]); c.lineWidth = S * 0.004; c.strokeStyle = P.linie;
    kreis(c, S, f.mx, f.my, (f.mass || 0.17) * 0.36); c.stroke(); c.restore();
  }

  // --------------------------------------------------------------- Vorlagen
  function zeichneWappen(c, S, P, L, bilder, plan, opt) {
    // Grund mit Rautenmuster (Damast)
    c.fillStyle = P.grund; c.fillRect(0, 0, S, S);
    c.save(); c.strokeStyle = P.grund2; c.lineWidth = S * 0.0025; c.globalAlpha = 0.9;
    for (var i = -10; i < 22; i++) {
      c.beginPath(); c.moveTo(i * S / 12, 0); c.lineTo(i * S / 12 + S, S); c.stroke();
      c.beginPath(); c.moveTo(i * S / 12, 0); c.lineTo(i * S / 12 - S, S); c.stroke();
    }
    c.restore();
    koernung(c, S, P.linie, 2600, 0.05);
    // Schatten des Schilds
    c.save(); c.shadowColor = 'rgba(20,12,4,.35)'; c.shadowBlur = S * 0.03; c.shadowOffsetY = S * 0.012;
    wappenPfad(c, S, 0.15, 0.85, 0.075, 0.58, 0.955); c.fillStyle = P.linie; c.fill(); c.restore();
    // Felder
    c.save(); wappenPfad(c, S, 0.15, 0.85, 0.075, 0.58, 0.955); c.clip();
    FELDER.forEach(function (f) {
      var l = L[f]; c.fillStyle = P[l.farbe];
      c.globalAlpha = (opt.editor && !belegt(plan, f)) ? 0.55 : 1;
      c.fillRect(l.x0 * S, l.y0 * S, (l.x1 - l.x0) * S + 1, (l.y1 - l.y0) * S + 1);
      c.globalAlpha = 1;
    });
    // Schraffur im dunklen Feld (heraldische Tingierung) und Licht
    c.globalAlpha = 0.08; c.strokeStyle = '#fff'; c.lineWidth = S * 0.002;
    for (var y = 0.08; y < 0.96; y += 0.018) { c.beginPath(); c.moveTo(0.15 * S, y * S); c.lineTo(0.85 * S, y * S); c.stroke(); }
    c.globalAlpha = 1;
    wappenPfad(c, S, 0.15, 0.85, 0.075, 0.58, 0.955); glanz(c, S, 0.5, 0.42, 0.5, 0.18);
    // Teilungslinien
    c.strokeStyle = P.gold; c.lineWidth = S * 0.011; c.lineCap = 'round';
    [[0.5, 0.075, 0.5, 0.96], [0.15, 0.365, 0.85, 0.365], [0.15, 0.655, 0.85, 0.655]].forEach(function (z) {
      c.beginPath(); c.moveTo(z[0] * S, z[1] * S); c.lineTo(z[2] * S, z[3] * S); c.stroke();
    });
    c.restore();
    FELDER.forEach(function (f) { var l = L[f]; var b = feldBild(plan, f, bilder); if (b) { if (imPlatz(plan, f, opt)) itemZeichnen(c, S, b, l.mx, l.my, l.mass, faktor(plan)); } else if (opt.editor) leerZeichnen(c, S, l, P); });
    // Rand: Tinte außen, Gold innen
    wappenPfad(c, S, 0.15, 0.85, 0.075, 0.58, 0.955); c.lineJoin = 'round';
    c.strokeStyle = P.linie; c.lineWidth = S * 0.02; c.stroke();
    wappenPfad(c, S, 0.163, 0.837, 0.088, 0.58, 0.94); c.strokeStyle = P.gold; c.lineWidth = S * 0.006; c.stroke();
    if (!opt.mitteSpaeter) herzWappen(c, S, P, L.minderheit, bilder, plan, opt);
    // Eckzier
    c.fillStyle = P.gold;
    [[0.06, 0.06], [0.94, 0.06], [0.06, 0.94], [0.94, 0.94]].forEach(function (e) { stern(c, S, e[0], e[1], 0.018, P.gold); });
  }
  function herzWappen(c, S, P, h, bilder, plan, opt) {
    c.save(); c.shadowColor = 'rgba(20,12,4,.4)'; c.shadowBlur = S * 0.02; c.shadowOffsetY = S * 0.008;
    wappenPfad(c, S, h.x0, h.x1, h.y0, 0.535, h.y1); c.fillStyle = P.herz; c.fill(); c.restore();
    wappenPfad(c, S, h.x0, h.x1, h.y0, 0.535, h.y1); glanz(c, S, 0.5, 0.49, 0.12, 0.22);
    minderheitInhalt(c, S, P, h, plan, bilder, opt);
    wappenPfad(c, S, h.x0, h.x1, h.y0, 0.535, h.y1); c.strokeStyle = P.gold; c.lineWidth = S * 0.01; c.stroke();
  }

  function zeichneBurgfenster(c, S, P, L, bilder, plan, opt) {
    // Mauer aus Quadern
    c.fillStyle = P.stein; c.fillRect(0, 0, S, S);
    var z = zufall(1471); c.save(); c.strokeStyle = P.linie; c.globalAlpha = 0.16; c.lineWidth = S * 0.003;
    for (var r = 0; r < 14; r++) {
      var y = r / 14; c.beginPath(); c.moveTo(0, y * S); c.lineTo(S, y * S); c.stroke();
      for (var x = (r % 2) * 0.09; x < 1; x += 0.18) { c.beginPath(); c.moveTo(x * S, y * S); c.lineTo(x * S, (y + 1 / 14) * S); c.stroke(); }
    }
    c.globalAlpha = 0.08; c.fillStyle = P.linie;
    for (var q = 0; q < 40; q++) c.fillRect(z() * S, z() * S, S * (0.04 + z() * 0.08), S * 0.07);
    c.restore();
    koernung(c, S, P.linie, 3000, 0.07);
    // Leibung mit Schatten
    c.save(); c.shadowColor = 'rgba(10,6,2,.45)'; c.shadowBlur = S * 0.035; c.shadowOffsetY = S * 0.01;
    spitzbogen(c, S, 0.13, 0.87, 0.44, 0.4, 0.95); c.fillStyle = P.linie; c.fill(); c.restore();
    spitzbogen(c, S, 0.13, 0.87, 0.44, 0.4, 0.95); c.fillStyle = shade(P.stein, -0.18); c.fill();
    spitzbogen(c, S, 0.165, 0.835, 0.44, 0.375, 0.925); c.fillStyle = shade(P.linie, 0.05); c.fill();
    // Rosette
    var h = L.minderheit;
    if (!opt.mitteSpaeter) herzBurgfenster(c, S, P, h, bilder, plan, opt);
    for (var b = 0; b < 8; b++) { // Pässe um die Rosette
      var wb = b * Math.PI / 4; kreis(c, S, h.mx + Math.cos(wb) * (h.r + 0.026), h.my + Math.sin(wb) * (h.r + 0.026), 0.018);
      c.fillStyle = P[b % 2 ? 'a' : 'b']; c.fill(); c.strokeStyle = P.stein; c.lineWidth = S * 0.006; c.stroke();
    }
    [[0.26, 0.37], [0.74, 0.37]].forEach(function (p) {
      kreis(c, S, p[0], p[1], 0.045); c.fillStyle = P.b; c.fill(); kreis(c, S, p[0], p[1], 0.045); glanz(c, S, p[0], p[1], 0.045, 0.35);
      kreis(c, S, p[0], p[1], 0.045); c.strokeStyle = P.stein; c.lineWidth = S * 0.012; c.stroke();
    });
    // Scheiben
    FELDER.forEach(function (f) {
      var l = L[f], rad = (l.x1 - l.x0) * 0.78;
      if (l.spitz) spitzbogen(c, S, l.x0, l.x1, l.y0 + 0.07, rad, l.y1); else { c.beginPath(); c.rect(l.x0 * S, l.y0 * S, (l.x1 - l.x0) * S, (l.y1 - l.y0) * S); }
      c.globalAlpha = (opt.editor && !belegt(plan, f)) ? 0.55 : 1; c.fillStyle = P[l.farbe]; c.fill(); c.globalAlpha = 1;
      c.save(); c.clip();
      c.strokeStyle = P.linie; c.globalAlpha = 0.28; c.lineWidth = S * 0.0035;
      for (var d = -0.2; d < 0.4; d += 0.06) { c.beginPath(); c.moveTo((l.x0 + d) * S, l.y0 * S); c.lineTo((l.x0 + d + 0.25) * S, l.y1 * S); c.stroke(); }
      c.globalAlpha = 1;
      if (l.spitz) spitzbogen(c, S, l.x0, l.x1, l.y0 + 0.07, rad, l.y1); else { c.beginPath(); c.rect(l.x0 * S, l.y0 * S, (l.x1 - l.x0) * S, (l.y1 - l.y0) * S); }
      glanz(c, S, l.mx, l.my, 0.12, 0.32); c.restore();
      var bb = feldBild(plan, f, bilder);
      if (bb) { if (imPlatz(plan, f, opt)) itemZeichnen(c, S, bb, l.mx, l.my, l.mass, faktor(plan)); } else if (opt.editor) leerZeichnen(c, S, l, P);
      if (l.spitz) spitzbogen(c, S, l.x0, l.x1, l.y0 + 0.07, rad, l.y1); else { c.beginPath(); c.rect(l.x0 * S, l.y0 * S, (l.x1 - l.x0) * S, (l.y1 - l.y0) * S); }
      c.strokeStyle = P.stein; c.lineWidth = S * 0.014; c.stroke();
    });
    // Sims
    c.fillStyle = shade(P.stein, -0.08); c.fillRect(0.1 * S, 0.93 * S, 0.8 * S, 0.035 * S);
    c.fillStyle = shade(P.stein, -0.3); c.fillRect(0.1 * S, 0.962 * S, 0.8 * S, 0.006 * S);
  }

  function herzBurgfenster(c, S, P, h, bilder, plan, opt) {
    kreis(c, S, h.mx, h.my, h.r); c.fillStyle = P.herz; c.fill();
    c.save(); kreis(c, S, h.mx, h.my, h.r); c.clip();
    c.strokeStyle = P.linie; c.globalAlpha = 0.35; c.lineWidth = S * 0.004;
    for (var k = 0; k < 12; k++) { var w = k * Math.PI / 6; c.beginPath(); c.moveTo(h.mx * S, h.my * S); c.lineTo((h.mx + Math.cos(w) * h.r) * S, (h.my + Math.sin(w) * h.r) * S); c.stroke(); }
    c.globalAlpha = 1; kreis(c, S, h.mx, h.my, h.r); glanz(c, S, h.mx, h.my, h.r, 0.3); c.restore();
    minderheitInhalt(c, S, P, h, plan, bilder, opt);
    kreis(c, S, h.mx, h.my, h.r); c.strokeStyle = P.stein; c.lineWidth = S * 0.016; c.stroke();
  }

  function zeichneTeller(c, S, P, L, bilder, plan, opt) {
    // Tischtuch
    c.fillStyle = P.grund; c.fillRect(0, 0, S, S);
    c.save(); c.strokeStyle = P.grund2; c.lineWidth = S * 0.006; c.globalAlpha = 0.7;
    for (var i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(i * S / 16, 0); c.lineTo(i * S / 16, S); c.stroke(); c.beginPath(); c.moveTo(0, i * S / 16); c.lineTo(S, i * S / 16); c.stroke(); }
    c.restore(); koernung(c, S, P.linie, 2600, 0.05);
    // Teller mit Schatten
    c.save(); c.shadowColor = 'rgba(16,10,4,.35)'; c.shadowBlur = S * 0.04; c.shadowOffsetY = S * 0.016;
    kreis(c, S, 0.5, 0.5, 0.468); c.fillStyle = P.teller; c.fill(); c.restore();
    // Fahne mit Wellenrand
    c.beginPath();
    for (var w = 0; w <= 360; w += 2) {
      var rr = 0.468 - 0.006 * (1 + Math.cos(w * Math.PI / 180 * 24)), a = w * Math.PI / 180;
      c[w ? 'lineTo' : 'moveTo']((0.5 + Math.cos(a) * rr) * S, (0.5 + Math.sin(a) * rr) * S);
    }
    c.closePath(); c.fillStyle = P.teller; c.fill(); c.strokeStyle = P.deko; c.lineWidth = S * 0.004; c.stroke();
    kreis(c, S, 0.5, 0.5, 0.468); glanz(c, S, 0.5, 0.5, 0.468, 0.16);
    [0.448, 0.392].forEach(function (r) { kreis(c, S, 0.5, 0.5, r); c.strokeStyle = P.deko; c.lineWidth = S * 0.005; c.stroke(); });
    c.fillStyle = P.deko;
    for (var b = 0; b < 36; b++) { // Blätter auf der Fahne
      var wa = b * Math.PI / 18, x = 0.5 + Math.cos(wa) * 0.42, y = 0.5 + Math.sin(wa) * 0.42;
      c.save(); c.translate(x * S, y * S); c.rotate(wa + Math.PI / 2);
      c.beginPath(); c.ellipse(0, 0, S * 0.0075, S * 0.017, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(S * 0.022, 0, S * 0.004, 0, Math.PI * 2); c.fill(); c.restore();
    }
    // Medaillons
    FELDER.forEach(function (f) {
      var l = L[f];
      c.save(); c.shadowColor = 'rgba(16,10,4,.22)'; c.shadowBlur = S * 0.012; c.shadowOffsetY = S * 0.004;
      kreis(c, S, l.mx, l.my, l.r); c.globalAlpha = (opt.editor && !belegt(plan, f)) ? 0.55 : 1; c.fillStyle = P[l.farbe]; c.fill(); c.restore();
      kreis(c, S, l.mx, l.my, l.r); glanz(c, S, l.mx, l.my, l.r, 0.22);
      var bb = feldBild(plan, f, bilder);
      if (bb) { if (imPlatz(plan, f, opt)) itemZeichnen(c, S, bb, l.mx, l.my, l.mass, faktor(plan)); } else if (opt.editor) leerZeichnen(c, S, l, P);
      kreis(c, S, l.mx, l.my, l.r); c.strokeStyle = P.gold; c.lineWidth = S * 0.008; c.stroke();
      kreis(c, S, l.mx, l.my, l.r + 0.012); c.strokeStyle = P.deko; c.lineWidth = S * 0.003; c.stroke();
    });
    for (var k = 0; k < 6; k++) { // Blüten zwischen den Medaillons
      var wk = (-60 + 60 * k) * Math.PI / 180, bx = 0.5 + Math.cos(wk) * 0.305, by = 0.5 + Math.sin(wk) * 0.305;
      bluete(c, S, bx, by, 0.022, P.deko, P.gold);
    }
    // Spiegel
    if (!opt.mitteSpaeter) herzTeller(c, S, P, L.minderheit, bilder, plan, opt);
  }
  function herzTeller(c, S, P, h, bilder, plan, opt) {
    kreis(c, S, h.mx, h.my, h.r); c.fillStyle = P.herz; c.fill(); kreis(c, S, h.mx, h.my, h.r); glanz(c, S, h.mx, h.my, h.r, 0.25);
    minderheitInhalt(c, S, P, h, plan, bilder, opt);
    kreis(c, S, h.mx, h.my, h.r); c.strokeStyle = P.gold; c.lineWidth = S * 0.01; c.stroke();
    kreis(c, S, h.mx, h.my, h.r + 0.014); c.strokeStyle = P.deko; c.lineWidth = S * 0.003; c.stroke();
  }

  function minderheitInhalt(c, S, P, h, plan, bilder, opt) {
    var m = minderheit(plan), b = m ? bilder[bildSchluessel(m.id, m.seite)] : null;
    if (b) itemZeichnen(c, S, b, h.mx, h.my, h.mass, faktor(plan));
    else if (opt.editor) leerZeichnen(c, S, { mx: h.mx, my: h.my, mass: h.mass }, P);
    else stern(c, S, h.mx, h.my, 0.045, P.gold);
  }

  function stern(c, S, x, y, r, farbe) {
    c.save(); c.translate(x * S, y * S); c.beginPath();
    for (var i = 0; i < 16; i++) { var rr = (i % 2 ? r * 0.42 : r) * S, w = i * Math.PI / 8 - Math.PI / 2; c[i ? 'lineTo' : 'moveTo'](Math.cos(w) * rr, Math.sin(w) * rr); }
    c.closePath(); c.fillStyle = farbe; c.fill(); c.restore();
  }
  function bluete(c, S, x, y, r, farbe, mitte) {
    c.save(); c.fillStyle = farbe;
    for (var i = 0; i < 5; i++) { var w = i * Math.PI * 2 / 5 - Math.PI / 2; kreis(c, S, x + Math.cos(w) * r * 0.6, y + Math.sin(w) * r * 0.6, r * 0.42); c.fill(); }
    kreis(c, S, x, y, r * 0.32); c.fillStyle = mitte; c.fill(); c.restore();
  }
  function shade(hex, t) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, z = t < 0 ? 0 : 255, a = Math.abs(t);
    return 'rgb(' + Math.round(r + (z - r) * a) + ',' + Math.round(g + (z - g) * a) + ',' + Math.round(b + (z - b) * a) + ')';
  }

  // --------------------------------------------------------------- Bauplan
  function belegt(plan, f) { return !!(plan.felder && plan.felder[f] && plan.felder[f].id); }
  function faktor(plan) { return Math.max(0.7, Math.min(1.25, (plan.groesse || 100) / 100)); }
  function bildSchluessel(id, seite) {
    var it = window.klasseSachsenItems && window.klasseSachsenItems.item(id);
    if (!it) return id;
    if (it.wende) { var s = it.wende.filter(function (w) { return w.id === seite; })[0] || it.wende[0]; return s.bild; }
    return it.bild;
  }
  function feldBild(plan, f, bilder) { var e = plan.felder && plan.felder[f]; return e && e.id ? bilder[bildSchluessel(e.id, e.seite)] : null; }
  // Mitte: das Fundstück auf Platz zwei (bei mehreren Abstimmungen das mit den meisten Händen aller Unterlegenen;
  // gleich viele Hände: kleinster Abstand zum Sieger, dann das erste Feld). Liefert auch Feld und Sieger dieser Abstimmung.
  function minderheit(plan) {
    var best = null;
    FELDER.forEach(function (f) {
      var e = plan.felder && plan.felder[f];
      (e && e.gegen || []).forEach(function (g) {
        if (!(g.stimmen > 0)) return;
        var abstand = (e.stimmen || 0) - g.stimmen;
        if (!best || g.stimmen > best.stimmen || (g.stimmen === best.stimmen && abstand < best.abstand))
          best = Object.assign({ feld: f, sieger: e.id, siegerStimmen: e.stimmen || 0, abstand: abstand }, g);
      });
    });
    if (!best && plan.minderheit) best = plan.minderheit;
    return best;
  }

  var cache = {};
  function bildLaden(schluessel) {
    if (cache[schluessel]) return cache[schluessel];
    cache[schluessel] = new Promise(function (ok) {
      var img = new Image(); img.decoding = 'async';
      img.onload = function () { ok(img); }; img.onerror = function () { ok(null); };
      img.src = 'bildbeitrag/items/' + schluessel + '.webp';
    });
    return cache[schluessel];
  }
  /** Lädt alle Bilder eines Bauplans; liefert {schluessel: Image}. */
  function bilderLaden(plan, extra) {
    var s = [];
    FELDER.forEach(function (f) { var e = plan.felder && plan.felder[f]; if (e && e.id) s.push(bildSchluessel(e.id, e.seite)); });
    var m = minderheit(plan); if (m) s.push(bildSchluessel(m.id, m.seite));
    (extra || []).forEach(function (x) { s.push(x); });
    return Promise.all(s.map(bildLaden)).then(function (liste) { var o = {}; s.forEach(function (k, i) { if (liste[i]) o[k] = liste[i]; }); return o; });
  }

  /** Mitte (Platz zwei) allein: liegt immer über den verschobenen Fundstücken. */
  function mitteZeichnen(c, S, plan, bilder, opt) {
    var P = STIMMUNG[plan.stimmung] || STIMMUNG.sandstein, h = lage(plan.vorlage, plan.anordnung).minderheit;
    (plan.vorlage === 'burgfenster' ? herzBurgfenster : plan.vorlage === 'teller' ? herzTeller : herzWappen)(c, S, P, h, bilder, plan, opt || {});
  }
  /** Zeichnet den Bauplan in einen 2D-Kontext der Größe S × S. opt.editor: leere Felder als Umriss. opt.ohne: Feld, dessen Fundstück
   *  gerade am Finger hängt; dann fehlen dieses Fundstück und die Mitte (collage-teile.js zeichnet beide je Bild darüber). */
  function zeichnen(c, S, plan, bilder, opt) {
    var lose = bewegte(plan, opt && opt.ohne);
    opt = Object.assign({}, opt, { mitteSpaeter: lose.length > 0 || !!(opt && opt.ohne) });
    var P = STIMMUNG[plan.stimmung] || STIMMUNG.sandstein, L = lage(plan.vorlage, plan.anordnung);
    c.save(); c.clearRect(0, 0, S, S);
    if (plan.vorlage === 'burgfenster') zeichneBurgfenster(c, S, P, L, bilder, plan, opt);
    else if (plan.vorlage === 'teller') zeichneTeller(c, S, P, L, bilder, plan, opt);
    else zeichneWappen(c, S, P, L, bilder, plan, opt);
    lose.forEach(function (f) { teilZeichnen(c, S, plan, f, bilder, false, L); });
    if (opt.mitteSpaeter && !opt.ohne) mitteZeichnen(c, S, plan, bilder, opt);
    c.restore();
  }

  /** Vollständig: alle sechs Felder belegt. */
  function vollstaendig(plan) { return FELDER.every(function (f) { return belegt(plan, f); }); }

  /** Galerie-Kurzform {felder:{f: id | [id, seite]}, minderheit} in einen Bauplan wandeln. */
  function ausKurzform(k) {
    var plan = { v: 1, regel: REGEL, vorlage: k.vorlage, anordnung: k.anordnung, groesse: k.groesse, stimmung: k.stimmung, felder: {} };
    FELDER.forEach(function (f) { var w = k.felder[f]; if (w) plan.felder[f] = { id: Array.isArray(w) ? w[0] : w, seite: Array.isArray(w) ? w[1] : null, gegen: [] }; });
    if (k.minderheit) { var m = k.minderheit; plan.minderheit = { id: Array.isArray(m) ? m[0] : m, seite: Array.isArray(m) ? m[1] : null, stimmen: 1 }; }
    return plan;
  }

  window.klasseSachsenCollage = { REGEL: REGEL, FELDER: FELDER, STIMMUNG: STIMMUNG, lage: lage, zeichnen: zeichnen, KLEIN: KLEIN, GROSS: GROSS,
    eigen: eigen, teil: teil, hin: hin, ausweichen: ausweichen, teilZeichnen: teilZeichnen, mitteZeichnen: mitteZeichnen,
    bilderLaden: bilderLaden, bildSchluessel: bildSchluessel, minderheit: minderheit, vollstaendig: vollstaendig, ausKurzform: ausKurzform };
})();
