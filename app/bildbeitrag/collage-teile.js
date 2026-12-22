/* klasseSachsen · Bildbeitrag: ein gesetztes Fundstück im Bild schieben, größer und kleiner machen, drehen (genutzt von collage.js).
   Finger, Stift oder Maus ziehen; zwei Finger ändern Größe und Winkel; Antippen und dann eine freie Stelle im Bild antippen setzt es
   dorthin; Pfeiltasten, Plus, Minus und R auf dem Fundstück; Knöpfe [data-teil] in der Werkzeugleiste.
   Nur die Lage ändert sich (plan.lagen, Regel in collage-zeichnen.js). Was in ein Feld kommt, bestimmt die Abstimmung; die Mitte bleibt fest.
   Aufruf: klasseSachsenTeile(wurzel, { plan(), bilder(), frei(), merken(), verwerfen(), zeichnen(), fertig(), waehlen(feld), melden(text) }).
   Liefert { eben(), abbrechen(), hierhin(feld, ev), knopf(feld, art), serieEnde() }. */
(function () {
  'use strict';
  var SCHRITT = 0.025, WEIT = 0.08, STUFE = 0.15, DREH = 15;
  var RICHTUNG = { ArrowLeft: [-1, 0, 'nach links'], ArrowRight: [1, 0, 'nach rechts'], ArrowUp: [0, -1, 'nach oben'], ArrowDown: [0, 1, 'nach unten'] };
  window.klasseSachsenTeile = function (wurzel, h) {
    var C = window.klasseSachsenCollage, I = window.klasseSachsenItems;
    var leinwand = wurzel.querySelector('.bb-leinwand'), canvas = wurzel.querySelector('.bb-canvas'), ctx = canvas.getContext('2d');
    var grund = document.createElement('canvas'), zug = null, letztes = 0, serie = { art: '', zeit: 0 }, bild = 0;
    grund.width = canvas.width; grund.height = canvas.height;

    var knopfVon = function (f) { return wurzel.querySelector('.bb-feld[data-feld="' + f + '"]'); };
    var name = function (f) { return I.item(h.plan().felder[f].id).name; };

    /** Eigene Lage des Fundstücks im Feld, obenauf auf allen anderen */
    function eintrag(f) {
      var p = h.plan(), e = C.eigen(p, f), oben = 0;
      p.lagen = p.lagen || {};
      Object.keys(p.lagen).forEach(function (x) { if (x !== f) oben = Math.max(oben, p.lagen[x].z || 0); });
      if (!e) e = p.lagen[f] = { id: p.felder[f].id, x: 0, y: 0, g: 1, w: 0, z: 0 };
      e.z = oben + 1;
      return e;
    }

    // ------------------------------------------------------------ Ziehen
    function punkt(ev) { var r = leinwand.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width, y: (ev.clientY - r.top) / r.height }; }
    function start(ev) {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (zug) { // zweiter Finger auf dem Bild: Größe und Winkel
        if (ev.pointerType === 'touch' && !zug.b && ev.target.closest('.bb-leinwand')) { if (!zug.an) losziehen(); zug.b = { pid: ev.pointerId, p: punkt(ev) }; griff(); }
        return;
      }
      var b = ev.target.closest('.bb-feld[data-belegt="ja"]'), f = b && b.getAttribute('data-feld');
      if (!b || f === 'minderheit' || !h.frei()) return;
      zug = { f: f, a: { pid: ev.pointerId, p: punkt(ev) }, b: null, an: false, sx: ev.clientX, sy: ev.clientY };
      // Ab hier gehören alle Bewegungen dieses Fingers dem Knopf, auch außerhalb des Bildes
      if (b.setPointerCapture && ev.isTrusted) b.setPointerCapture(ev.pointerId);
    }
    function losziehen() {
      h.merken(); serie.art = '';
      zug.an = true; zug.e = eintrag(zug.f);
      C.zeichnen(grund.getContext('2d'), grund.width, h.plan(), h.bilder(), { editor: true, ohne: zug.f });
      leinwand.classList.add('bb-schiebt'); h.waehlen(zug.f); griff();
    }
    /** Merkt Finger und Fundstück, von hier an wird gerechnet (auch wenn ein Finger dazukommt oder weggeht) */
    function griff() {
      var t = C.teil(h.plan(), zug.f);
      zug.von = { x: t.x, y: t.y, g: zug.e.g, w: zug.e.w, m: mitte(), s: spanne() };
    }
    function mitte() { return zug.b ? { x: (zug.a.p.x + zug.b.p.x) / 2, y: (zug.a.p.y + zug.b.p.y) / 2 } : zug.a.p; }
    function spanne() { return zug.b ? { l: Math.hypot(zug.b.p.x - zug.a.p.x, zug.b.p.y - zug.a.p.y) || 0.01, w: Math.atan2(zug.b.p.y - zug.a.p.y, zug.b.p.x - zug.a.p.x) } : null; }
    function bewegen(ev) {
      if (!zug) return;
      var wer = ev.pointerId === zug.a.pid ? zug.a : zug.b && ev.pointerId === zug.b.pid ? zug.b : null;
      if (!wer) return;
      wer.p = punkt(ev);
      if (!zug.an) { if (Math.hypot(ev.clientX - zug.sx, ev.clientY - zug.sy) <= 6) return; var jetzt = wer.p, r = leinwand.getBoundingClientRect(); wer.p = { x: (zug.sx - r.left) / r.width, y: (zug.sy - r.top) / r.height }; losziehen(); wer.p = jetzt; }
      ev.preventDefault();
      var v = zug.von, m = mitte(), s = spanne();
      if (s && v.s) {
        zug.e.g = Math.max(C.KLEIN, Math.min(C.GROSS, v.g * s.l / v.s.l));
        zug.e.w = Math.round(v.w + (s.w - v.s.w) * 180 / Math.PI) % 360;
      }
      C.hin(h.plan(), zug.f, v.x + m.x - v.m.x, v.y + m.y - v.m.y);
      if (!bild) bild = window.requestAnimationFrame(malen);
    }
    function malen() {
      bild = 0; if (!zug || !zug.an) return;
      var S = canvas.width, p = h.plan();
      ctx.clearRect(0, 0, S, S); ctx.drawImage(grund, 0, 0);
      C.teilZeichnen(ctx, S, p, zug.f, h.bilder(), true); C.mitteZeichnen(ctx, S, p, h.bilder(), { editor: true });
      h.lage(zug.f);
    }
    function ende() { var war = zug; zug = null; if (bild) { window.cancelAnimationFrame(bild); bild = 0; } leinwand.classList.remove('bb-schiebt'); return war; }
    function loslassen(ev) {
      if (!zug) return;
      if (zug.b && (ev.pointerId === zug.b.pid || ev.pointerId === zug.a.pid)) { // ein Finger bleibt: weiter schieben
        if (ev.pointerId === zug.a.pid) zug.a = zug.b;
        zug.b = null; griff(); return;
      }
      if (ev.pointerId !== zug.a.pid) return;
      var war = ende(); if (!war.an) return;
      letztes = Date.now();
      var zurSeite = C.ausweichen(h.plan(), war.f);
      h.fertig(); h.melden(name(war.f) + ' liegt jetzt hier.' + (zurSeite ? ' Es ist ein Stück gerutscht, damit ihr alle Fundstücke seht.' : ''));
    }
    function abbrechen() {
      if (!zug) return false;
      var war = ende(); if (!war.an) return false;
      letztes = Date.now(); h.verwerfen(); return true;
    }
    leinwand.addEventListener('pointerdown', start);
    leinwand.addEventListener('pointermove', bewegen);
    leinwand.addEventListener('pointerup', loslassen);
    leinwand.addEventListener('pointercancel', function (ev) { if (zug && ev.pointerId === zug.a.pid) abbrechen(); });

    // ------------------------------------------------------------ Tasten, Knöpfe, Antippen
    /** Eine Änderung; schnell wiederholte Tasten am selben Fundstück sind zusammen ein Schritt für „Rückgängig“. */
    function aendern(f, art, tun, text) {
      var jetzt = Date.now();
      if (serie.art !== f + art || jetzt - serie.zeit > 900) h.merken();
      serie = { art: f + art, zeit: jetzt };
      var e = eintrag(f), vorher = C.teil(h.plan(), f); tun(e, vorher); C.ausweichen(h.plan(), f);
      var n = C.teil(h.plan(), f), gleich = Math.abs(n.x - vorher.x) + Math.abs(n.y - vorher.y) + Math.abs(n.g - vorher.g) + Math.abs(n.w - vorher.w) < 0.001;
      h.fertig(); h.melden(gleich ? 'Weiter geht es nicht.' : name(f) + ' ' + text + '.');
    }
    function groesse(f, um) {
      aendern(f, 'g', function (e) { e.g = Math.round(Math.max(C.KLEIN, Math.min(C.GROSS, e.g + um)) * 100) / 100; }, um > 0 ? 'ist größer' : 'ist kleiner');
    }
    function drehen(f) { aendern(f, 'w', function (e) { e.w = (Math.round(e.w / DREH) * DREH + DREH) % 360; }, 'ist gedreht'); }
    wurzel.addEventListener('keydown', function (ev) {
      var b = ev.target.closest('.bb-feld[data-belegt="ja"]'), f = b && b.getAttribute('data-feld');
      if (!b || f === 'minderheit' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var r = RICHTUNG[ev.key];
      if (r) { var w = ev.shiftKey ? WEIT : SCHRITT; h.waehlen(f); aendern(f, 'lage', function (e, t) { C.hin(h.plan(), f, t.x + r[0] * w, t.y + r[1] * w); }, r[2]); }
      else if (ev.key === '+' || ev.key === '=') { h.waehlen(f); groesse(f, STUFE); }
      else if (ev.key === '-') { h.waehlen(f); groesse(f, -STUFE); }
      else if (ev.key === 'r' || ev.key === 'R') { h.waehlen(f); drehen(f); }
      else return;
      ev.preventDefault();
    });
    return {
      eben: function () { return Date.now() - letztes < 350; },
      abbrechen: abbrechen,
      hierhin: function (f, ev) { var z = punkt(ev); aendern(f, 'hin', function () { C.hin(h.plan(), f, z.x, z.y); }, 'liegt jetzt hier'); },
      knopf: function (f, art) { if (art === 'drehen') drehen(f); else groesse(f, art === 'groesser' ? STUFE : -STUFE); },
      serieEnde: function () { serie.art = ''; },
    };
  };
})();
