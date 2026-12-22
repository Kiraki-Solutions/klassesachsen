/* klasseSachsen · Sperre Bildbeitrag bis zum Abschluss der finalen Quest. Finale Quest = alle Stationen der Albrechtsburg
   (spielwelt/daten.mjs FINALE_ORT).
   Läuft blockierend im Kopf jeder Seite: setzt <html data-finale="geschafft|laeuft"> vor dem ersten Zeichnen (nichts blitzt auf),
   die Stile in stil/rahmen.css blenden danach Sperre oder Bildbeitrag ein. Nach dem Laden füllt es Hinweise und Wege:
     [data-finale-rest] „noch 1: Grubenschacht“ [data-finale-zahl] „4 von 5“
     [data-finale-weg] Adresse zur ersten offenen Station [data-finale-ziel] Name dieser Station
     [data-finale-liste] Stationen mit Haken [data-finale-tor] Navigationspunkt Bildbeitrag (Schloss solange gesperrt)
     [data-finale-neben] Hauptknopf wird Nebenknopf, sobald geschafft
     [data-finale-sprung] Demo-Schublade: finale Quest abgeschlossen (nur Jury)
   Abgeben lässt sich das Bild erst mit 6 vollen Feldern, die Albrechtsburg allein füllt nur 3. wege() nennt die Orte, die dafür noch
   Fundstücke bringen; solange einer fehlt, zeigen Knöpfe und Sätze den Stand „fehlt“ und führen dorthin statt zu „Bild bauen“ (22.12.2026).
   Spielstand: localStorage „klassesachsen-spielstand“ (spielwelt/spielstand.js, Fassung 3); ohne Eintrag gilt der Beispielstand.
   Die Daten zwischen den Marken trägt _quelle/spielwelt/seiten.mjs ein, nicht von Hand ändern. */
