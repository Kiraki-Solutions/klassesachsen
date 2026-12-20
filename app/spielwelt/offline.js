/* klasseSachsen · Ohne Netz: meldet den Service Worker (sw.js) an. Ist die Kernstrecke gespeichert, zeigt die Verbindungsplakette
   „Bereit ohne Netz“; ohne Netz „Ohne Netz“ mit dem Hinweis, dass das Spiel gespeichert bleibt. */
(function () {
  'use strict';
  var html = document.documentElement;

  function anzeigen() {
    var bereit = html.getAttribute('data-offline-bereit') === 'ja';
    document.querySelectorAll('[data-verbindung]').forEach(function (p) {
      var text = p.querySelector('[data-verbindung-text]') || p.querySelector('span');
      if (!navigator.onLine) {
        p.setAttribute('data-verbindung', 'aus');
        p.setAttribute('title', 'Euer Spiel bleibt gespeichert.');
        if (text) text.textContent = 'Ohne Netz – alles wird gespeichert';
      } else if (bereit) {
        p.setAttribute('data-verbindung', 'bereit');
        p.setAttribute('title', 'Die App läuft auch ohne Netz weiter.');
        if (text) text.textContent = 'Bereit ohne Netz';
      }
    });
  }

  /* Spielstand und Bilder sollen nicht verschwinden, wenn das Gerät Speicher räumt */
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persisted().then(function (schon) { return schon || navigator.storage.persist(); })
      .then(function (ja) { html.setAttribute('data-speicher-dauerhaft', ja ? 'ja' : 'nein'); })
      .catch(function () { html.setAttribute('data-speicher-dauerhaft', 'nein'); });
  }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js', { scope: './' }).then(function () {
      return navigator.serviceWorker.ready;
    }).then(function (anmeldung) {
      var kanal = new MessageChannel();
      kanal.port1.onmessage = function (e) {
        html.setAttribute('data-offline-bereit', e.data.fehlt === 0 ? 'ja' : 'nein');
        anzeigen();
      };
      anmeldung.active.postMessage('kern-pruefen', [kanal.port2]);
    }).catch(function (grund) {
      html.setAttribute('data-offline-bereit', 'nein');
      if (window.console) window.console.warn('Service Worker', grund);
    });
  }
  window.addEventListener('online', anzeigen);
  window.addEventListener('offline', anzeigen);
  window.setTimeout(anzeigen, 0);
})();
