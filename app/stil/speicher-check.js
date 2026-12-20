/* klasseSachsen · Speicher-Check vor dem Ausflug: freier Platz per navigator.storage.estimate()
   gegen die Größe des Offline-Pakets; bei zu wenig Platz hält er „Auf diesem Gerät laden“ an und sagt, was zu tun ist.
   Ist der Speicher noch nicht dauerhaft (navigator.storage.persisted), Hinweis auf den Home-Bildschirm (Hilfe #home). */
(function () {
  'use strict';
  var box = document.querySelector('[data-speicher]');
  if (!box) return;
  var text = box.querySelector('[data-speicher-text]'), home = document.querySelector('[data-speicher-home]');
  var mb = Number(box.getAttribute('data-speicher-mb')) || 38, genug = true;
  var gross = function (b) { return b >= 1e9 ? (b / 1e9).toFixed(1).replace('.', ',') + ' GB' : Math.round(b / 1e6) + ' MB'; };
  function zeigen(stufe, satz) { box.setAttribute('data-stufe', stufe); text.textContent = satz; }
  var S = navigator.storage;
  if (!S || !S.estimate) zeigen('offen', 'Die Quest braucht ' + mb + ' MB. Dieser Browser zeigt den freien Platz nicht an.');
  else S.estimate().then(function (e) {
    var frei = (e.quota || 0) - (e.usage || 0);
    genug = frei >= mb * 1e6 * 1.5;
    zeigen(genug ? 'ja' : 'nein', genug
      ? 'Genug Platz: ' + gross(frei) + ' frei, die Quest braucht ' + mb + ' MB.'
      : 'Zu wenig Platz: nur ' + gross(frei) + ' frei, die Quest braucht ' + mb + ' MB. Löscht alte Fotos oder Videos auf dem Gerät und prüft erneut.');
  });
  if (S && S.persisted && home) S.persisted().then(function (ja) { home.hidden = ja; });
  /* Vor dem Laden: bei zu wenig Platz anhalten (läuft vor dem Lade-Knopf in stil/verwaltung-aktionen.js) */
  document.addEventListener('click', function (ev) {
    if (!genug && ev.target.closest('[data-offline-laden]')) { ev.stopImmediatePropagation(); ev.preventDefault(); box.focus && box.setAttribute('tabindex', '-1'); box.focus(); }
  }, true);
})();
