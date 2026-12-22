/* klasseSachsen · Geräusche: Klicktöne und Spieltöne, im Gerät erzeugt (Web Audio), ohne Dateien und ohne Netz.
   Schnittstelle: window.klasseSachsenKlang.ton(name) mit 'tipp' | 'ziehen' | 'ablegen' | 'richtig' | 'falsch' | 'fund' | 'fertig'.
   'tipp' hängt hier einmal zentral an Knöpfen und Links der Spielansichten; spielt ein Spiel im selben Tipp einen eigenen Ton, entfällt er.
   Aus mit dem Schalter „Geräusche“ (bildbeitrag/einstellungen.js, „geraeusche“), sofort und ohne Neuladen. Kein Ton dauert länger als 2 s
   (WCAG 1.4.2). Spricht die Vorlesestimme, sind die Töne deutlich leiser. Ohne Web Audio oder vor der ersten Bedienung bleibt es still.
   legen(ctx, ziel, name, zeit) baut einen Ton in einen beliebigen Kontext und gibt seine Dauer zurück (zum Messen im OfflineAudioContext). */
(function () {
  'use strict';
  var Kontext = window.AudioContext || window.webkitAudioContext;
  var LEISER = 0.3; // Faktor, solange vorgelesen wird
  var LIEST = '[data-vorlesen][aria-pressed="true"], [data-vorlesen-knopf][aria-pressed="true"], .ms-vorlesen[aria-pressed="true"]';
  var BEDIENBAR = 'button, a[href], summary, [role="button"], input[type="checkbox"], input[type="radio"]';
  var GESPERRT = ':disabled, [aria-disabled="true"], [inert]';

  /* Ein Teilton: Sinus mit weichem Anfang (kein Knacken) und Ausklang bis 0. von/nach in Hz, laut als Spitze 0 bis 1, Zeiten in Sekunden */
  function teilton(ctx, ziel, t, von, nach, laut, dauer) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    var an = Math.min(0.005, dauer / 4), aus = Math.min(0.02, dauer / 4);
    o.type = 'sine';
    o.frequency.setValueAtTime(von, t);
    if (nach !== von) o.frequency.exponentialRampToValueAtTime(nach, t + dauer * 0.6);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(laut, t + an);
    g.gain.exponentialRampToValueAtTime(laut * 0.02, t + dauer - aus);
    g.gain.linearRampToValueAtTime(0, t + dauer);
    o.connect(g); g.connect(ziel);
    o.start(t); o.stop(t + dauer + 0.005);
  }
  /* Glockenspiel: Grundton und zwei kurze, leise Obertöne eines Metallstabs */
  function glocke(ctx, ziel, t, f, laut, dauer) {
    teilton(ctx, ziel, t, f, f, laut, dauer);
    teilton(ctx, ziel, t, f * 2.76, f * 2.76, laut * 0.16, dauer * 0.35);
    teilton(ctx, ziel, t, f / 2, f / 2, laut * 0.22, dauer * 0.6);
  }
  /* Holzstab: Grundton und kurzer Oberton zwei Oktaven höher */
  function holz(ctx, ziel, t, von, nach, laut, dauer) {
    teilton(ctx, ziel, t, von, nach, laut, dauer);
    teilton(ctx, ziel, t, von * 4, nach * 4, laut * 0.14, dauer * 0.35);
  }
  /* Noten: [Beginn, Hz, Lautstärke, Dauer] */
  function folge(ctx, ziel, t, noten) {
    return noten.reduce(function (ende, n) { glocke(ctx, ziel, t + n[0], n[1], n[2], n[3]); return Math.max(ende, n[0] + n[3]); }, 0);
  }
  var TOENE = {
    tipp: function (c, z, t) { holz(c, z, t, 760, 620, 0.13, 0.065); return 0.065; },
    ziehen: function (c, z, t) { holz(c, z, t, 420, 560, 0.1, 0.1); return 0.1; },
    ablegen: function (c, z, t) { holz(c, z, t, 560, 380, 0.15, 0.13); return 0.13; },
    richtig: function (c, z, t) { return folge(c, z, t, [[0, 784, 0.12, 0.35], [0.09, 1047, 0.12, 0.4], [0.18, 1319, 0.12, 0.5]]); },
    falsch: function (c, z, t) { holz(c, z, t, 440, 440, 0.11, 0.22); holz(c, z, t + 0.14, 392, 392, 0.1, 0.3); return 0.44; },
    fund: function (c, z, t) {
      return folge(c, z, t, [[0, 523, 0.1, 0.22], [0.08, 659, 0.1, 0.24], [0.16, 784, 0.1, 0.3], [0.27, 1047, 0.11, 0.65], [0.27, 1319, 0.06, 0.6]]);
    },
    fertig: function (c, z, t) {
      return folge(c, z, t, [[0, 784, 0.1, 0.25], [0.13, 1047, 0.1, 0.25], [0.26, 1319, 0.1, 0.25], [0.39, 1568, 0.1, 0.35],
        [0.62, 1047, 0.08, 1.1], [0.62, 1319, 0.07, 1.1], [0.62, 1568, 0.06, 1.05], [0.78, 2093, 0.04, 0.8]]);
    },
  };
  function legen(ctx, ziel, name, zeit) { return TOENE[name](ctx, ziel, zeit); }

  var ctx = null, ausgang = null;
  var gedrueckt = 0, eigener = -1, geplant = 0;

  /* Stand am html-Element (bildbeitrag/einstellungen.js): gilt auch, wenn das Gerät nichts speichern darf */
  function an() { return document.documentElement.getAttribute('data-einst-geraeusche') !== 'aus'; }
  function liestVor() {
    return !!document.querySelector(LIEST) || !!(window.speechSynthesis && window.speechSynthesis.speaking);
  }
  /* Kontext erst bei der ersten Bedienung: vorher lässt ihn der Browser nicht klingen */
  function wecken() {
    if (!Kontext || !an()) return;
    if (!ctx) {
      try { ctx = new Kontext(); } catch (fehler) { Kontext = null; return; } // kein Tonausgang am Gerät: still weiterspielen
    }
    if (ctx.state !== 'running' && ctx.state !== 'closed') return ctx.resume();
  }
  function stumm() {
    if (!ausgang) return;
    var a = ausgang;
    ausgang = null;
    a.gain.setTargetAtTime(0, ctx.currentTime, 0.008);
    window.setTimeout(function () { a.disconnect(); }, 80);
  }
  function spielen(name) {
    if (!ctx || !an()) return;
    if (!ausgang) { ausgang = ctx.createGain(); ausgang.connect(ctx.destination); }
    var g = ctx.createGain();
    g.gain.value = liestVor() ? LEISER : 1;
    g.connect(ausgang);
    var dauer = legen(ctx, g, name, ctx.currentTime + 0.005);
    window.setTimeout(function () { g.disconnect(); }, dauer * 1000 + 300);
  }
  function abspielen(name) {
    if (!an()) return;
    if (!ctx && !(window.navigator.userActivation && window.navigator.userActivation.hasBeenActive)) return;
    var wach = wecken();
    if (!ctx) return;
    if (ctx.state === 'running') { spielen(name); return; }
    var seit = Date.now();
    // Der Kontext wacht gerade auf: nur spielen, wenn der Ton noch zur Bedienung passt
    if (wach) wach.then(function () { if (Date.now() - seit < 300) spielen(name); }, function () { ctx = null; });
  }
  function ton(name) {
    if (!Object.prototype.hasOwnProperty.call(TOENE, name)) return;
    eigener = Date.now();
    abspielen(name);
  }

  window.klasseSachsenKlang = { ton: ton, legen: legen, namen: Object.keys(TOENE) };

  /* 'tipp' zentral: nur in den Spielansichten, nicht bei Lehrkraft, Redaktion (arbeit-seite), Rundgang und Auswahlseite */
  if (!Kontext || document.body.matches('.arbeit-seite, [data-rundgang], [data-auswahl]')) return;

  window.addEventListener('pointerdown', function (e) {
    gedrueckt = Date.now();
    if (e.pointerType === 'mouse') wecken();
  }, { capture: true, passive: true });
  window.addEventListener('pointerup', function () { wecken(); }, { capture: true, passive: true });

  window.addEventListener('click', function (e) {
    var el = e.isTrusted && e.target.closest ? e.target.closest(BEDIENBAR) : null;
    if (!el || el.closest(GESPERRT)) return;
    wecken();
    // Tastatur hat kein pointerdown: dann zählt nur dieser Klick
    var ab = e.detail === 0 ? Date.now() : gedrueckt;
    window.clearTimeout(geplant);
    // Nach allen Lauschern des Klicks: hat das Spiel seit dem Drücken selbst einen Ton gespielt, entfällt der Klickton
    geplant = window.setTimeout(function () { if (eigener < ab) abspielen('tipp'); }, 0);
  }, true);

  document.addEventListener('einstellungen-geaendert', function (e) {
    if (!e.detail || e.detail.name !== 'geraeusche') return;
    if (e.detail.wert === 'aus') stumm(); else ton('richtig'); // Probe beim Einschalten
  });
  document.addEventListener('visibilitychange', function () {
    if (ctx && document.hidden && ctx.state === 'running') ctx.suspend();
  });
})();
