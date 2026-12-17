/* klasseSachsen · Einstellungen der Gruppe (A21), synchron im Kopf, damit nichts aufblitzt.
   Setzt an <html> data-einst-<name> und speichert in localStorage „klassesachsen-einstellungen“.
   Schnittstelle für alle Teile: _zwischenstand/schnittstellen.md (Teil D, Einstellungen). */
(function () {
  'use strict';
  var SCHLUESSEL = 'klassesachsen-einstellungen';
  var WERTE = {
    vorlesen: ['an', 'aus'], allesvorlesen: ['aus', 'an'], vorlesetempo: ['normal', 'langsam', 'schnell'], sprache: ['normal', 'einfach'],
    kontrast: ['normal', 'hoch'], schrift: ['normal', 'gross', 'sehr-gross'], tempo: ['normal', 'ruhig', 'flott'], bewegung: ['voll', 'ruhig'],
  };
  // Vorlesen: Wörter je Minute (SPRACHE-ZIELGRUPPE V3); Spieltempo: Faktor auf Warte- und Bewegungszeiten im Spiel
  var WPM = { langsam: 100, normal: 130, schnell: 160 };
  var TEMPO = { ruhig: 1.5, normal: 1, flott: 0.75 };

  function lesen() {
    var e = {}, roh = null;
    try { roh = JSON.parse(window.localStorage.getItem(SCHLUESSEL) || 'null'); } catch (fehler) { roh = null; }
    Object.keys(WERTE).forEach(function (k) {
      var v = roh && roh[k];
      e[k] = WERTE[k].indexOf(v) >= 0 ? v : WERTE[k][0];
    });
    return e;
  }
  function anwenden(e) {
    var h = document.documentElement;
    Object.keys(e).forEach(function (k) { h.setAttribute('data-einst-' + k, e[k]); });
    h.style.setProperty('--einst-tempo', String(TEMPO[e.tempo]));
  }
  function setzen(name, wert) {
    if (!WERTE[name] || WERTE[name].indexOf(wert) < 0) return false;
    var e = lesen(); e[name] = wert;
    var gespeichert = true;
    try { window.localStorage.setItem(SCHLUESSEL, JSON.stringify(e)); } catch (fehler) { gespeichert = false; }
    anwenden(e);
    document.dispatchEvent(new CustomEvent('einstellungen-geaendert', { detail: { name: name, wert: wert, alle: e, gespeichert: gespeichert } }));
    return gespeichert;
  }
  /** Bewegung reduziert: Schalter der Gruppe oder Einstellung des Geräts. */
  function ruhig() {
    return lesen().bewegung === 'ruhig' || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  window.klasseSachsenEinstellungen = { WERTE: WERTE, WPM: WPM, TEMPO: TEMPO, lesen: lesen, setzen: setzen, ruhig: ruhig,
    tempoFaktor: function () { return TEMPO[lesen().tempo]; }, wpm: function () { return WPM[lesen().vorlesetempo]; } };
  anwenden(lesen());

  // Schalter „Einfache Sprache“ im Kopf jeder Spielansicht: zeigt den Stand, schaltet um und lädt die Seite in der gewählten Fassung
  function schalterZeigen() {
    var an = lesen().sprache === 'einfach';
    document.querySelectorAll('[data-einfach-schalter]').forEach(function (k) { k.setAttribute('aria-pressed', an ? 'true' : 'false'); });
  }
  document.addEventListener('DOMContentLoaded', schalterZeigen);
  document.addEventListener('einstellungen-geaendert', schalterZeigen);
  document.addEventListener('click', function (e) {
    var k = e.target && e.target.closest ? e.target.closest('[data-einfach-schalter]') : null;
    if (!k) return;
    setzen('sprache', lesen().sprache === 'einfach' ? 'normal' : 'einfach');
    window.location.reload();
  });
})();
