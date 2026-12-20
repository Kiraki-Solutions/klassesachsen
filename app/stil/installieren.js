/* klasseSachsen · Hilfe „Auf den Home-Bildschirm legen“: markiert das eigene Gerät, zeigt „Erledigt“ in der
   installierten App und den Knopf „App installieren“ nur, wo der Browser dafür beforeinstallprompt meldet (Chrome, Edge). */
(function () {
  'use strict';
  var box = document.querySelector('[data-home]');
  if (!box) return;
  var ua = navigator.userAgent || '';
  var geraet = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : (/Android/.test(ua) ? 'android' : '');
  var ziel = geraet && box.querySelector('[data-geraet="' + geraet + '"]');
  if (ziel) { ziel.classList.add('hilfe-home-geraet--euer'); ziel.querySelector('[data-euer]').hidden = false; }
  if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) box.querySelector('[data-home-fertig]').hidden = false;
  var knopf = box.querySelector('[data-home-installieren]'), anfrage = null;
  window.addEventListener('beforeinstallprompt', function (ev) { ev.preventDefault(); anfrage = ev; knopf.hidden = false; });
  knopf.addEventListener('click', function () {
    if (!anfrage) return;
    anfrage.prompt();
    anfrage.userChoice.then(function (w) { if (w.outcome === 'accepted') { knopf.hidden = true; box.querySelector('[data-home-fertig]').hidden = false; } });
    anfrage = null;
  });
})();