(function () {
  'use strict';
  var F = /*FINALE*/{"ort":"albrechtsburg","name":"Albrechtsburg","ebene":"albrechtsburg.html","stationen":[{"id":"schlosshof","name":"Schlosshof","item":{"id":"felsen-drei-herren","name":"Felsen der drei Herren","feld":"Macht","text":"Im Mittelalter teilten sich drei Herren den Felsen und die Macht: der Markgraf, der Burggraf und der Bischof."}},{"id":"grubenschacht","name":"Grubenschacht","item":{"id":"eimer","name":"Eimer","feld":"Innovation","text":"Mit dem Eimer habt ihr geschätzt, wie tief der Schacht ist. Von jedem Sitz fiel alles bis ganz nach unten. So baute man vor über 500 Jahren."}},{"id":"wappensaal","name":"Wappensaal","item":{"id":"geteilte-karte","name":"Die geteilte Karte","feld":"Macht","text":"Vor über 500 Jahren teilten Ernst und Albrecht ihr Land. Meißen bekam Albrecht."}},{"id":"wendelstein","name":"Großer Wendelstein","item":{"id":"burg-oder-schloss","name":"Burg oder Schloss?","feld":"Raum","text":"Sie heißt Burg, ist aber ein Schloss."}},{"id":"porzellan","name":"Porzellan","item":{"id":"porzellan","name":"Porzellan","feld":"Innovation","text":"In den großen Sälen machte man Porzellan."}}],"beispiel":["stolpen/burgbrunnen","stolpen/coselturm","stolpen/bischofsburg","pillnitz/wasserpalais","pillnitz/kamelie","pillnitz/spielplatz","albrechtsburg/schlosshof","albrechtsburg/wappensaal","albrechtsburg/wendelstein","albrechtsburg/porzellan"],"orte":[{"id":"stolpen","name":"Stolpen","stationen":[{"id":"burgbrunnen","feld":"Raum"},{"id":"coselturm","feld":"Macht"},{"id":"bischofsburg","feld":"Glaube"}]},{"id":"pillnitz","name":"Pillnitz","stationen":[{"id":"kamelie","feld":"Innovation"},{"id":"wasserpalais","feld":"Begegnung"},{"id":"spielplatz","feld":"Kultur"}]},{"id":"albrechtsburg","name":"Albrechtsburg","stationen":[{"id":"schlosshof","feld":"Macht"},{"id":"grubenschacht","feld":"Innovation"},{"id":"wappensaal","feld":"Macht"},{"id":"wendelstein","feld":"Raum"},{"id":"porzellan","feld":"Innovation"}]}]}/*ENDE*/;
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
  /** Orte, die bis zum Bild noch nötig sind, in der Reihenfolge des Wegs: zuerst jeder Ort mit einem Fundstück für ein leeres Bildfeld, zuletzt
      die Albrechtsburg, solange dort eine Station offen ist. dazu = '<ort>/<station>', die gerade gespielt wird. Leer: „Bild bauen“ ist dran */
  function wege(dazu) {
    var da = gespielt().concat(dazu || []), felder = {};
    var offen = function (o, s) { return da.indexOf(o.id + '/' + s.id) < 0; };
    F.orte.forEach(function (o) { o.stationen.forEach(function (s) { if (!offen(o, s)) felder[s.feld] = true; }); });
    return F.orte.filter(function (o) { return o.stationen.some(function (s) { return offen(o, s) && (o.id === F.ort || !felder[s.feld]); }); });
  }
  /** Wo die Gruppe steht: neu, unterwegs, geschafft (kommt gerade von einem fertigen Ort, karte-auswahl.js), fehlt, bauen oder der Stand ihres Bildbeitrags (bildbeitrag/collage.js, freigabe.js) */
  function blasenStand(s) {
    if (!s.geschafft) return wurzel.hasAttribute('data-ort-geschafft') ? 'geschafft' : gespielt().length ? 'unterwegs' : 'neu';
    return beitragStand();
  }
  function beitragStand() {
    var b = null;
    try { b = JSON.parse(window.localStorage.getItem('klassesachsen-beitrag') || 'null'); } catch (fehler) { b = null; /* kein Speicher: noch kein Bild */ }
    if (b && ['wartet', 'zurueck', 'freigegeben'].indexOf(b.zustand) >= 0) return b.zustand;
    return stand().geschafft && wege().length ? 'fehlt' : 'bauen';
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
    var weg = wege(), mitZiel = function (t) { return t.replace('{ziel}', weg.length ? weg[0].name : F.name); };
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
    /* Hasel auf der Sachsen-Karte: ein Satz je Spielstand (Sätze: _quelle/spielwelt/seiten.mjs BLASE_KARTE) */
    alle('[data-blase-saetze]', function (e) {
      /* gerade mit einem Fundstück zurück (karte-auswahl.js): der Satz dazu geht vor */
      var fund = wurzel.getAttribute('data-fundsatz');
      if (fund) { e.textContent = fund; return; }
      var satz = JSON.parse(e.getAttribute('data-blase-saetze'))[blasenStand(s)];
      e.textContent = mitZiel(satz[wurzel.getAttribute('data-einst-sprache') === 'einfach' ? 1 : 0]);
    });
    if (weg.some(function (o) { return o.id !== F.ort; })) alle('[data-ziel-mehr]', function (e) { e.textContent = e.getAttribute('data-ziel-mehr'); });
    /* Knöpfe und Sätze zum Bildbeitrag je Stand: nach Abgabe oder Freigabe nie mehr „Jetzt baut ihr euer Bild“ */
    var b = beitragStand();
    alle('[data-je-beitrag]', function (e) {
      var w = JSON.parse(e.getAttribute('data-je-beitrag'))[b]; /* Text oder [Standard, einfache Sprache] */
      e.textContent = mitZiel(Array.isArray(w) ? w[wurzel.getAttribute('data-einst-sprache') === 'einfach' ? 1 : 0] : w);
    });
    /* ?nach=: die Karte wählt den nächsten Ort aus (karte-auswahl.js naechsterOrt) */
    var zurKarte = 'karte.html?nach=' + F.ort;
    alle('[data-bauen-ziel]', function (a) {
      a.setAttribute('href', b === 'fehlt' ? zurKarte : b === 'wartet' || b === 'freigegeben' ? 'freigabe.html' : 'collage.html');
      var symbol = a.querySelector('use');
      if (symbol) symbol.setAttribute('href', b === 'fehlt' ? '#i-karte' : '#i-bild');
    });
    /* Sammlung: ihr Hauptknopf „Bild bauen“ führt ebenso erst zum fehlenden Ort */
    if (b === 'fehlt') alle('[data-album-weg]', function (a) {
      a.setAttribute('href', zurKarte);
      a.querySelector('use').setAttribute('href', '#i-karte');
      a.querySelector('[data-album-weg-text]').textContent = 'Weiter nach ' + weg[0].name;
    });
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
  window.klasseSachsenFinale = { stand: stand, wege: wege, sprung: sprung, daten: F };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', anwenden); else anwenden();
  document.addEventListener('spielstand-geaendert', anwenden);
})();
