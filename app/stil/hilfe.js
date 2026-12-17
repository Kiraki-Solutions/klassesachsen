/* klasseSachsen · Hilfe (A23): Meldeformular für Störungen. Pflicht ist nur die Wahl „Was geht nicht?“;
   der Fehler steht am Feld mit Ausweg. Die Meldung bleibt ohne Namen auf dem Gerät (localStorage „klassesachsen-meldungen“);
   im Betrieb geht sie mit dem nächsten Netz an das Ticketsystem. */
(function () {
  'use strict';
  var form = document.querySelector('[data-melde-form]');
  if (!form) return;
  var wahl = form.querySelector('[data-melde-wahl]'), fehler = form.querySelector('[data-melde-fehler]');
  var erfolg = form.querySelector('[data-melde-erfolg]'), text = form.querySelector('#melden-text');

  function fehlerSetzen(an) {
    fehler.hidden = !an;
    fehler.textContent = an ? 'Wählt bitte aus, was nicht geht. Wisst ihr es nicht genau, nehmt „Etwas anderes“.' : '';
    form.querySelectorAll('input[name="was"]').forEach(function (r) {
      if (an) r.setAttribute('aria-invalid', 'true'); else r.removeAttribute('aria-invalid');
    });
    wahl.classList.toggle('hilfe-wahl--fehler', an);
  }
  wahl.addEventListener('change', function () { fehlerSetzen(false); });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var gewaehlt = form.querySelector('input[name="was"]:checked');
    if (!gewaehlt) { fehlerSetzen(true); form.querySelector('input[name="was"]').focus(); return; }
    var meldung = { was: gewaehlt.value, text: text.value.trim().slice(0, 300), zeit: new Date().toISOString() };
    var gespeichert = true;
    try {
      var liste = JSON.parse(window.localStorage.getItem('klassesachsen-meldungen') || '[]');
      liste.push(meldung);
      window.localStorage.setItem('klassesachsen-meldungen', JSON.stringify(liste.slice(-20)));
    } catch (f) { gespeichert = false; }
    erfolg.hidden = false;
    erfolg.textContent = gespeichert
      ? 'Danke! Eure Meldung „' + gewaehlt.value + '“ ist gespeichert. Sagt es auch eurer Lehrkraft.'
      : 'Speichern geht gerade nicht. Sagt es bitte eurer Lehrkraft.';
    form.reset();
    erfolg.setAttribute('tabindex', '-1');
    erfolg.focus();
  });
})();
