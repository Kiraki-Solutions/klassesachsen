/* klasseSachsen · Auftrag „So geht’s“ auf Sachsen-Karte und Albrechtsburg: ein <dialog> mit den drei Schritten der Quest.
   Öffnet beim ersten Besuch von selbst (localStorage „klassesachsen-auftrag“) und über jeden Knopf [data-auftrag-auf].
   Kommt die Gruppe gerade mit einem Fundstück zurück (?nach=, ?fund=), bleibt er zu. Escape und Klick daneben schließen ihn. */
(function () {
  'use strict';
  var SCHLUESSEL = 'klassesachsen-auftrag';
  var dialog = document.querySelector('[data-auftrag]');
  var stand = window.klasseSachsenSpielstand;
  if (!dialog || !dialog.showModal) return;
  var kasten = dialog.querySelector('[data-auftrag-beispiel]');

  /* Satz zum Beispielstand (Text: _quelle/spielwelt/seiten.mjs auftrag()): Familien lesen nichts von einer Klasse, und „Es fehlt noch …“
     steht nur da, solange das Fundstück fehlt (Logikprüfung 22.12.2026) */
  var satz = kasten && kasten.querySelector('p'), zusatz = satz && satz.lastChild, vorlage = zusatz ? zusatz.textContent : '';
  function beispielSatz() {
    var zahl = /(\d+) von (\d+)/.exec(vorlage), rest = vorlage.indexOf('Es fehlt noch');
    if (!zahl || rest < 0) return;
    var g = stand.gruppe(), familie = !!g && g.art === 'familie';
    if (stand.items().length >= Number(zahl[2])) {
      zusatz.textContent = (familie ? ' Ihr habt mit ' + zahl[1] + ' Fundstücken begonnen.' : ' Ihr habt mit einer Beispielklasse begonnen.') + ' Jetzt sind alle ' + zahl[2] + ' Fundstücke da.';
    } else zusatz.textContent = familie ? ' Ihr startet mit ' + zahl[1] + ' von ' + zahl[2] + ' Fundstücken. ' + vorlage.slice(rest) : vorlage;
  }

  function gesehen() {
    try { return !!window.localStorage.getItem(SCHLUESSEL); } catch (fehler) { return true; /* kein Speicher: nicht bei jedem Seitenwechsel stören */ }
  }
  function merken() {
    try { window.localStorage.setItem(SCHLUESSEL, '1'); } catch (fehler) { dialog.setAttribute('data-ohne-speicher', ''); }
  }
  function oeffnen() {
    if (dialog.open) return;
    if (kasten) kasten.hidden = !(stand && stand.istBeispiel());
    if (kasten && !kasten.hidden) beispielSatz();
    dialog.showModal();
    dialog.scrollTop = 0;
    var titel = document.getElementById('auftrag-titel');
    if (titel) titel.focus({ preventScroll: true });
  }
  dialog.addEventListener('close', function () {
    merken();
    document.dispatchEvent(new CustomEvent('vorlesen-stopp'));
  });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  dialog.querySelector('[data-auftrag-los]').addEventListener('click', function () { dialog.close(); });
  dialog.querySelector('[data-auftrag-neu]').addEventListener('click', function () {
    if (!stand) return;
    stand.neuBeginnen();
    merken();
    window.location.href = 'karte.html';
  });
  document.querySelectorAll('[data-auftrag-auf]').forEach(function (b) { b.addEventListener('click', oeffnen); });

  /* Gesperrter Speicher: kurzer Hinweis in jeder Ortstafel der Karte (es ist immer nur eine zu sehen) */
  if (stand && stand.lesen() && !stand.speicherFrei()) {
    document.querySelectorAll('[data-ortkarte] [data-ort-saetze]').forEach(function (s) {
      var h = document.createElement('p');
      h.className = s.className; h.setAttribute('data-ohne-speicher', '');
      h.innerHTML = '<b>Speichern geht gerade nicht.</b> Neue Fundstücke gehen verloren, wenn ihr die Seite wechselt.';
      s.parentNode.insertBefore(h, s.nextSibling);
    });
  }

  var p = new URLSearchParams(window.location.search);
  if (!gesehen() && !p.get('nach') && !p.get('fund')) oeffnen();
})();
