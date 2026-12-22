/* klasseSachsen · Spielstand der Gruppe auf diesem Gerät (ohne Konto, ohne Server im Demonstrator).
   Schlüssel localStorage „klassesachsen-spielstand“ (Fassung 3; 17.12. Albrechtsburg mit 5 Stationen, ältere Stände starten neu):
   { v: 3, eigen: true (sobald die Gruppe selbst gespielt oder ihren Code eingegeben hat, fehlt im Beispielstand), gruppe: { art: 'schulklasse'|'familie', code: 'C4X6-QSVK'|null, name: 'Die flinken Füchse' },
     zeit: { start: <ms>, minuten: 120, ablauf: 'Ausflug' },
     orte: { '<ort>': <ms> }   (Ort per Code oder QR-Code vom Schild bestätigt, gilt am selben Tag),
     stationen: { '<ort>/<station>': { gespielt: <ms> } },
     items: [ { id, name, feld, ort, station, text, bild, zeit } ] }
   Öffentlich: window.klasseSachsenSpielstand (lesen, gruppe, gruppeSetzen, itemHinzu, items, stationGespielt, gespielteStationen,
   zeitRest, beispiel). Jede Änderung meldet document das Ereignis „spielstand-geaendert“. */
(function () {
  'use strict';
  var SCHLUESSEL = 'klassesachsen-spielstand';
  var NAMEN_A = ['Die flinken', 'Die schlauen', 'Die mutigen', 'Die fröhlichen', 'Die neugierigen', 'Die wachen'];
  var NAMEN_B = ['Füchse', 'Eichhörnchen', 'Eulen', 'Biber', 'Dachse', 'Spechte'];
  var leer = function () { return { v: 3, gruppe: null, zeit: null, orte: {}, stationen: {}, items: [] }; };
  /* Beispielstand einer Schulklasse: ERZEUGT von _quelle/spielwelt/seiten.mjs aus _quelle/spielwelt/daten.mjs (BEISPIEL_GESPIELT),
     dieselbe Quelle wie die Sammlung. Ein neues Gerät beginnt mit diesem Stand (ein Spielstand für alle Ansichten). */
  var BEISPIEL = /*BEISPIEL*/{"gruppe":{"art":"schulklasse","code":"TZAC-3295"},"zeit":{"ablauf":"Ausflug","minuten":120,"vorbei":70},"gespielt":[{"ort":"stolpen","station":"burgbrunnen","zeit":"2026-10-08T10:40:00","item":{"id":"basaltsaeule","name":"Basaltsäule","feld":"Raum","text":"Der Stein vom Vulkan bildet Säulen. Die meisten haben 5 oder 6 Ecken."}},{"ort":"stolpen","station":"coselturm","zeit":"2026-10-08T11:15:00","item":{"id":"coselturm","name":"Coselturm","feld":"Macht","text":"Die Gräfin Cosel war auf dieser Burg fast 49 Jahre gefangen."}},{"ort":"stolpen","station":"bischofsburg","zeit":"2026-10-08T11:40:00","item":{"id":"bischofsburg","name":"Bischofsburg","feld":"Glaube","text":"Vor über 800 Jahren bekamen die Bischöfe von Meißen diese Burg."}},{"ort":"pillnitz","station":"wasserpalais","zeit":"2026-11-12T09:55:00","item":{"id":"geschwungenes-dach","name":"Geschwungenes Dach","feld":"Begegnung","text":"Die Dächer sind geschwungen wie in fernen Ländern."}},{"ort":"pillnitz","station":"kamelie","zeit":"2026-11-12T10:30:00","item":{"id":"kamelienhaus","name":"Fahrbares Kamelienhaus","feld":"Innovation","text":"Das Haus ist über 13 Meter hoch und wiegt 54 Tonnen. Im Mai fährt es auf Schienen weg."}},{"ort":"pillnitz","station":"spielplatz","zeit":"2026-11-12T11:05:00","item":{"id":"riesenschaukel","name":"Riesenschaukel","feld":"Kultur","text":"Es gab sogar Riesenschaukeln."}},{"ort":"albrechtsburg","station":"schlosshof","zeit":"2026-12-16T09:20:00","item":{"id":"felsen-drei-herren","name":"Felsen der drei Herren","feld":"Macht","text":"Im Mittelalter teilten sich drei Herren den Felsen und die Macht: der Markgraf, der Burggraf und der Bischof."}},{"ort":"albrechtsburg","station":"wappensaal","zeit":"2026-12-16T09:40:00","item":{"id":"geteilte-karte","name":"Die geteilte Karte","feld":"Macht","text":"Vor über 500 Jahren teilten Ernst und Albrecht ihr Land. Meißen bekam Albrecht."}},{"ort":"albrechtsburg","station":"wendelstein","zeit":"2026-12-16T09:55:00","item":{"id":"burg-oder-schloss","name":"Burg oder Schloss?","feld":"Raum","text":"Sie heißt Burg, ist aber ein Schloss."}},{"ort":"albrechtsburg","station":"porzellan","zeit":"2026-12-16T10:08:00","item":{"id":"porzellan","name":"Porzellan","feld":"Innovation","text":"In den großen Sälen machte man Porzellan."}}]}/*ENDE*/;
  function beispielStand() {
    var st = leer(), jetzt = Date.now();
    var b = BEISPIEL || {};
    if (b.gruppe) st.gruppe = { art: b.gruppe.art, code: b.gruppe.code, name: nameAusCode(b.gruppe.code) };
    if (b.zeit) st.zeit = { start: jetzt - b.zeit.vorbei * 60000, minuten: b.zeit.minuten, ablauf: b.zeit.ablauf };
    (b.gespielt || []).forEach(function (g) {
      var zeit = new Date(g.zeit).getTime() || jetzt;
      st.stationen[g.ort + '/' + g.station] = { gespielt: zeit };
      st.items.push({ id: g.item.id, name: g.item.name, feld: g.item.feld, ort: g.ort, station: g.station, text: g.item.text, bild: '', zeit: zeit });
    });
    return st;
  }
  var speicherFrei = true;

  /* Je Gruppe ein eigener Stand (Logikprüfung 22.12.2026): Spielt am selben Gerät eine andere Gruppe, liegt der Stand der vorigen samt Bild und
     Freigabe unter „klassesachsen-gruppe-<Name>“ und kommt mit ihrem Code oder Teamnamen zurück. Eine neue Gruppe beginnt wie ein neues Gerät. */
  var JE_GRUPPE = ['klassesachsen-beitrag', 'klassesachsen-beitrag-lehrkraft', 'klassesachsen-collage'], ABLAGE = 'klassesachsen-gruppe-';
  function gruppeTauschen(alt, name) {
    var da = null;
    try {
      var L = window.localStorage, weg = { stand: alt };
      da = JSON.parse(L.getItem(ABLAGE + name) || 'null');
      JE_GRUPPE.forEach(function (k) { weg[k] = L.getItem(k); L.removeItem(k); });
      L.setItem(ABLAGE + alt.gruppe.name, JSON.stringify(weg));
      if (da) JE_GRUPPE.forEach(function (k) { if (da[k]) L.setItem(k, da[k]); });
      L.removeItem(da ? ABLAGE + name : 'klassesachsen-auftrag'); /* neue Gruppe: „So geht’s“ öffnet sich wieder von selbst */
    } catch (fehler) { speicherFrei = false; }
    return da && da.stand && da.stand.v === 3 ? da.stand : beispielStand();
  }

  function lesen() {
    try {
      var roh = window.localStorage.getItem(SCHLUESSEL);
      var st = roh ? JSON.parse(roh) : null;
      if (st && st.v === 3) { st.orte = st.orte || {}; return st; }
      st = beispielStand();
      window.localStorage.setItem(SCHLUESSEL, JSON.stringify(st));
      return st;
    } catch (fehler) {
      speicherFrei = false;
      return beispielStand();
    }
  }
  function schreiben(st) {
    try { window.localStorage.setItem(SCHLUESSEL, JSON.stringify(st)); } catch (fehler) { speicherFrei = false; }
    document.dispatchEvent(new CustomEvent('spielstand-geaendert', { detail: st }));
    return st;
  }
  function zufallsName() {
    return NAMEN_A[Math.floor(Math.random() * NAMEN_A.length)] + ' ' + NAMEN_B[Math.floor(Math.random() * NAMEN_B.length)];
  }

  /* Gleicher Code, gleicher Name auf jedem Gerät: Name fest aus den Zeichen des Codes abgeleitet */
  function nameAusCode(code) {
    var h = 0;
    for (var i = 0; i < code.length; i += 1) h = (h * 31 + code.charCodeAt(i)) % 9973;
    return NAMEN_A[h % NAMEN_A.length] + ' ' + NAMEN_B[Math.floor(h / NAMEN_A.length) % NAMEN_B.length];
  }

  var api = {
    lesen: lesen,
    speicherFrei: function () { return speicherFrei; },
    gruppe: function () { return lesen().gruppe; },
    gruppeSetzen: function (art, code, name) {
      var st = lesen();
      var alt = st.gruppe || {};
      var neuerName = name || (alt.code === code && alt.name ? alt.name : (code ? nameAusCode(code) : zufallsName()));
      /* Der Name steht für die Gruppe (aus dem Code abgeleitet); der Wechsel Schulklasse/Familie in den Einstellungen behält ihn und damit den Stand */
      if (st.eigen && alt.name && alt.name !== neuerName) st = gruppeTauschen(st, neuerName);
      st.eigen = true; /* eigener Spielstand (nicht das Beispiel): die Startseite bietet „Weiterspielen“ an (finale.js) */
      st.gruppe = { art: art, code: code || null, name: neuerName };
      return schreiben(st).gruppe;
    },
    stationGespielt: function (ort, station) { return !!lesen().stationen[ort + '/' + station]; },
    gespielteStationen: function (ort) {
      var st = lesen();
      return Object.keys(st.stationen).filter(function (k) { return k.indexOf(ort + '/') === 0; }).map(function (k) { return k.split('/')[1]; });
    },
    items: function () { return lesen().items.slice(); },
    itemHinzu: function (item, herkunft) {
      var st = lesen();
      var ort = herkunft && herkunft.ort, station = herkunft && herkunft.station;
      if (ort && station) { st.stationen[ort + '/' + station] = { gespielt: Date.now() }; st.eigen = true; }
      if (item && item.id && !st.items.some(function (i) { return i.id === item.id; })) {
        st.items.push({
          id: item.id, name: item.name || item.id, feld: item.feld || '', ort: ort || item.ort || '', station: station || '',
          text: item.text || (item.saetze ? item.saetze.join(' ') : ''), bild: item.bild || '', zeit: Date.now(),
        });
      }
      return schreiben(st);
    },
    zeitStarten: function (minuten) {
      var st = lesen();
      if (!st.zeit) { st.zeit = { start: Date.now(), minuten: minuten || 120 }; schreiben(st); }
      return st.zeit;
    },
    /** Ort bestätigt: heute per Code oder QR-Code vom Schild, oder die Gruppe hat dort schon gespielt (wer am Ort gespielt hat, steht nicht
        wieder vor dem Schild) */
    ortBestaetigt: function (ort) {
      var st = lesen();
      var t = (st.orte || {})[ort];
      if (t && new Date(t).toDateString() === new Date().toDateString()) return true;
      return Object.keys(st.stationen || {}).some(function (k) { return k.indexOf(ort + '/') === 0; });
    },
    ortBestaetigen: function (ort) {
      var st = lesen();
      st.orte = st.orte || {};
      st.orte[ort] = Date.now();
      return schreiben(st);
    },
    zeitRest: function () {
      var z = lesen().zeit;
      if (!z) return null;
      return Math.max(0, Math.round(z.minuten - ((z.pause || Date.now()) - z.start) / 60000));
    },
    /* Pause im Minispiel: die Ausflugszeit steht still; beim Weiterspielen rückt der Start um die Pause vor */
    zeitPause: function (an) {
      var st = lesen();
      if (!st.zeit) return;
      if (an && !st.zeit.pause) st.zeit.pause = Date.now();
      if (!an && st.zeit.pause) { st.zeit.start += Date.now() - st.zeit.pause; delete st.zeit.pause; }
      schreiben(st);
    },
    /* Zwischenstand eines angefangenen Minispiels je '<ort>/<station>'; wert null löscht, ohne wert lesen */
    zwischen: function (schluessel, wert) {
      var st = lesen();
      st.zwischen = st.zwischen || {};
      if (wert === undefined) return st.zwischen[schluessel] || null;
      if (wert === null) delete st.zwischen[schluessel]; else st.zwischen[schluessel] = wert;
      schreiben(st);
      return wert;
    },
    /** Beispielstand für Aufnahmen und Vorführung (Adresse ?spielstand=beispiel): setzt das Gerät auf den Beispielstand zurück */
    beispiel: function () { return schreiben(beispielStand()); },
    /** Gilt noch der Beispielstand? Ja, solange die Fundstücke der Beispielklasse auf dem Gerät liegen und nicht neu begonnen wurde */
    istBeispiel: function () {
      var st = lesen(), b = (BEISPIEL && BEISPIEL.gespielt) || [];
      return !st.neu && b.length > 0 && b.every(function (g) { return !!st.stationen[g.ort + '/' + g.station]; });
    },
    /** Hat die Gruppe „Ganz neu anfangen“ gewählt? Dann zählen nur eigene Fundstücke */
    neuBegonnen: function () { return !!lesen().neu; },
    /** Ganz neu anfangen: Gruppe bleibt, Stationen, Fundstücke und Bild sind leer (Familientest 21.12.2026) */
    neuBeginnen: function () {
      var alt = lesen(), st = leer();
      st.gruppe = alt.gruppe; st.eigen = true; st.neu = true;
      if (alt.zeit) st.zeit = { start: Date.now(), minuten: alt.zeit.minuten, ablauf: alt.zeit.ablauf };
      try {
        ['klassesachsen-beitrag', 'klassesachsen-beitrag-lehrkraft', 'klassesachsen-collage'].forEach(function (k) { window.localStorage.removeItem(k); });
      } catch (fehler) { speicherFrei = false; }
      return schreiben(st);
    },
  };
  window.klasseSachsenSpielstand = api;

  /* Ortsstand der Redaktion (Teil C): „Veröffentlichen“ im Orts-Editor schreibt localStorage „klassesachsen-redaktion“
     { ort, name, satz, einfach, antwort, warum, warumEinfach, zeit, stand, orte: { <ort>: gleiche Felder } }. Name, Satz und Dauer
     gelten dann auf Karte, Burg und Station, Antwort und Begründung in Sammlung und Finale (Felder mit data-red-ort/data-red-feld).
     Läuft vor vorlesen.js, damit das Vorlesen den neuen Satz liest. */
  function redaktionAnwenden() {
    var stand = null;
    try { stand = JSON.parse(window.localStorage.getItem('klassesachsen-redaktion') || 'null'); } catch (fehler) { stand = null; /* kein Speicher oder kaputter Eintrag: Grundfassung bleibt */ }
    if (!stand) return;
    var text = function (w, max) { return typeof w === 'string' ? w.replace(/\s+/g, ' ').trim().slice(0, max) : ''; };
    var einfach = document.documentElement.getAttribute('data-einst-sprache') === 'einfach';
    /* Begründung: beide Fassungen stehen in der Seite (data-fassung), die einfache je Satz in einer Zeile */
    var begruenden = function (el, normal, leicht) {
      var n = el.querySelector('[data-fassung="normal"]'), l = el.querySelector('[data-fassung="einfach"]');
      if (!n || !l) { el.textContent = (einfach && leicht) || normal; return; }
      n.textContent = normal; l.textContent = '';
      ((leicht || normal).match(/[^.!?]+[.!?]*/g) || []).forEach(function (satz) {
        var z = document.createElement('span'); z.className = 'bb-satzzeile'; z.textContent = satz.trim();
        if (z.textContent) { l.appendChild(z); l.appendChild(document.createTextNode(' ')); }
      });
    };
    var anwenden = function (ort, r) {
      if (!r || typeof ort !== 'string' || !/^[a-z0-9-]{1,40}$/.test(ort)) return;
      var werte = {
        name: text(r.name, 60),
        satz: (einfach && text(r.einfach, 180)) || text(r.satz, 180),
        zeit: typeof r.zeit === 'number' && r.zeit >= 1 && r.zeit <= 240 ? 'etwa ' + Math.round(r.zeit) + ' Minuten' : '',
        antwort: text(r.antwort, 40), warum: text(r.warum, 180),
      };
      var felder = document.querySelectorAll('[data-red-ort="' + ort + '"]');
      for (var i = 0; i < felder.length; i++) {
        var feld = felder[i].getAttribute('data-red-feld'), wert = werte[feld];
        if (wert && feld === 'warum') begruenden(felder[i], wert, text(r.warumEinfach, 140));
        else if (wert) felder[i].textContent = wert;
      }
    };
    if (stand.orte && typeof stand.orte === 'object') Object.keys(stand.orte).forEach(function (ort) { anwenden(ort, stand.orte[ort]); });
    else anwenden(stand.ort, stand);
  }
  /* Einfache Sprache: Sätze mit data-einfach bekommen ihre kurze Fassung; der Schalter lädt die Seite neu */
  function einfachAnwenden() {
    if (document.documentElement.getAttribute('data-einst-sprache') !== 'einfach') return;
    var saetze = document.querySelectorAll('[data-einfach]');
    for (var i = 0; i < saetze.length; i++) saetze[i].textContent = saetze[i].getAttribute('data-einfach');
  }
  einfachAnwenden();
  redaktionAnwenden();
  try {
    if (new URLSearchParams(window.location.search).get('spielstand') === 'beispiel') api.beispiel();
  } catch (fehler) { speicherFrei = false; }
})();
