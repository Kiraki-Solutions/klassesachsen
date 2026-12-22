/* klasseSachsen · Darstellung der Lese-Ampel (Pflegebereich). Misst mit klasseSachsenLesbarkeit (lesbarkeit.js) und liefert
   das Markup unter einem Textfeld: eine Zeile mit Stufe und Ursache, aufgeklappt fünf Messwerte mit eigener Farbe, Text mit
   markierten langen Sätzen, lange Wörter. Wird im Browser beim Tippen und beim Erzeugen der Seiten (Node, gleiche Datei) benutzt. */
(function (wurzel) {
  'use strict';
  var STUFE = { gruen: 'Leicht lesbar', gelb: 'Prüfen', rot: 'Zu schwer', leer: 'Noch kein Text' };
  var ZIEL = { spiel: 'Zielwert Spiel, Klassen 4 bis 8', einfach: 'Zielwert einfache Sprache' };
  var WERTE = [
    ['woerter_je_satz', 'Wörter je Satz', function (z) { return 'Ziel höchstens ' + komma(z[0]); }],
    ['laengster_satz', 'Längster Satz', function (z) { return 'Ziel höchstens ' + z[0] + ' Wörter'; }],
    ['lix', 'LIX', function (z) { return 'Ziel höchstens ' + komma(z[0]); }],
    ['wstf1', 'Wiener Sachtextformel', function (z) { return 'Ziel höchstens Stufe ' + komma(z[0]); }],
    ['amstad', 'Flesch-Amstad', function (z) { return 'Ziel mindestens ' + komma(z[0]); }],
  ];
  // Je Stufe Wort und eigene Form, nie nur Farbe (WCAG 1.4.1): Haken, Ausrufezeichen, Kreuz, i
  var WORT = { gruen: 'im Ziel', gelb: 'prüfen', rot: 'zu schwer', hinweis: 'nur Hinweis' };
  var FORM = { gruen: 'M6 12.5l4 4L18 8', gelb: 'M12 6.5v7M12 17v.5', rot: 'M7.5 7.5l9 9M16.5 7.5l-9 9', hinweis: 'M12 11v6M12 7v.5', leer: 'M7 12h10' };
  function zeichen(st) {
    return '<span class="vw-stufe-zeichen" data-stufe="' + st + '" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="' + (FORM[st] || FORM.leer) + '"/></svg></span>';
  }
  function komma(x) { return String(x).replace('.', ','); }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function html(text, ziel) {
    var L = wurzel.klasseSachsenLesbarkeit, m = L.messen(text || ''), u = L.urteil(m, ziel), z = L.ZIELE[ziel];
    if (m.fehler) return '<p class="vw-ampel-kopf">' + zeichen(u.stufe) + '<b>' + STUFE[u.stufe] + '</b></p>';
    var werte = WERTE.map(function (w) {
      var stufe = u.kurz && w[0] !== 'laengster_satz' ? 'hinweis' : u.ampel[w[0]];
      var wert = w[0] === 'laengster_satz' ? m[w[0]] + ' Wörter' : komma(m[w[0]]);
      return '<li data-stufe="' + stufe + '">' + zeichen(stufe) + '<span>' + w[1] + '</span><b>' + wert +
        '</b><span class="vw-stufe-wort">' + WORT[stufe] + '</span><span class="vw-leise">' + w[2](z[w[0]]) + '</span></li>';
    }).join('');
    var grenze = z.laengster_satz[0], lang = 0;
    var markiert = m.satz_liste.map(function (s) {
      if (s.woerter > grenze) { lang++; return '<mark>' + esc(s.text) + '</mark> <span class="vw-satz-zahl">(' + s.woerter + ' Wörter)</span>'; }
      return esc(s.text);
    }).join(' ');
    var woerter = m.lange_woerter.length ? '<p class="vw-ampel-woerter"><span class="vw-leise">Lange Wörter:</span> ' +
      m.lange_woerter.slice(0, 8).map(function (w) { return '<span class="vw-wort">' + esc(w) + '</span>'; }).join(' ') + '</p>' : '';
    var saetze = lang ? '<p class="vw-ampel-text"><span class="vw-leise">' + lang + (lang === 1 ? ' Satz' : ' Sätze') + ' über ' + grenze +
      ' Wörtern markiert:</span> ' + markiert + '</p>' : '';
    // Immer eine Zeile: Stufe und der Messwert, der sie auslöst (sonst der längste Satz); alles Weitere unter „Einzelheiten“
    var ursache = WERTE.filter(function (w) { return w[0] === 'laengster_satz' ? true : !u.kurz; }).sort(function (a, b) { return (b[0] === 'laengster_satz') - (a[0] === 'laengster_satz'); })
      .filter(function (w) { return u.ampel[w[0]] === u.stufe; })[0] || WERTE[1];
    var grund = ursache[0] === 'laengster_satz' ? 'längster Satz ' + m.laengster_satz + ' Wörter' : ursache[1] + ' ' + komma(m[ursache[0]]);
    return '<details class="vw-ampel-mehr"><summary class="vw-ampel-kopf">' + zeichen(u.stufe) + '<span><b>' + STUFE[u.stufe] + '</b><span class="vw-ampel-grund"> · ' + grund +
      (u.stufe === 'gruen' ? '' : ', ' + ursache[2](z[ursache[0]]).replace(/ höchstens| Wörter/g, '')) + '</span></span> <span class="vw-ampel-auf"><span>Einzelheiten</span></span></summary>' + saetze + '<p class="vw-leise">' + ZIEL[ziel] +
      (u.kurz ? ' · unter drei Sätzen zählt nur der längste Satz' : '') + '</p><ul class="vw-ampel-werte">' + werte + '</ul>' + woerter + '</details>';
  }

  function stufe(text, ziel) {
    var L = wurzel.klasseSachsenLesbarkeit, m = L.messen(text || '');
    return L.urteil(m, ziel).stufe;
  }

  wurzel.klasseSachsenAmpel = { html: html, stufe: stufe, STUFE: STUFE };
})(typeof window !== 'undefined' ? window : globalThis);
