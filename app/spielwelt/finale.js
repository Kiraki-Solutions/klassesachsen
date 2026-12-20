/* klasseSachsen · Sperre Bildbeitrag bis zum Abschluss der finalen Quest. Finale Quest = alle Stationen der Albrechtsburg
   (spielwelt/daten.mjs FINALE_ORT).
   Läuft blockierend im Kopf jeder Seite: setzt <html data-finale="geschafft|laeuft"> vor dem ersten Zeichnen (nichts blitzt auf),
   die Stile in stil/rahmen.css blenden danach Sperre oder Bildbeitrag ein. Nach dem Laden füllt es Hinweise und Wege:
     [data-finale-rest] „noch 1: Grubenschacht“ [data-finale-zahl] „4 von 5“
     [data-finale-weg] Adresse zur ersten offenen Station [data-finale-ziel] Name dieser Station
     [data-finale-liste] Stationen mit Haken [data-finale-tor] Navigationspunkt Bildbeitrag (Schloss solange gesperrt)
     [data-finale-neben] Hauptknopf wird Nebenknopf, sobald geschafft
     [data-finale-sprung] Demo-Schublade: finale Quest abgeschlossen (nur Jury)
   Spielstand: localStorage „klassesachsen-spielstand“ (spielwelt/spielstand.js, Fassung 3); ohne Eintrag gilt der Beispielstand.
   Die Daten zwischen den Marken trägt _quelle/spielwelt/seiten.mjs ein, nicht von Hand ändern. */
(function () {
  'use strict';
  var F = /*FINALE*/{"ort":"albrechtsburg","name":"Albrechtsburg","ebene":"albrechtsburg.html","stationen":[{"id":"schlosshof","name":"Schlosshof","item":{"id":"felsen-drei-herren","name":"Felsen der drei Herren","feld":"Macht","text":"Im Mittelalter teilten sich drei Herren den Felsen und die Macht: der Markgraf, der Burggraf und der Bischof."}},{"id":"grubenschacht","name":"Grubenschacht","item":{"id":"eimer","name":"Eimer","feld":"Innovation","text":"Von jedem Sitz fiel alles bis ganz nach unten. So baute man vor über 500 Jahren."}},{"id":"wappensaal","name":"Wappensaal","item":{"id":"geteilte-karte","name":"Die geteilte Karte","feld":"Macht","text":"Vor über 500 Jahren teilten Ernst und Albrecht ihr Land. Meißen bekam Albrecht."}},{"id":"wendelstein","name":"Großer Wendelstein","item":{"id":"burg-oder-schloss","name":"Burg oder Schloss?","feld":"Raum","text":"Sie heißt Burg, ist aber ein Schloss."}},{"id":"porzellan","name":"Porzellan","item":{"id":"porzellan","name":"Porzellan","feld":"Innovation","text":"In den großen Sälen machte man Porzellan."}}],"beispiel":["stolpen/burgbrunnen","stolpen/coselturm","stolpen/bischofsburg","pillnitz/wasserpalais","pillnitz/kamelie","pillnitz/spielplatz","albrechtsburg/schlosshof","albrechtsburg/wappensaal","albrechtsburg/wendelstein","albrechtsburg/porzellan"]}/*ENDE*/;
  var wurzel = document.documentElement;

  function gespielt() {
    try {
      var st = JSON.parse(window.localStorage.getItem('klassesachsen-spielstand') || 'null');
      /* Startseite: „Weiterspielen“ statt „Losspielen“, wenn auf diesem Gerät schon eine Gruppe spielt (nicht beim Beispielstand) */
      wurzel.toggleAttribute('data-weiterspielen', !!(st && st.v === 3 && st.eigen && st.gruppe));
      if (st && st.v === 3 && st.stationen) return Object.keys(st.stationen);
    } catch (fehler) { wurzel.setAttribute('data-finale-speicher', 'aus'); /* kein Speicher: Beispielstand gilt */ }
    return F.beispiel.slice();
  }
  function stand() {
    var da = gespielt();
    var offen = F.stationen.filter(function (s) { return da.indexOf(F.ort + '/' + s.id) < 0; });
    return { geschafft: offen.length === 0, offen: offen, gespielt: F.stationen.length - offen.length, gesamt: F.stationen.length };
  }
  function liste(namen) { return namen.length > 1 ? namen.slice(0, -1).join(', ') + ' und ' + namen[namen.length - 1] : namen.join(''); }
  function setzen() {
    var s = stand();
    wurzel.setAttribute('data-finale', s.geschafft ? 'geschafft' : 'laeuft');
    return s;
  }

  function anwenden() {
    var s = setzen();
    var rest = s.offen.length + ': ' + liste(s.offen.map(function (x) { return x.name; }));
    var erste = s.offen[0];
    var alle = function (q, f) { [].forEach.call(document.querySelectorAll(q), f); };
    alle('[data-finale-rest]', function (e) { e.textContent = s.geschafft ? 'alle geschafft' : 'noch ' + rest; });
    alle('[data-finale-zahl]', function (e) { e.textContent = s.gespielt + ' von ' + s.gesamt; });
    alle('[data-finale-ziel]', function (e) { if (erste) e.textContent = erste.name; });
    alle('[data-finale-weg]', function (e) { if (erste) e.setAttribute('href', F.ebene + '?station=' + erste.id); });
    alle('[data-finale-liste]', function (ul) {
      ul.innerHTML = F.stationen.map(function (x) {
        var fertig = s.offen.indexOf(x) < 0;
        return '<li data-gespielt="' + (fertig ? 'ja' : 'nein') + '"><span class="finale-punkt" aria-hidden="true"></span><span>' + x.name
          + '</span><span class="sr">' + (fertig ? ': gespielt' : ': noch offen') + '</span></li>';
      }).join('');
    });
    /* Ruprecht auf der Sachsen-Karte: nach der letzten Station der Albrechtsburg weist er zum Bildbeitrag */
    alle('[data-finale-blase]', function (e) { if (s.geschafft) e.textContent = e.getAttribute('data-finale-blase'); });
    alle('[data-finale-tor]', function (a) {
      a.toggleAttribute('data-gesperrt', !s.geschafft);
      var sr = a.querySelector('[data-finale-sr]');
      if (sr) sr.textContent = s.geschafft ? '' : ', erst nach der ' + F.name;
    });
    alle('[data-finale-neben]', function (a) { a.classList.toggle('haupt', !s.geschafft); a.classList.toggle('neben', s.geschafft); });
    var api = window.klasseSachsenSpielstand;
    alle('[data-finale-sprung]', function (b) {
      b.hidden = s.geschafft || !api;
      if (b.hasAttribute('data-finale-sprung-an')) return;
      b.setAttribute('data-finale-sprung-an', '');
      b.addEventListener('click', sprung);
    });
  }

  /* Demo-Schublade: alle offenen Stationen der Albrechtsburg als gespielt eintragen (mit ihren Fundstücken), dann neu laden */
  function sprung() {
    var api = window.klasseSachsenSpielstand;
    if (!api) return;
    stand().offen.forEach(function (x) { api.itemHinzu(x.item, { ort: F.ort, station: x.id }); });
    window.location.reload();
  }

  setzen();
  window.klasseSachsenFinale = { stand: stand, sprung: sprung, daten: F };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', anwenden); else anwenden();
  document.addEventListener('spielstand-geaendert', anwenden);
})();
