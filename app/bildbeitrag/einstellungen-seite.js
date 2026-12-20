/* klasseSachsen · Ansicht Einstellungen (A21): Schalter und Stufen an bildbeitrag/einstellungen.js binden, Vorschau sofort.
   Erscheinungsbild schaltet stil/rahmen.js (input[data-thema-wahl]). */
(function () {
  'use strict';
  var E = window.klasseSachsenEinstellungen;
  var form = document.querySelector('[data-einstellungen-form]');
  if (!E || !form) return;
  var NAMEN = { langsam: 'Langsam', normal: 'Normal', schnell: 'Schnell', gross: 'groß', 'sehr-gross': 'sehr groß' };

  function setzenAusStand() {
    var e = E.lesen();
    form.querySelectorAll('[data-einstellung]').forEach(function (el) {
      var n = el.getAttribute('data-einstellung');
      if (el.type === 'radio') el.checked = el.value === e[n];
    });
    // Schalter: „an“ bedeutet den zweiten Wert (einfach, hoch, ruhig) bzw. „an“ beim Vorlesen
    var an = { vorlesen: e.vorlesen === 'an', allesvorlesen: e.allesvorlesen === 'an', sprache: e.sprache === 'einfach', kontrast: e.kontrast === 'hoch', bewegung: e.bewegung === 'ruhig' };
    Object.keys(an).forEach(function (n) { var el = form.querySelector('[data-einstellung="' + n + '"][type="checkbox"]'); if (el) el.checked = an[n]; });
    var tempo = form.querySelector('[data-stufen="vorlesetempo"]');
    if (tempo) tempo.disabled = e.vorlesen !== 'an';
    var info = document.querySelector('[data-vorschau-info]');
    if (info) info.textContent = (e.vorlesen === 'an' ? 'Vorlesen an, ' + NAMEN[e.vorlesetempo] + ' (' + E.WPM[e.vorlesetempo] + ' Wörter je Minute)' : 'Vorlesen aus')
      + ' · Schrift ' + (NAMEN[e.schrift] || 'normal') + (e.sprache === 'einfach' ? ' · Einfache Sprache' : '');
  }
  var WERT = { vorlesen: ['aus', 'an'], allesvorlesen: ['aus', 'an'], sprache: ['normal', 'einfach'], kontrast: ['normal', 'hoch'], bewegung: ['voll', 'ruhig'] };

  form.addEventListener('change', function (ev) {
    var el = ev.target, n = el.getAttribute('data-einstellung');
    if (!n) return;
    var wert = el.type === 'checkbox' ? WERT[n][el.checked ? 1 : 0] : el.value;
    var ok = E.setzen(n, wert);
    setzenAusStand();
    var g = document.querySelector('[data-gespeichert] span');
    if (g) g.textContent = ok ? 'Gespeichert. Es gilt jetzt überall.' : 'Speichern geht gerade nicht. Es gilt, bis ihr die Seite schließt.';
  });
  form.addEventListener('submit', function (ev) { ev.preventDefault(); });
  setzenAusStand();

  /* Wer spielt? Wechsel Schulklasse/Familie mit derselben Logik wie die Startansicht (spielwelt/start.js, gruppeSetzen):
     Familie ohne Code, Schulklasse behält ihren Code; Teamname und Fundstücke bleiben. */
  var stand = window.klasseSachsenSpielstand;
  var hinweis = form.querySelector('[data-gruppen-code-hinweis]');
  function gruppeZeigen() {
    var g = stand && stand.gruppe();
    var art = g && g.art === 'familie' ? 'familie' : 'schulklasse';
    form.querySelectorAll('[data-gruppen-art]').forEach(function (el) { el.checked = el.value === art; });
    if (hinweis) hinweis.hidden = !(art === 'schulklasse' && !(g && g.code));
  }
  form.querySelectorAll('[data-gruppen-art]').forEach(function (el) {
    el.addEventListener('change', function () {
      if (!stand || !el.checked) return;
      var alt = stand.gruppe() || {};
      var code = el.value === 'schulklasse' && alt.art === 'schulklasse' ? alt.code : null;
      var neu = stand.gruppeSetzen(el.value, code, alt.name || null);
      gruppeZeigen();
      var g = document.querySelector('[data-gespeichert] span');
      if (g) g.textContent = (el.value === 'familie' ? 'Ihr spielt jetzt als Familie' : 'Ihr spielt jetzt als Schulklasse')
        + (neu && neu.name ? ', ' + neu.name : '') + '. Eure Fundstücke bleiben auf diesem Gerät.';
    });
  });
  if (stand) gruppeZeigen();
})();
