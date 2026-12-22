/* Unterkante der Kopfleiste als --kopf-u auf <body>: Anzeigen, Schalter und Tafeln der Spielwelt stehen darunter,
   auch wenn die Kopfleiste am schmalen Handy in zwei Zeilen umbricht. Ohne Skript gilt der Wert aus dem CSS. */
/* Maßeinheit der Oberfläche (--e aus spielwelt.css) in Bildschirm-px: 1 unter 1440 px, darüber wächst sie mit dem Fenster; Karte und Figur
   rechnen ihre festen Abstände damit um */
window.swEinheit = function () {
  var p = document.createElement('div');
  p.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;height:0;width:calc(1000*var(--e,1px))';
  document.documentElement.appendChild(p);
  var u = p.getBoundingClientRect().width / 1000;
  p.remove();
  return u > 0 ? u : 1;
};
(function () {
  'use strict';
  var kopf = document.querySelector('.kopf');
  if (!kopf) return;
  /* dazu die Unterkante der Anzeigeleiste der Karte als --hud-u: bricht sie am Tablet in eine zweite Zeile um, rückt der
     Stockwerk-Kasten darunter statt sie zu überdecken */
  var hud = document.querySelector('.sw-karte .sw-hud');
  function messen() {
    document.body.style.setProperty('--kopf-u', Math.round(kopf.offsetTop + kopf.offsetHeight) + 'px');
    if (hud) document.body.style.setProperty('--hud-u', Math.round(hud.getBoundingClientRect().bottom) + 'px');
  }
  messen();
  window.addEventListener('resize', messen);
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(messen); ro.observe(kopf); if (hud) ro.observe(hud); }
})();
/* Bildquelle der Karte und größere Textabstände (WCAG 1.4.12, 21.12.2026): Wächst die Ortstafel über die Quellenzeile, wird die
   Zeile zum „i“-Knopf links neben der Tafel (wie am Handy), die Quelle klappt dort auf. Bei normalen Abständen ändert sich nichts. */
(function () {
  'use strict';
  var vermerk = document.querySelector('.sw-karte .sw-vermerk');
  var tafeln = [].slice.call(document.querySelectorAll('.sw-karte-tafel'));
  if (!vermerk || !tafeln.length || !vermerk.querySelector('.sw-vermerk-i')) return;
  function passen() {
    vermerk.classList.remove('sw-vermerk--knopf'); vermerk.style.right = '';
    if (window.innerWidth < 768 || getComputedStyle(vermerk).display === 'none') return;
    var v = vermerk.getBoundingClientRect(), t = null;
    tafeln.forEach(function (x) { var r = x.getBoundingClientRect(); if (r.width && v.left < r.right && v.right > r.left && v.top < r.bottom && v.bottom > r.top) t = r; });
    if (!v.width || !t) return;
    var eltern = (vermerk.offsetParent || document.body).getBoundingClientRect();
    vermerk.classList.add('sw-vermerk--knopf');
    vermerk.style.right = Math.round(eltern.right - t.left + 8) + 'px';
  }
  var warte = 0;
  function spaeter() { if (warte) return; warte = requestAnimationFrame(function () { warte = 0; passen(); }); }
  spaeter();
  window.addEventListener('resize', spaeter);
  window.addEventListener('load', spaeter);
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(spaeter); tafeln.forEach(function (x) { ro.observe(x); }); vermerk.querySelectorAll('p').forEach(function (p) { ro.observe(p); }); }
})();
/* Anzeigeleiste und Umschalter Karte/Liste bei größeren Textabständen (WCAG 1.4.12, 21.12.2026): läuft die Leiste unter den Umschalter,
   endet sie links davon und bricht um. Bei normalen Abständen ändert sich nichts. */
(function () {
  'use strict';
  var hud = document.querySelector('.sw-karte .sw-hud');
  var um = document.querySelector('.sw-karte .sw-umschalter');
  if (!hud || !um) return;
  function passen() {
    hud.style.right = ''; hud.style.maxWidth = ''; hud.style.flexWrap = '';
    var u = um.getBoundingClientRect();
    if (!u.width) return;
    var stoss = [].some.call(hud.children, function (k) { var r = k.getBoundingClientRect(); return r.width && r.right > u.left && r.left < u.right && r.top < u.bottom && r.bottom > u.top; });
    if (!stoss) return;
    var eltern = (hud.offsetParent || document.body).getBoundingClientRect();
    hud.style.right = Math.round(eltern.right - u.left + 8) + 'px';
    if (!document.querySelector('.sw-geschoss-wahl')) hud.style.flexWrap = 'wrap';
    hud.style.maxWidth = Math.max(120, Math.round(u.left - hud.getBoundingClientRect().left - 8)) + 'px';
  }
  var warte = 0;
  function spaeter() { if (warte) return; warte = requestAnimationFrame(function () { warte = 0; passen(); }); }
  spaeter();
  window.addEventListener('resize', spaeter);
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(spaeter); [].forEach.call(hud.children, function (k) { ro.observe(k); }); }
})();
