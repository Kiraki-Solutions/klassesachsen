/* klasseSachsen · Bedienung des Rahmens: Themenwahl, Wahl Schulklasse/Familie, Verbindungsanzeige, Menüs schließen. */
(function () {
  'use strict';
  var thema = window.klasseSachsenThema;

  /* Themenwahl: alle Wahlfelder der Seite (Kopfmenü, Redaktion › Gestaltung) zeigen dasselbe Thema */
  function themenwahlAbgleichen() {
    var id = thema ? thema.aktuell() : 'start';
    document.querySelectorAll('input[data-thema-wahl]').forEach(function (feld) {
      feld.checked = feld.value === id;
    });
    return id;
  }
  /* Ansage nur nach einer Wahl, nicht beim Laden: Vorleser hören, welches Erscheinungsbild jetzt gilt */
  function themaAnsagen() {
    var gewaehlt = document.querySelector('input[data-thema-wahl]:checked');
    var text = gewaehlt ? 'Erscheinungsbild: ' + gewaehlt.getAttribute('data-name') : '';
    document.querySelectorAll('[data-thema-meldung]').forEach(function (meldung) {
      meldung.textContent = text;
    });
  }
  document.addEventListener('change', function (ereignis) {
    var feld = ereignis.target;
    if (!feld.matches || !feld.matches('input[data-thema-wahl]') || !thema) return;
    thema.setzen(feld.value);
    themenwahlAbgleichen();
    themaAnsagen();
  });
  themenwahlAbgleichen();

  /* Wer spielt? Schulklasse oder Familie */
  document.querySelectorAll('[data-wahl]').forEach(function (gruppe) {
    gruppe.addEventListener('click', function (ereignis) {
      var knopf = ereignis.target.closest('button');
      if (!knopf || !gruppe.contains(knopf)) return;
      gruppe.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', b === knopf ? 'true' : 'false');
      });
    });
  });

  /* Verbindung (A22): zeigt, ob das Gerät gerade online ist; ohne Netz steht der Text sichtbar da */
  var plakette = document.querySelector('[data-verbindung]');
  function verbindungZeigen() {
    if (!plakette) return;
    var online = navigator.onLine !== false;
    plakette.setAttribute('data-verbindung', online ? 'an' : 'aus');
    var text = plakette.querySelector('.text');
    if (text) text.textContent = online ? 'Verbunden' : 'Ohne Netz – alles wird gespeichert';
  }
  window.addEventListener('online', verbindungZeigen);
  window.addEventListener('offline', verbindungZeigen);
  verbindungZeigen();

  /* Redaktion am Handy: aktiven Punkt der Querreihe in die Mitte schieben, ohne die Seite zu bewegen */
  document.querySelectorAll('.seitenleiste').forEach(function (leiste) {
    var aktiv = leiste.querySelector('[aria-current="page"]');
    if (aktiv && leiste.scrollWidth > leiste.clientWidth) {
      leiste.scrollLeft = aktiv.offsetLeft - (leiste.clientWidth - aktiv.offsetWidth) / 2;
    }
  });

  /* Menüs: Escape und Klick daneben schließen */
  function menuesSchliessen(ausser) {
    document.querySelectorAll('details.menue[open]').forEach(function (m) {
      if (m !== ausser) m.removeAttribute('open');
    });
  }
  document.addEventListener('click', function (ereignis) {
    menuesSchliessen(ereignis.target.closest('details.menue'));
  });
  document.addEventListener('keydown', function (ereignis) {
    if (ereignis.key !== 'Escape') return;
    var offen = document.querySelector('details.menue[open]');
    if (!offen) return;
    offen.removeAttribute('open');
    var kopf = offen.querySelector('summary');
    if (kopf) kopf.focus();
  });
})();
