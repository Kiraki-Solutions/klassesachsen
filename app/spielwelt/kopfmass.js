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
