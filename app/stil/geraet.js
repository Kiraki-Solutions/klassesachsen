/* klasseSachsen · Geräteprüfung und Fassungshinweis, in jeder Ansicht (eingefügt von _quelle/robust.mjs).
   1. Geräteprüfung: fehlt dem Browser etwas, das die App braucht, oder ist das System zu alt, steht oben ein
      Hinweis mit der Liste der Geräte, auf denen klasseSachsen läuft. Bewusst ES5, damit die Prüfung auch auf alten Geräten läuft.
   2. Neue Fassung: liegt eine neue Fassung bereit, erscheint „Neue Fassung verfügbar – neu laden“; nie während ein
      Minispiel läuft, dann erst danach. Erst der Knopf übernimmt die neue Fassung (sw.js wartet darauf). */
(function () {
  'use strict';
  var GERAETE = ['iPad und iPhone ab iOS 16.4', 'Android-Tablets und -Handys ab Android 10 mit aktuellem Chrome',
    'Computer mit aktuellem Chrome, Edge, Firefox oder Safari'];

  function css(eigenschaft, wert) { return !!(window.CSS && window.CSS.supports && window.CSS.supports(eigenschaft, wert)); }
  function systemZuAlt() {
    var ua = navigator.userAgent || '';
    var ios = /(?:iPhone|iPad|iPod).*? OS (\d+)_(\d+)/.exec(ua);
    if (ios && (Number(ios[1]) < 16 || (Number(ios[1]) === 16 && Number(ios[2]) < 4))) return true;
    var android = /Android (\d+)/.exec(ua);
    return !!(android && Number(android[1]) < 10);
  }
  function fehlt() {
    return systemZuAlt() || !window.Promise || !window.fetch || !window.localStorage || !css('display', 'grid')
      || !css('color', 'color-mix(in srgb, red 50%, blue)') || !css('inset', '0');
  }

  function geraetHinweis() {
    var weiter = false;
    try { weiter = window.sessionStorage.getItem('klassesachsen-geraet-weiter') === 'ja'; } catch (f) { weiter = false; }
    if (weiter) return;
    var box = document.createElement('section');
    box.className = 'geraet-hinweis';
    box.setAttribute('role', 'alert');
    box.setAttribute('aria-labelledby', 'geraet-titel');
    var punkte = '';
    for (var i = 0; i < GERAETE.length; i++) punkte += '<li>' + GERAETE[i] + '</li>';
    box.innerHTML = '<h2 id="geraet-titel">Dieses Gerät ist zu alt für klasseSachsen</h2>'
      + '<p>Manches wird falsch angezeigt oder geht nicht. Am besten nehmt ihr ein anderes Gerät. klasseSachsen läuft auf:</p>'
      + '<ul>' + punkte + '</ul>'
      + '<button type="button" class="neben" data-geraet-weiter>Trotzdem versuchen</button>';
    document.body.insertBefore(box, document.body.firstChild);
    box.querySelector('[data-geraet-weiter]').addEventListener('click', function () {
      try { window.sessionStorage.setItem('klassesachsen-geraet-weiter', 'ja'); } catch (f) { box.setAttribute('data-nur-diese-seite', 'ja'); }
      box.parentNode.removeChild(box);
    });
  }

  /* ---------- Neue Fassung ---------- */
  var wartend = null, gezeigt = false;
  function minispielLaeuft() {
    return !!document.querySelector('.ms[data-zustand="laeuft"], .ms[data-zustand="frage"], .ms[data-zustand="aufloesung"]');
  }
  function fassungZeigen() {
    if (gezeigt || !wartend) return;
    if (minispielLaeuft()) { window.setTimeout(fassungZeigen, 3000); return; }
    gezeigt = true;
    var hinweis = document.createElement('div');
    hinweis.className = 'fassung-hinweis';
    hinweis.setAttribute('role', 'status');
    hinweis.innerHTML = '<p>Neue Fassung verfügbar</p><button type="button" class="haupt" data-fassung-laden>Neu laden</button>';
    document.body.appendChild(hinweis);
    hinweis.querySelector('[data-fassung-laden]').addEventListener('click', function () {
      if (wartend) wartend.postMessage('fassung-uebernehmen');
      else window.location.reload();
    });
  }
  function beobachten(reg) {
    if (!reg) return;
    if (reg.waiting && navigator.serviceWorker.controller) { wartend = reg.waiting; fassungZeigen(); }
    reg.addEventListener('updatefound', function () {
      var neu = reg.installing;
      if (!neu) return;
      neu.addEventListener('statechange', function () {
        if (neu.state === 'installed' && navigator.serviceWorker.controller) { wartend = neu; fassungZeigen(); }
      });
    });
  }

  function start() {
    if (fehlt()) geraetHinweis();
    if (!('serviceWorker' in navigator)) return;
    var neuGeladen = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!gezeigt || neuGeladen) return;
      neuGeladen = true;
      window.location.reload();
    });
    navigator.serviceWorker.register('sw.js', { scope: './' }).then(function (reg) {
      beobachten(reg);
      // ohne Netz scheitert die Nachfrage erwartbar; die nächste Seite fragt wieder
      return reg.update().catch(function () { document.documentElement.setAttribute('data-fassung-pruefung', 'ohne-netz'); });
    }).catch(function (grund) { if (window.console) window.console.warn('Service Worker', grund); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
