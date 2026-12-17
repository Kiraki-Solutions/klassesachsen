/* Unterkante der Kopfleiste als --kopf-u auf <body>: Anzeigen, Schalter und Tafeln der Spielwelt stehen darunter,
   auch wenn die Kopfleiste am schmalen Handy in zwei Zeilen umbricht. Ohne Skript gilt der Wert aus dem CSS. */
(function () {
  'use strict';
  var kopf = document.querySelector('.kopf');
  if (!kopf) return;
  function messen() {
    document.body.style.setProperty('--kopf-u', Math.round(kopf.offsetTop + kopf.offsetHeight) + 'px');
  }
  messen();
  window.addEventListener('resize', messen);
  if ('ResizeObserver' in window) new ResizeObserver(messen).observe(kopf);
})();
