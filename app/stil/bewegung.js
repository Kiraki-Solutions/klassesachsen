/* Bewegung im gemalten Bild (stil/bewegung.css): legt Wolken und Vögel an, lässt Hasel zum neuen Platz hüpfen und sich über ein
   Fundstück freuen. Zierde ohne Information; alles aus bei „Weniger Bewegung“ und bei der Systemeinstellung. */
(function () {
  'use strict';
  var einst = window.klasseSachsenEinstellungen;
  function ruhig() {
    if (einst && einst.ruhig) return einst.ruhig();
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function neu(art, klasse, inhalt) {
    var e = document.createElement(art);
    e.className = klasse;
    e.setAttribute('aria-hidden', 'true');
    if (inhalt) e.innerHTML = inhalt;
    return e;
  }
  function wolken(ziel, zahl) {
    for (var i = 0; i < zahl; i++) ziel.appendChild(neu('b', 'bw-wolke'));
    return ziel;
  }

  /* ---------- Wolken und Vögel ---------- */
  var welt = document.querySelector('.sw-start .sw-welt');
  if (welt) {
    var szene = neu('div', 'bw-szene');
    szene.appendChild(wolken(neu('div', 'bw-himmel'), 3));
    szene.appendChild(neu('span', 'sw-schwarm', '<i></i><i></i><i></i>'));
    welt.appendChild(szene);
  }
  var sachsen = document.querySelector('.sw-leben--sachsen');
  if (sachsen) wolken(sachsen, 3);
  var burg = document.querySelector('.sw-leben--burg');
  if (burg) burg.insertBefore(wolken(neu('div', 'bw-himmel'), 2), burg.firstChild);

  /* ---------- Hasel auf der Karte ---------- */
  var wir = document.querySelector('.sw-karte [data-wir]');
  var ebene = document.querySelector('[data-ebene-inhalt]');
  if (!wir || !ebene || !wir.animate) return;
  var teile = [wir.querySelector('.fg-figur'), wir.querySelector('.sw-wir-schild')].filter(Boolean);
  var platz = null, laeufe = [];

  /** Mitte der Figur im Maß der Karte: Verschieben und Zoomen der Karte zählen nicht als Weg */
  function lage() {
    if (wir.hidden || !ebene.hasAttribute('data-bereit')) return null;
    var e = ebene.getBoundingClientRect(), r = wir.getBoundingClientRect(), s = e.width / ebene.offsetWidth;
    if (!r.width || !s) return null;
    return { x: (r.left + r.width / 2 - e.left) / s, y: (r.top + r.height / 2 - e.top) / s, s: s, k: r.width / wir.offsetWidth };
  }
  /** Zwei Sprünge vom alten zum neuen Platz: Bogen über translate, gerechnet in px der Figur */
  function huepfen(dx, dy) {
    var weite = Math.hypot(dx, dy), hoch = Math.min(46, 14 + weite * 0.16), bilder = [], n = 16;
    for (var i = 0; i <= n; i++) {
      var t = i / n, bogen = Math.abs(Math.sin(t * Math.PI * 2)) * hoch;
      bilder.push({ translate: (dx * (1 - t)).toFixed(1) + 'px ' + (dy * (1 - t) - bogen).toFixed(1) + 'px' });
    }
    laeufe.forEach(function (l) { l.cancel(); });
    laeufe = teile.map(function (teil) { return teil.animate(bilder, { duration: 620, easing: 'ease-in-out' }); });
  }
  function pruefen() {
    var jetzt = lage(), alt = platz;
    if (!jetzt) return;
    platz = jetzt;
    if (!alt || ruhig()) return;
    var dx = (alt.x - jetzt.x) * jetzt.s / jetzt.k, dy = (alt.y - jetzt.y) * jetzt.s / jetzt.k;
    if (Math.hypot(dx, dy) > 24) huepfen(dx, dy);
  }
  new MutationObserver(pruefen).observe(wir, { attributes: true, attributeFilter: ['style', 'data-seite', 'hidden'] });
  new MutationObserver(pruefen).observe(ebene, { attributes: true, attributeFilter: ['data-bereit'] });

  /* ---------- Freude nach einem gewonnenen Fundstück ---------- */
  function freuen() {
    if (ruhig() || wir.hidden) return;
    var sterne = neu('span', 'bw-sterne', [[-74, -46, 0], [70, -58, 90], [-40, -92, 180], [44, -98, 260], [2, -112, 60]].map(function (p) {
      return '<i style="--sx:' + p[0] + 'px;--sy:' + p[1] + 'px;--ab:' + p[2] + 'ms"></i>';
    }).join(''));
    wir.setAttribute('data-freut', '');
    wir.appendChild(sterne);
    window.setTimeout(function () { wir.removeAttribute('data-freut'); sterne.remove(); }, 1900);
  }
  var fund = document.querySelector('[data-fund]');
  window.addEventListener('load', function () {
    if (!fund || fund.hidden) return;
    window.setTimeout(function () {
      /* Liegt noch ein Fenster davor, freut sich Hasel erst, wenn es zu ist */
      var fenster = document.querySelector('dialog[open]');
      if (fenster) fenster.addEventListener('close', function () { window.setTimeout(freuen, 250); }, { once: true });
      else freuen();
    }, 600);
  });
})();
