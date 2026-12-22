// klasseSachsen · Inhalte der drei Minispiele, in zwei Fassungen: Standard (Lese-Ampel „spiel“) und einfache Sprache („einfach“).
// Fakten nur aus einer Faktensammlung mit Quellen (nicht im Repo): Schätzfrage K2 (A43, A44, A08), Stolpen S04, S07, S10–S12;
// Puzzle N1 (A02–A06); Gemeinsam entscheiden I2 „Teilung 1485“ (A07, A09–A14, SäBi). Schreibregeln (ihr, ein Gedanke
// je Satz, höchstens etwa 40 Wörter je Bildschirm, keine Jahreszahl im Fließtext, Witz nur aus echten Fakten).
// Eine Station übergibt eigene Inhalte als zweites Argument von start(el, daten); fehlende Felder kommen von hier.
// Feld `einfach` überschreibt die Texte, wenn einfache Sprache eingeschaltet ist (gemeinsam.js: inhalt()).

// Gemaltes Fundstück je Kennung (bildbeitrag/items/<name>.webp) für die Belohnung, dasselbe Bild wie in der Sammlung (20.12.2026, Spielvergleich:
// an fünf Stationen stand dort noch ein Strichzeichen). Über die Kennung, nicht im Fundstück selbst: die Kamelie bringt ihr Fundstück aus der
// Station mit (_quelle/spielwelt/daten.mjs) und mischt es über das vom Grubenschacht.
export const FUNDSTUECK_BILD = {
  'felsen-drei-herren': 'felsen-drei-herren', eimer: 'eimer', basaltsaeule: 'basaltsaeule', kamelienhaus: 'kamelienhaus', 'geteilte-karte': 'geteilte-karte',
};

const SCHAETZ_RUECK = {
  genau: 'Genau richtig!', ganzKnapp: 'Ganz knapp!', nah: 'Nah dran!', richtung: 'Gute Richtung!',
  weitTiefer: 'Ganz schön tief, oder?', weitFlacher: 'Gar nicht so tief, oder?',
  tiefer: 'Es geht noch {abstand} tiefer.', flacher: 'Ihr wart {abstand} zu tief.',
  einigFrage: 'Seid ihr euch einig?', einigSatz: 'Eure Schätzung: {wert} Meter.',
  faellt: 'Der Eimer fällt …', steigt: 'Die Blüte steigt …',
};
// Zahlen der Gruppe merken (20.12.2026): höchstens fünf, ohne Namen, nichts wird gespeichert; wer den Knopf nicht drückt, spielt ohne
const SCHAETZ_MERKEN = {
  eine: '1 Zahl gemerkt', mehrere: '{zahl} Zahlen gemerkt',
  weiter: ['Stellt die nächste Zahl ein.', 'Oder setzt eure gemeinsame Schätzung.'],
  voll: ['Das sind genug Zahlen.', 'Setzt jetzt eure gemeinsame Schätzung.'],
};
const SCHAETZ_MERKEN_EINFACH = { weiter: ['Stellt die nächste Zahl ein.', 'Oder wählt zusammen eine Zahl.'], voll: ['Das sind genug Zahlen.', 'Wählt jetzt zusammen eine Zahl.'] };
const SCHAETZ_RUECK_EINFACH = { einigSatz: 'Ihr schätzt {wert} Meter.', richtung: 'Gut geschätzt!', genau: 'Genau richtig!' };
// Erst schätzen alle gleichzeitig, dann setzt die Gruppe
const SCHAETZ_GLEICH = {
  kicker: 'Alle schätzen', setzen: 'Jetzt setzt ihr', knopf: 'Alle haben eine Zahl im Kopf',
  saetze: ['Jeder denkt sich still eine Zahl in Metern.'], // erstes Bild höchstens zwei kurze Sätze; „Auf 3 …“ steht im nächsten Schritt (auftrag)
};
const SCHAETZ_GLEICH_EINFACH = { saetze: ['Jeder denkt sich eine Zahl in Metern.'] };
// Klasse 4–6: Vergleichshilfe im Bild, ein Maß neben dem Schacht. Einziges belegtes Baumaß, das keine Lösung verrät: Kamelienhaus 13,20 m (P16)
const SCHAETZ_VERGLEICH = { wert: 13.2, name: 'Kamelienhaus', text: '13,2 m hoch', bild: 'kamelienhaus' };
// Klasse 7–8: keine Hilfe im Bild, dafür begründet die Gruppe ihre Zahl in einem Satz, bevor sich etwas auflöst (gesprochen, nichts wird gespeichert)
const SCHAETZ_WARUM = { frage: 'Wie kommt ihr auf {wert} Meter?', satz: 'Einer sagt den ganzen Satz: „Wir schätzen {wert} Meter, weil\u00a0…“', wir: 'Wir haben',
  wege: ['verglichen', 'gerechnet', 'geraten'], danach: 'Ihr habt {weg}', knopf: 'Jetzt auflösen' };
// Zweite Frage am selben Bauwerk („Noch mal spielen“), nur mit Beleg: Burgbrunnen und Kamelie. Der Grubenschacht hat keine.
const SCHAETZ_ZWEITE = { kicker: 'Zweite Frage', knopf: 'Zweite Frage' };

// `stufen` (20.12.2026): Vergleich in der Auflösung je Klassenstufe, nur aus den Fakten nachgerechnet. Grubenschacht 7–8: freier Fall
// (A44) über 32 m = 2,55 s. Burgbrunnen: 84 m in 22 bis 24 Jahren (Stadt Stolpen
// nennt beides) = 3 bis 4 m im Jahr, rund 30 cm im Monat. Kamelie: 8,94 m hoch,
// Krone 11,90 m breit (P15), Kamelienhaus 13,20 m (P16) = 1,48-mal so hoch. Vergleiche mit Stockwerken haben keinen Beleg.
// `zweite`: ersetzt für die zweite Frage die genannten Felder; die erste Auflösung verrät ihre Lösung nicht (Meter im Jahr, Breite).
export const SCHAETZFRAGE = {
  grubenschacht: {
    ort: 'Albrechtsburg Meißen',
    name: 'Schätzfrage im Grubenschacht', // ein Name je Spiel überall
    titel: 'Grubenschacht',
    kicker: 'Schätzfrage',
    frage: 'Wie tief ist der Schacht?',
    vorab: ['Ein Schacht ist ein tiefes Loch.'], // steht schon auf dem ersten Bild, vor dem stillen Schätzen
    anleitung: ['Ein Schacht ist ein tiefes Loch, das gerade nach unten geht.', 'Zieht den Eimer so weit nach unten, wie ihr schätzt.',
      'Oder drückt Plus und Minus.'],
    auftrag: ['Sagt auf 3 alle eure Zahl.', 'Zieht dann zusammen den Eimer nach unten.'],
    tipp: ['Der Schacht ist der höchste Raum der Burg.', 'Und zugleich ihr tiefster.'],
    min: 0, max: 50, start: 0, loesung: 32, einheit: 'Meter', gleichzeitig: SCHAETZ_GLEICH,
    szene: 'schacht',
    rueck: SCHAETZ_RUECK,
    aufloesung: ['Der Schacht ist 32 Meter tief.', 'Er war die gemeinsame Grube für 8 Toiletten.', 'Gut, dass bei euch nur ein Eimer fällt.'],
    merken: SCHAETZ_MERKEN,
    stufen: {
      '4-6': { vergleich: SCHAETZ_VERGLEICH },
      '7-8': { warum: SCHAETZ_WARUM, aufloesung: ['Der Schacht ist 32 Meter tief.', 'Er war die gemeinsame Grube für 8 Toiletten.', 'In echt fiele euer Eimer gut 2,5 Sekunden lang.'] },
    },
    item: {
      id: 'eimer', name: 'Eimer', feld: 'Innovation', bild: 'eimer', ort: 'Albrechtsburg Meißen',
      // Bewerter 3 Nr. 14: der Eimer war euer Messwerkzeug; Satz wie in der Sammlung (bildbeitrag/items.js, A43, A44), beide Sätze mit Aufnahme
      saetze: ['Mit dem Eimer habt ihr geschätzt, wie tief der Schacht ist. Er ist 32 Meter tief und war die Grube für acht Toiletten.', 'Von jedem Sitz fiel alles frei bis ganz nach unten.'],
    },
    quelle: 'Quellen: Wissensportal Schlösserland, SIB Sachsen · Schnitt vereinfacht',
    einfach: {
      anleitung: ['Ein Schacht ist ein tiefes Loch.', 'Es geht gerade nach unten.', 'Zieht den Eimer nach unten.', 'Oder drückt Plus und Minus.'],
      tipp: ['Der Schacht ist der höchste Raum der Burg.', 'Er ist auch der tiefste.'],
      rueck: SCHAETZ_RUECK_EINFACH, gleichzeitig: { ...SCHAETZ_GLEICH, ...SCHAETZ_GLEICH_EINFACH },
      aufloesung: ['Der Schacht ist 32 Meter tief.', 'Er war eine Grube für 8 Toiletten.', 'Zum Glück fällt bei euch nur ein Eimer.'],
      merken: SCHAETZ_MERKEN_EINFACH,
      stufen: { '7-8': { aufloesung: ['Der Schacht ist 32 Meter tief.', 'Er war eine Grube für 8 Toiletten.', 'In echt fällt der Eimer über 2 Sekunden lang.'] } },
      item: { saetze: ['Mit dem Eimer habt ihr die Tiefe geschätzt. Der Schacht ist 32 Meter tief. Unten war die Grube für 8 Toiletten.', 'Von jedem Sitz fiel alles nach unten.'] },
    },
  },
  burgbrunnen: {
    ort: 'Burg Stolpen',
    titel: 'Burgbrunnen',
    kicker: 'Schätzfrage',
    frage: 'Wie tief ist der Burgbrunnen?',
    anleitung: ['Ganz unten im Brunnen ist Wasser.', 'Zieht den Eimer so weit nach unten, wie ihr schätzt.', 'Oder drückt Plus und Minus.'],
    auftrag: ['Sagt auf 3 alle eure Zahl.', 'Zieht dann zusammen den Eimer nach unten.'],
    tipp: ['Das Wasser liegt tiefer als die Mitte des Bildes.'],
    min: 0, max: 120, start: 0, loesung: 84, ungefaehr: true, einheit: 'Meter', gleichzeitig: SCHAETZ_GLEICH,
    szene: 'brunnen',
    rueck: SCHAETZ_RUECK,
    aufloesung: ['Der Brunnen ist rund 84 Meter tief.', 'Er ist der tiefste Basalt-Brunnen ohne Mauern auf der Welt.',
      'Bergleute gruben über 20 Jahre lang daran.'],
    merken: SCHAETZ_MERKEN,
    stufen: {
      '4-6': { vergleich: SCHAETZ_VERGLEICH },
      '7-8': { warum: SCHAETZ_WARUM },
    },
    // S11, S12 und die Geologie-Seite der Stadt Stolpen („3 bis 4 Metern pro Jahr“): Lösung ist die Spanne.
    // Gleicher Schacht, Skala nur bis 20 m; Wasser und Schachtende bleiben verdeckt, denn sie lägen auf dieser Skala falsch.
    zweite: {
      ...SCHAETZ_ZWEITE, frage: 'Wie tief gruben Bergleute in einem Jahr?', vorab: ['Am ganzen Brunnen gruben sie über 20 Jahre.'],
      tipp: ['Der Brunnen ist rund 84 Meter tief.', 'Bergleute gruben über 20 Jahre lang daran.'],
      min: 0, max: 20, bildMax: 120, verdeckt: true, loesung: 3.5, spanne: [3, 4], ungefaehr: false, loesungSchild: '3 bis 4 m',
      rueck: { weitTiefer: 'Mehr als gedacht, oder?', weitFlacher: 'Gar nicht so viel, oder?', tiefer: 'Sie schafften {abstand} mehr.', flacher: 'Sie schafften {abstand} weniger.' },
      aufloesung: ['In einem Jahr kamen sie 3 bis 4 Meter tiefer.', 'Sie arbeiteten mit Hammer, Meißel und Feuer.'],
      stufen: { '4-6': { aufloesung: ['In einem Jahr kamen sie 3 bis 4 Meter tiefer.', 'Das sind etwa 30 Zentimeter im Monat.', 'Sie arbeiteten mit Hammer, Meißel und Feuer.'] } },
    },
    item: {
      id: 'basaltsaeule', name: 'Basaltsäule', feld: 'Raum', bild: 'basalt', ort: 'Burg Stolpen',
      saetze: ['Der Basalt bildet hier Säulen mit meist 5 oder 6 Ecken.', 'Vor vielen Millionen Jahren brach hier ein Vulkan aus.'],
    },
    quelle: 'Quellen: Schlösserland Sachsen, Stadt Stolpen · Schnitt vereinfacht',
    einfach: {
      frage: 'Wie tief ist der Brunnen?',
      anleitung: ['Ganz unten ist Wasser.', 'Zieht den Eimer nach unten.', 'Oder drückt Plus und Minus.'],
      tipp: ['Das Wasser ist unter der Mitte.'],
      rueck: SCHAETZ_RUECK_EINFACH, gleichzeitig: { ...SCHAETZ_GLEICH, ...SCHAETZ_GLEICH_EINFACH },
      aufloesung: ['Der Brunnen ist rund 84 Meter tief.', 'Kein Brunnen im Basalt ist so tief.', 'Bergleute gruben über 20 Jahre lang.'],
      merken: SCHAETZ_MERKEN_EINFACH,
      zweite: {
        vorab: ['Für den ganzen Brunnen brauchten sie über 20 Jahre.'],
        tipp: ['Der Brunnen ist rund 84 Meter tief.', 'Bergleute gruben über 20 Jahre lang.'],
        aufloesung: ['In einem Jahr gruben sie 3 bis 4 Meter.', 'Sie hatten Hammer, Meißel und Feuer.'],
        stufen: { '4-6': { aufloesung: ['In einem Jahr gruben sie 3 bis 4 Meter.', 'Das sind etwa 30 Zentimeter im Monat.', 'Sie hatten Hammer, Meißel und Feuer.'] } },
      },
      item: { saetze: ['Die Säulen haben meist 5 oder 6 Ecken.', 'Hier war vor langer Zeit ein Vulkan.'] },
    },
  },
  // Kamelie: alle übrigen Texte stehen in der Station (station-kamelie.html)
  kamelie: {
    kicker: 'Schätzfrage', szene: 'kamelie', gleichzeitig: SCHAETZ_GLEICH, rueck: SCHAETZ_RUECK, merken: SCHAETZ_MERKEN,
    // Rote Blüten: de.wikipedia.org/wiki/Pillnitzer_Kamelie („von karminroter Farbe“), Strauch: ebd. /wiki/Kamelie; Haus im Winter über ihr: P16
    vorab: ['Die Kamelie ist der Strauch in diesem Haus.'],
    auftrag: ['Sagt auf 3 alle eure Zahl.', 'Zieht dann zusammen die Blüte nach oben.'],
    stufen: {
      // das Haus über der Kamelie ist selbst der Vergleich: 4–6 sieht sein Maß schon beim Schätzen, 7–8 erst in der Auflösung
      '4-6': { vergleich: { wert: 13.2, marke: 'Kamelienhaus', text: 'Haus 13,2 m' }, aufloesung: ['Die Kamelie ist fast 9 Meter hoch.', 'Im Winter steht dieses Haus über ihr.', 'Sie blüht von Mitte Februar bis Mitte April.'] },
      '7-8': { warum: SCHAETZ_WARUM, aufloesung: ['Die Kamelie ist fast 9 Meter hoch.', 'Das Kamelienhaus ist 13,20 Meter hoch, fast anderthalbmal so hoch.', 'Die Kamelie blüht von Mitte Februar bis Mitte April.'] },
    },
    // P15: Krone 11,90 m breit. Das Glas ist klar, die Gruppe vergleicht Höhe und Breite im Bild; Skala und Blüte bleiben senkrecht.
    zweite: {
      ...SCHAETZ_ZWEITE, frage: 'Wie breit ist die Kamelie?', vorab: ['Hoch ist sie fast 9 Meter.'],
      auftrag: ['Sagt auf 3 alle eure Zahl.', 'Zieht die Blüte so hoch, wie die Kamelie breit ist.'],
      tipp: ['Vergleicht Höhe und Breite im Bild.', 'Die Höhe kennt ihr: fast 9 Meter.'],
      offen: true, loesung: 11.9, vergleich: null,
      rueck: { weitTiefer: 'Ganz schön breit, oder?', weitFlacher: 'Gar nicht so breit, oder?', tiefer: 'Sie ist noch {abstand} breiter.', flacher: 'Ihr wart {abstand} zu breit.' },
      aufloesung: ['Ihre Krone ist fast 12 Meter breit.', 'Die Kamelie ist also breiter als hoch.'],
      stufen: { '4-6': { aufloesung: ['Ihre Krone ist fast 12 Meter breit.', 'Die Kamelie ist also breiter als hoch.'] }, '7-8': { aufloesung: ['Ihre Krone ist fast 12 Meter breit.', 'Die Kamelie ist also breiter als hoch.'] } },
    },
    einfach: {
      gleichzeitig: { ...SCHAETZ_GLEICH, ...SCHAETZ_GLEICH_EINFACH }, merken: SCHAETZ_MERKEN_EINFACH,
      stufen: {
        '4-6': { aufloesung: ['Die Kamelie ist fast 9 Meter hoch.', 'Im Winter steht dieses Haus über ihr.', 'Sie blüht von Februar bis April.'] },
        '7-8': { aufloesung: ['Die Kamelie ist fast 9 Meter hoch.', 'Ihr Haus ist über 13 Meter hoch.', 'Sie blüht von Februar bis April.'] },
      },
    },
  },
};

export const PUZZLE = {
  ort: 'Albrechtsburg Meißen',
  name: 'Drei Herren auf einem Felsen',
  titel: 'Drei Herren auf einem Felsen',
  kicker: 'Puzzle',
  frage: 'Wer wohnte wo?',
  anleitung: ['Im Mittelalter teilten sich 3 Herren diesen Felsen: 2 Grafen und 1 Bischof.', 'Zieht jeden Herrn auf seinen Teil.', 'Oder tippt erst den Herrn, dann den Teil.'],
  wer: 'Wer zieht den nächsten Herrn?',
  // spur: Hinweis in der Liste (beantwortet „Wer wohnte wo?“ nur mit dem Plan zusammen) · nein: was an dieser Stelle steht, wenn ein
  // falscher Herr dort liegt · spurKlein: Hinweis auf sehr kleinem Plan ohne Namen (kleine Handys). Nur Aussagen aus tipps, richtig und ort (A02, A04, SIB 2010).
  teile: [
    {
      id: 'markgraf', name: 'Markgraf', zone: 'markgraf', ort: 'Teil im Norden, an der Spitze, bei der Albrechtsburg',
      spur: 'wo heute die Albrechtsburg steht.', spurKlein: 'im Norden, an der Spitze.', nein: 'Hier steht heute die Albrechtsburg.',
      richtig: ['Passt! Hier wohnte der Markgraf.', 'Reste seiner Burg stecken im Keller der Albrechtsburg.'],
      tipps: ['Der Markgraf wohnte im Norden, an der Spitze des Bergs.', 'Dort steht heute die Albrechtsburg. Der Teil leuchtet jetzt.'],
    },
    {
      id: 'bischof', name: 'Bischof', zone: 'bischof', ort: 'Teil im Südosten, bei Dom und Bischofsschloss',
      spur: 'beim Dom.', spurKlein: 'im Südosten, beim Dom.', nein: 'Hier stehen heute Dom und Bischofsschloss.',
      richtig: ['Passt! Hier herrschte der Bischof.', 'Das zeigen der Dom und das Bischofsschloss bis heute.'],
      tipps: ['Ein Bischof gehört zu einer großen Kirche.', 'Sucht den Dom. Der Teil leuchtet jetzt.'],
    },
    {
      id: 'burggraf', name: 'Burggraf', zone: 'burggraf', ort: 'Teil im Südwesten, beim Burgkeller',
      spur: 'wo heute der Burgkeller steht.', spurKlein: 'im Südwesten, unten links.', nein: 'Hier steht heute der Burgkeller.',
      richtig: ['Passt! Hier wohnte der Burggraf.', 'Von seinem Sitz sind nur wenige Reste übrig.'],
      tipps: ['Der Burggraf wohnte im Südwesten, unten links.', 'Dort steht heute der Burgkeller. Der Teil leuchtet jetzt.'],
    },
  ],
  falsch: ['Der {herr} wohnte woanders. Lest seinen Hinweis.'],
  aufloesungTitel: 'Alle drei Herren sind zu Hause.',
  aufloesung: ['Drei Herren, ein Felsen: Das war eng!', 'Die Grafen waren Adlige. Der Bischof führte die Kirche.', 'Heute stehen hier die Albrechtsburg, der Dom und das Bischofsschloss.'],
  item: {
    id: 'felsen-drei-herren', name: 'Felsen der drei Herren', feld: 'Macht', bild: 'felsen', ort: 'Albrechtsburg Meißen',
    saetze: ['Schon vor über 1000 Jahren hatte Meißen einen Bischof.', 'Im Mittelalter teilten sich Bischof, Markgraf und Burggraf den Felsen.'],
  },
  quelle: 'Texte: SIB Sachsen · Plan vereinfacht · Geodaten Sachsen, © GeoSN, dl-de/by-2-0 · Lage Burgkeller: © OpenStreetMap-Mitwirkende',
  // Zwei Stufen: nur die Lehrkraft wählt sie bei Gruppen und Codes, die Gruppe hat
  // keine Auswahl. 4–6: ein Herr liegt schon als Beispiel, Namen am Plan, Hilfe ab dem ersten Fehler. 7–8: alle drei Herren,
  // Plan ohne Gebäudenamen (nur Elbe und Nordpfeil, Lehrplan GY GE 6 „Methodenbewusstsein: Karten“), Hilfe erst ab dem zweiten
  // Fehler und mit Himmelsrichtung, längere Auflösung (A02); der Name der Bauten erscheint, sobald ihr Herr zu Hause ist.
  // Markgraf „Norden, an der Spitze“: A04 nennt das „nordöstliche Drittel“ des ganzen Burgbergs; Plan (DGM1) und Luftbild (DOP20 GeoSN,
  // Befliegung 2024) zeigen den Felsen als Dreieck mit der Spitze im Norden, die Albrechtsburg auf der Spitze. Kinder lesen „Norden ist
  // oben“, darum nennt der Tipp die Lage so, wie sie auf dem Plan liegt.
  // Fundstück im Feld Macht: drei Herren teilen sich die Herrschaft über den Felsen.
  stufen: {
    '4-6': {
      name: 'Klasse 4–6', vorgelegt: ['bischof'], namen: true, tippAb: 1, kern: [0, 1], // A03
      anleitung: ['Im Mittelalter teilten sich 3 Herren diesen Felsen.', 'Zieht die zwei Grafen auf ihren Teil.'],
    },
    // dritte Stufe, nur über „Noch mal spielen“: ohne Hinweisliste, die Gruppe setzt alle drei und prüft erst, wenn alle einverstanden sind
    kopf: {
      wie: '7-8', name: 'Aus dem Kopf', hinweise: false, gemeinsam: true, kern: [0, 1],
      anleitung: ['Wisst ihr noch, wer wo wohnte?', 'Setzt alle drei Herren, dann prüft ihr zusammen.'],
    },
    '7-8': {
      name: 'Klasse 7–8', vorgelegt: [], namen: false, tippAb: 2, kern: [0, 1], // A03
      anleitung: ['Im Mittelalter teilten sich 3 Herren diesen Felsen.', 'Lest die Hinweise und zieht jeden dorthin.'], // eine Zeile bei 844 × 390, sonst stößt die Quelle an den Rand
      // Hinweise mit Himmelsrichtung statt Gebäudename: die Gruppe muss den Plan lesen. Erster Tipp übersetzt die Richtung.
      teile: [
        { spur: 'im Norden, an der Spitze.', spurKlein: 'im Norden, an der Spitze.',
          tipps: ['Der Pfeil mit dem N zeigt nach Norden.', 'Im Norden steht heute die Albrechtsburg. Der Teil leuchtet jetzt.'] },
        { spur: 'beim Dom, der großen Kirche.', spurKlein: 'beim Dom, der großen Kirche.',
          tipps: ['Dom und Bischofsschloss stehen im Südosten.', 'Südosten ist unten rechts. Der Teil leuchtet jetzt.'] },
        { spur: 'im Südwesten.', spurKlein: 'im Südwesten.',
          tipps: ['Südwesten liegt zwischen Süden und Westen.', 'Südwesten ist unten links. Der Teil leuchtet jetzt.'] },
      ],
      aufloesung: ['Drei Herren, ein Felsen: Das war eng!', 'Die Grafen waren Adlige. Der Bischof führte die Kirche.', 'Schon vor über 1000 Jahren hatte Meißen einen Bischof.',
        'Heute stehen hier die Albrechtsburg, der Dom und das Bischofsschloss.'],
    },
  },
  // „Noch mal spielen“ geht eine Stufe weiter (von > nach), am Ende zurück zur Stufe der Klasse; der Satz sagt, was jetzt anders ist
  nochmal: { '4-6>7-8': 'Jetzt ohne Beispiel.', '7-8>kopf': 'Jetzt ohne Hinweise: Wisst ihr es noch?', 'kopf>4-6': 'Jetzt wieder mit Beispiel.', 'kopf>7-8': 'Jetzt wieder mit Hinweisen.' },
  // Absprache der Gruppe: Satz vor dem Ablegen, solange es etwas zu entscheiden gibt; in der dritten Stufe die Frage vor dem Prüfen
  einig: {
    vorher: ['Sind alle einverstanden?', 'Dann legt den Herrn ab.'],
    frage: 'Sind alle einverstanden?', satz: 'Tippt auf einen Herrn, wenn er umziehen soll.', knopf: 'Ja, prüfen',
    keiner: ['Noch wohnt keiner richtig.', 'Beratet euch und setzt neu.'], einer: ['Einer wohnt schon richtig.', 'Tauscht die anderen zwei.'],
  },
  einfach: {
    stufen: {
      '4-6': { anleitung: ['Früher wohnten hier 3 Herren.', 'Zieht die 2 Grafen an ihren Platz.'] },
      kopf: { anleitung: ['Wisst ihr noch, wer wo wohnte?', 'Setzt alle 3 Herren.'] },
      '7-8': {
        anleitung: ['Früher wohnten hier 3 Herren.', 'Lest die Hinweise. Zieht jeden an seinen Platz.'],
        teile: [
          { spur: 'im Norden, an der Spitze.', spurKlein: 'im Norden, an der Spitze.', tipps: ['Der Pfeil mit dem N zeigt nach Norden.', 'Norden ist oben. Der Platz leuchtet.'] },
          { spur: 'beim Dom, der großen Kirche.', spurKlein: 'beim Dom, der großen Kirche.', tipps: ['Der Dom steht unten rechts.', 'Dort wohnte der Bischof. Der Platz leuchtet.'] },
          { spur: 'unten links.', spurKlein: 'unten links.', tipps: ['Unten links im Plan steht heute der Burgkeller.', 'Dort wohnte der Burggraf. Der Platz leuchtet.'] },
        ],
        aufloesung: ['3 Herren auf einem Felsen. Das war eng!', 'Schon vor über 1000 Jahren gab es hier einen Bischof.', 'Heute steht hier die Albrechtsburg.'],
      },
    },
    anleitung: ['Früher wohnten hier 3 Herren: 2 Grafen und 1 Bischof.', 'Zieht jeden Herrn an seinen Platz.', 'Oder tippt den Herrn, dann den Platz.'],
    teile: [
      { spur: 'bei der Albrechtsburg.', richtig: ['Passt! Hier wohnte der Markgraf.', 'Reste seiner Burg sind im Keller.'],
        tipps: ['Der Markgraf wohnte im Norden, an der Spitze.', 'Dort ist heute die Albrechtsburg. Der Platz leuchtet.'] },
      { richtig: ['Passt! Hier wohnte der Bischof.', 'Hier stehen heute Dom und Schloss.'],
        tipps: ['Ein Bischof gehört zu einer Kirche.', 'Sucht den Dom. Der Platz leuchtet.'] },
      { spur: 'beim Burgkeller.', spurKlein: 'unten links, beim Burgkeller.', richtig: ['Passt! Hier wohnte der Burggraf.', 'Von seinem Haus ist wenig übrig.'],
        tipps: ['Der Burggraf wohnte unten links.', 'Dort ist heute der Burgkeller. Der Platz leuchtet.'] },
    ],
    falsch: ['Der {herr} wohnte nicht hier. Lest seinen Hinweis.'],
    aufloesungTitel: 'Alle 3 Herren sind zu Hause.',
    aufloesung: ['3 Herren auf einem Felsen. Das war eng!', 'Heute steht hier die Albrechtsburg.', 'Daneben stehen der Dom und ein Schloss.'],
    item: { saetze: ['Schon vor über 1000 Jahren gab es hier einen Bischof.', 'Im Mittelalter lebten hier 3 Herren.'] },
  },
};

// Gemeinsam beraten (I2): Die ganze Gruppe sieht und hört dieselbe Lage, beide Seiten und den Brief eines Boten, berät und entscheidet
// zusammen. Keine Rollen je Kind: „Rollen innerhalb einer Gruppe werden in der Anwendung nicht
// festgelegt, eingegeben oder einzelnen Personen zugewiesen. Sie ergeben sich im Spiel allein aus der jeweiligen Aufgabenstellung.“
// Darum kein Weitergeben, kein Verdecken, kein Raten; Vorlesen überall erlaubt (auch mit Bildschirmleser am geteilten Tablet).
// Belege der Sätze:
// Seite Ernst: SäBi (Thieme, Sächsische Biografie, Abruf 17.12.2026): Ernst „entschied sich … nach 20-jährigem gemeinsamen Regiment für
// eine Teilung“, „Angesichts der hieraus folgenden herrschaftlichen Schwierigkeiten“, „mit Blick auf die zahlreichen männlichen
// Nachkommen beider Brüder“. Seite Albrecht: A12 (gegen Albrechts Willen), A09 (Schloss für zwei Hofhaltungen).
// Brief des Boten: A12/A13 (Ernst setzt sich durch, Albrecht wählt den Osten mit Meißen). Auflösung: A11–A14; Silber: SäBi „Von der
// Separation ausgeschlossen blieben … die Einkünfte aus dem westerzgebirgischen Silberbergbau“, dazu A10 (Bau mit Silber aus dem
// Erzgebirge bezahlt).
export const DILEMMA = {
  ort: 'Albrechtsburg Meißen',
  name: 'Teilung 1485',
  titel: 'Teilung 1485',
  kicker: 'Gemeinsam entscheiden',
  frage: 'Teilen oder nicht?',
  einstieg: ['Ernst und Albrecht regieren Sachsen zusammen.', 'Ernst will das Land teilen. Albrecht nicht.', 'Ihr beratet die beiden Fürsten.',
    'Hört beide Seiten an. Dann entscheidet ihr gemeinsam.', 'Eine Runde dauert höchstens 10 Minuten.'],
  kern: [1, 2, 3], // Sätze, die auf kleinen Bildschirmen stehen bleiben
  startKnopf: 'Beide Seiten ansehen',
  // Bildzeile unter der Karte wie beim Puzzle; Belege der Grenzen in bilder.js über landkarteSvg
  quelle: 'Karte vereinfacht, eigene Zeichnung · Quellen: Sächsische Biografie, SIB Sachsen, Wikipedia',
  personen: ['ernst', 'albrecht'], bote: 'bote', // Rollenfiguren, Reihenfolge wie wahl; die Brüder nur von hinten (Bild bild/szene/person-…)
  buehneGrund: { quer: 'bild/szene/ratstisch.webp', hoch: 'bild/szene/ratstisch-hoch.webp' }, // gemalter Ratstisch randlos unter der Landkarte (jede Station ein eigenes Bild)
  // Beide Seiten als große Bildkarten mit 3–5 Wörtern (Bild und Kernsatz tragen, der Grund steht klein darunter)
  seiten: {
    titel: 'Zwei Seiten',
    tun: 'Lest beide Karten vor. Wer will was, und warum?',
    knopf: 'Weiter zum Brief',
    karten: [
      { id: 'ernst', name: 'Das will Ernst', bild: 'ernst', kern: 'Das Land teilen.',
        gruende: ['Zu zweit regieren ist schwierig geworden.', 'Und beide Brüder haben viele Söhne.'] },
      { id: 'albrecht', name: 'Das will Albrecht', bild: 'albrecht', kern: 'Das Land bleibt ganz.',
        gruende: ['Seit über 20 Jahren regieren beide zusammen.', 'Gerade bauen sie ein Schloss für beide.'] }, // A07 (gemeinsam ab 1464), A09
    ],
  },
  // Brief als Neuigkeit, nicht als Ausgang: Ernst bleibt bei der Teilung (A12), wird geteilt, wählt Albrecht (A13)
  brief: {
    titel: 'Ein Brief für euch', tun: 'Ein Bote bringt euch einen Brief. Lest ihn laut vor.',
    anrede: 'An eure Gruppe!', saetze: ['Ernst bleibt dabei: Er will teilen.', 'Wird geteilt, darf Albrecht sich seinen Teil aussuchen.'],
    gruss: 'Euer Bote', knopf: 'Jetzt beraten', vermerk: 'Brief nachgestellt',
  },
  beraten: {
    frage: 'Beratet euch!',
    saetze: ['Was spricht fürs Teilen? Was dagegen?', 'Jeder sagt einen Grund.', 'Was ändert der Brief des Boten?', 'Nehmt euch ein paar Minuten.'],
    knopf: 'Wir entscheiden',
  },
  wahlFrage: 'Was ratet ihr den Brüdern?',
  wahlTun: 'Tippt auf eure Antwort. Dann legt ihr sie fest.',
  wahlKnopf: 'Entscheidung festlegen',
  wahl: [
    { id: 'teilen', kurz: 'Teilen', satz: 'Jeder regiert sein eigenes Land.', bild: 'geteilt' },
    { id: 'zusammen', kurz: 'Nicht teilen', satz: 'Ein Land, zwei Brüder.', bild: 'ganz' },
  ],
  // Folge im Bild: Karte reißt oder bleibt ganz, je Bruder ein Zeichen (dilemma.js). Keine „zwei Kronen“ im Text: Ernst war Kurfürst,
  // Albrecht Herzog, keiner König. „Puzzleteile“: beide Länder bestanden aus mehreren Stücken
  folge: {
    teilen: ['Die Karte reißt!', 'Jeder Bruder hat jetzt sein eigenes Land.', 'Beide Länder greifen ineinander wie Puzzleteile.'],
    zusammen: ['Die Karte bleibt ganz!', 'Ein Land, zwei Herrscher.', 'Die Brüder müssen sich weiter einigen.'],
  },
  // Schon wieder Gleichstand: kleiner Scherz mit dem Streit der Brüder (A12)
  nochmalGleich: 'Ihr seid ja wie Ernst und Albrecht!',
  folgeKnopf: 'So war es wirklich',
  wirklichTitel: 'So war es wirklich',
  gewaehlt: 'Ihr sagt: {kurz}.',
  wirklich: ['Ernst setzte sich durch. Albrecht wollte das nicht.', 'Albrecht suchte sich den Osten mit Meißen aus.',
    'Man nennt das die Leipziger Teilung.'], // A12, A13, A11
  offen: 'Was wäre heute anders, wenn Albrecht sich durchgesetzt hätte?',
  item: {
    id: 'geteilte-karte', name: 'Die geteilte Karte', feld: 'Macht', bild: 'karte', foto: 'geteilte-karte', ort: 'Albrechtsburg Meißen',
    saetze: ['Vor über 500 Jahren teilten Ernst und Albrecht ihr Land.', 'Meißen kam zu Albrecht.'],
  },
  einfach: {
    einstieg: ['Ernst und Albrecht sind Brüder.', 'Sie regieren Sachsen zusammen.', 'Ernst will das Land teilen.',
      'Ihr helft ihnen. Ihr entscheidet zusammen.', 'Das Spiel dauert bis 10 Minuten.'],
    kern: [0, 2, 3],
    seiten: { tun: 'Lest beide Karten vor.', karten: [
      { gruende: ['Zu zweit regieren ist schwer.', 'Beide Brüder haben viele Söhne.'] },
      { gruende: ['Seit über 20 Jahren regieren beide zusammen.', 'Die Brüder bauen gerade zusammen ein Schloss.'] }, // A07, A09
    ] },
    brief: { tun: 'Ein Bote bringt einen Brief. Lest ihn vor.', saetze: ['Ernst will immer noch teilen.', 'Wird geteilt, darf Albrecht seinen Teil wählen.'],
      vermerk: 'Den Brief haben wir geschrieben.' },
    wahlTun: 'Tippt auf eine Antwort.',
    beraten: { saetze: ['Was spricht fürs Teilen?', 'Was spricht dagegen?', 'Jeder sagt einen Grund.', 'Denkt an den Brief.'] },
    wahlFrage: 'Was sollen die Brüder tun?',
    wahl: [
      { satz: 'Jeder hat sein eigenes Land.' },
      { satz: 'Ein Land für beide.' },
    ],
    folge: {
      teilen: ['Die Karte reißt!', 'Jeder Bruder hat jetzt ein eigenes Land.', 'Die Länder sind wie Puzzleteile.'],
      zusammen: ['Die Karte bleibt ganz!', 'Ein Land, zwei Herrscher.', 'Die Brüder müssen sich weiter einigen.'],
    },
    wirklich: ['Das Land wurde geteilt.', 'Albrecht wollte das nicht.', 'Er durfte seinen Teil wählen.', 'Er nahm den Osten mit Meißen.'], // A11, A12, A13
    offen: 'Was wäre heute anders, wenn das Land ganz geblieben wäre?',
    item: { saetze: ['Ernst und Albrecht teilten ihr Land.', 'Meißen kam zu Albrecht.'] },
  },
};

// Hände zählen, Gleichstand und Minderheit, für alle drei Stationen gleich. Nur Zahlen,
// keine Namen, keine Rollen, offen mit der Hand. Alle Sätze sind Spielanleitung.
export const ABSTIMMUNG = {
  tun: 'Auf 3 heben alle die Hand. Zählt die Hände.',
  knopf: 'Fertig gezählt',
  leer: 'Zählt zuerst die Hände.',
  // Mehr Hände als Kinder (Bewerter 3 Nr. 18): einmal freundlich nachfragen; die Zahl der Kinder ist dieselbe wie beim Bildbeitrag
  voll: '{n} Hände sind schon gezählt. Seid ihr mehr als {n}? Dann tippt noch einmal auf Plus.',
  ohne: 'Ohne Zählen entscheiden',
  mit: 'Lieber Hände zählen',
  gleich: 'Gleichstand!',
  gleichTun: 'Jede Seite sagt noch einen Grund. Dann hebt ihr noch einmal die Hand.',
  nochmal: 'Wieder Gleichstand!',
  nochmalTun: 'Redet, bis ihr euch einig seid.',
  minderheit: '{haende} für „{kurz}“. Sagt euren Grund noch einmal.',
  alle: 'Alle sind sich einig. Was spricht trotzdem dagegen?',
  ohneZahl: 'War jemand dagegen? Sagt euren Grund noch einmal.',
  // Klasse 4–6: ein Bildschirm weniger, beraten wird gleich nach dem Brief (Ideen-Jury 20.12.2026)
  briefTunKurz: 'Lest ihn laut vor. Dann sagt jeder einen Grund.',
  // Zweite Runde (20.12.2026): Anreiz am Fundstück; die erste Entscheidung bleibt stehen und wird am Ende neben die zweite gestellt
  anders: 'Spielt noch mal und wählt anders. Was passiert dann?',
  zuletzt: 'Letztes Mal habt ihr gewählt: {kurz}.',
  beideMale: 'Erst: {erst}. Jetzt: {kurz}.',
  einfach: {
    tun: 'Hebt die Hand. Zählt die Hände.',
    gleichTun: 'Jede Seite sagt noch einen Grund. Dann zählt ihr neu.',
    voll: 'Ihr habt schon {n} Hände gezählt. Seid ihr mehr? Dann tippt noch mal auf Plus.',
    minderheit: '{haende} für „{kurz}“. Was war euer Grund?',
    alle: 'Alle wollen das Gleiche. Was spricht dagegen?',
    ohneZahl: 'War jemand dagegen? Was war euer Grund?',
    briefTunKurz: 'Lest ihn vor. Jeder sagt einen Grund.',
    anders: 'Spielt noch mal. Wählt jetzt anders.',
    zuletzt: 'Eure letzte Wahl: {kurz}.',
  },
};

// Weitere Stationen mit demselben Ablauf:
// zwei Karten, ein Brief, beraten, gemeinsam wählen, Auflösung. Stolpen „Gemeinsam entscheiden“ (Urteilsfrage, beides ist wahr),
// Pillnitz „Quellenrätsel“ (Wissensfrage mit Hinweisen), seit 20.12.2026. Bilder: Fundstücke (bildbeitrag/items) und Ortsbilder
// (bild/verwaltung). Sätze nur aus der Faktensammlung, Kürzel je Satz im Kommentar; Sätze ohne Kürzel sind
// Spielanleitung, Frage oder Wahlmöglichkeit.
const ENTSCHEIDEN = { kern: [0, 1, 2], wahlTun: 'Tippt auf eure Antwort. Dann legt ihr sie fest.', wahlKnopf: 'Entscheidung festlegen' };
const brief = (saetze, knopf = 'Jetzt beraten') => ({ titel: 'Ein Brief für euch', tun: 'Ein Bote bringt euch einen Brief. Lest ihn laut vor.', anrede: 'An eure Gruppe!', saetze, gruss: 'Euer Bote', knopf, vermerk: 'Brief nachgestellt' });
const briefEinfach = (saetze) => ({ tun: 'Ein Bote bringt einen Brief. Lest ihn vor.', saetze, vermerk: 'Den Brief haben wir geschrieben.' });

// Wendelstein und Coselturm sind seit 17.12.2026 Suchbilder, Porzellan und Wasserpalais Zuordnen gegen die Uhr (unten).
export const DILEMMA_WEITERE = {
  bischofsburg: {
    ...ENTSCHEIDEN, kicker: 'Gemeinsam entscheiden', ort: 'Burg Stolpen', name: 'Was kommt aufs Schild?', titel: 'Was kommt aufs Schild?',
    frage: 'Was soll auf dem Schild der Burg stehen?', startKnopf: 'Beide Geschichten ansehen',
    personen: ['bischof', 'graefin'], bote: 'bote', // irgendein Bischof; Gräfin Cosel nur von hinten
    buehne: 'bild/szene/bischofsburg.webp', quelle: 'Quellen: Schlösserland Sachsen, Stadt Stolpen',
    einstieg: ['Stellt euch vor: Die Burg bekommt ein neues Schild.', 'Zwei Geschichten sind wahr.', 'Aber nur eine passt auf das Schild.', 'Lest beide. Dann entscheidet ihr gemeinsam.'],
    seiten: { titel: 'Zwei Geschichten', tun: 'Lest beide Karten vor. Beide sind wahr.', knopf: 'Weiter zum Brief', karten: [
      { id: 'bischoefe', name: 'Burg der Bischöfe', foto: 'bischofsburg', kern: 'Bischöfe herrschten auf der Burg.',
        gruende: ['Das begann vor über 800 Jahren.', 'Sie gehörte ihnen über 300 Jahre lang.'] }, // 1218 oder 1222 (Stadt Stolpen) bis 1559 (S02)
      { id: 'cosel', name: 'Gefängnis der Gräfin Cosel', foto: 'coselturm', kern: 'Eine Gräfin war hier gefangen.',
        gruende: ['Fast 49 Jahre lang.', 'August der Starke ließ sie einsperren.'] }, // S13, S14: Weihnachten 1716 bis 31.3.1765
    ] },
    brief: brief(['Auf das Schild passt nur ein Satz.', 'Was sollen alle zuerst lesen?']),
    beraten: { frage: 'Beratet euch!', saetze: ['Welche Geschichte ist euch wichtiger?', 'Jeder sagt einen Grund.', 'Was fehlt dann auf dem Schild?'], knopf: 'Wir entscheiden' },
    wahlFrage: 'Was kommt aufs Schild?',
    wahl: [
      { id: 'bischoefe', kurz: 'Burg der Bischöfe', satz: 'Sie herrschten auf der Burg.', foto: 'bischofsburg', schild: 'Burg der Bischöfe' }, // S02
      { id: 'cosel', kurz: 'Gefängnis der Gräfin', satz: 'Fast 49 Jahre war sie hier.', foto: 'coselturm', schild: 'Gefängnis der Gräfin Cosel' }, // S14
    ],
    // Folge im Bild: das gewählte Schild hängt, das andere liegt am Boden (dilemma.js schilder)
    folge: {
      bischoefe: ['Euer Schild hängt!', 'Alle lesen jetzt von den Bischöfen.', 'Von der Gräfin steht da nichts.'],
      cosel: ['Euer Schild hängt!', 'Alle lesen jetzt von der Gräfin.', 'Von den Bischöfen steht da nichts.'],
    },
    nochmalGleich: 'So bleibt das Schild leer!',
    folgeKnopf: 'Was ist hier geschehen?', wirklichTitel: 'Beides ist hier geschehen', gewaehlt: 'Auf eurem Schild steht: {kurz}.',
    wirklich: ['Bischöfe herrschten auf der Burg.', 'Gräfin Cosel war hier gefangen.'], // S02, S14
    offen: 'Wen habt ihr weggelassen? Findet ihr einen Satz für beide?',
    item: { id: 'bischofsburg', name: 'Bischofsburg', feld: 'Glaube', foto: 'bischofsburg', ort: 'Burg Stolpen',
      saetze: ['Vor über 800 Jahren bekamen die Bischöfe von Meißen diese Burg.'] },
    einfach: {
      einstieg: ['Die Burg bekommt ein neues Schild.', 'Es gibt zwei Geschichten.', 'Nur eine passt auf das Schild.', 'Ihr entscheidet zusammen.'],
      seiten: { tun: 'Lest beide Karten vor.', karten: [
        { gruende: ['Das begann vor über 800 Jahren.', 'Die Burg gehörte ihnen sehr lange.'] }, // S02
        { gruende: ['Sie war fast 49 Jahre hier.', 'August der Starke ließ sie einsperren.'] }, // S13, S14
      ] },
      brief: briefEinfach(['Auf das Schild passt nur ein Satz.', 'Welcher Satz soll es sein?']),
      beraten: { saetze: ['Welche Geschichte ist wichtiger?', 'Jeder sagt einen Grund.', 'Was fehlt dann?'] },
      wahlTun: 'Tippt auf eine Antwort.',
      wirklichTitel: 'Beides ist wahr',
      offen: 'Wer fehlt auf eurem Schild? Passt ein Satz für beide?',
      item: { saetze: ['Die Burg gehörte Bischöfen aus Meißen.'] },
    },
  },
  // Quellenrätsel mit echter Frage (Bewerter 3, 20.12.2026): „Wer durfte hier spielen?“ steht nicht schon in den Hinweisen, die Antwort
  // gibt ein Wort aus einem echten Satz der Quelle. Erste Wahl = passt zur Quelle: dilemma.js stellt die Schaukel danach auf oder legt sie hin.
  spielplatz: {
    ...ENTSCHEIDEN, art: 'quellenraetsel', kicker: 'Quellenrätsel', ort: 'Schloss und Park Pillnitz', // kurz: bricht am Handy nicht um
    name: 'Rätsel im Schlosspark', titel: 'Rätsel im Schlosspark', frage: 'Wer durfte hier früher spielen?', startKnopf: 'Hinweise ansehen',
    personen: ['fuerstin', 'kind'], // ausgedachte Dame vom Hof und ein Kind, Reihenfolge wie wahl
    buehne: 'bild/szene/schlosspark.webp', folgeBild: 'bild/szene/riesenschaukel.webp', quelle: 'Quelle: Wissensportal Schlösserland Sachsen',
    einstieg: ['Ihr seid im Schlosspark Pillnitz.', 'Zwei Hinweise und ein Satz aus einer Quelle helfen euch.', 'Lest alles. Dann sagt ihr, was ihr vermutet.'],
    seiten: { titel: 'Zwei Hinweise', tun: 'Seht euch beide Hinweise an. Was verraten sie?', knopf: 'Weiter zur Quelle', karten: [
      { id: 'schaukel', name: 'Hinweis 1: ein Bild', foto: 'riesenschaukel', kern: 'Eine riesige Schaukel.', gruende: ['So etwas stand hier im Park.'] }, // P09
      { id: 'haeuser', name: 'Hinweis 2: zwei Wörter', zettel: ['Spielhäuser', 'Spielflächen'], kern: 'Auch das gab es hier.', gruende: ['Für wen war das wohl?'] }, // P09
    ] },
    // P08 im Wortlaut (Kacheltext im Wissensportal), darum ohne Vermerk „nachgestellt“
    brief: { art: 'zitat', titel: 'Ein Satz aus einer Quelle', tun: 'Lest den Satz laut vor. Welches Wort hilft euch?',
      saetze: ['„Zum fürstlichen Vergnügen wurden Brettspiele und Schaukeln aufgebaut …“'], quelle: 'Aus dem Wissensportal Schlösserland Sachsen, über Pillnitz', knopf: 'Jetzt rätseln' },
    beraten: { frage: 'Was vermutet ihr?', saetze: ['Was verraten das Bild und die Wörter?', 'Welches Wort im Satz hilft euch?', 'Jeder sagt einen Grund.'], knopf: 'Wir haben eine Vermutung' },
    wahlFrage: 'Wer durfte hier früher spielen?', wahlTun: 'Tippt auf eure Vermutung. Dann legt ihr sie fest.', wahlKnopf: 'Vermutung festlegen',
    wahl: [
      { id: 'fuersten', kurz: 'Die Fürsten', satz: 'Die Spiele waren für sie da.' }, // P08
      { id: 'alle', kurz: 'Alle Kinder', satz: 'Jedes Kind durfte schaukeln.' },
    ],
    // Folge im Bild: die Schaukel steht im Park oder liegt quer mit Fragezeichen (dilemma.js schaukel); zugleich die Stelle mit Humor, P08
    folge: {
      fuersten: ['Dann steht die Schaukel richtig!', 'Das Wort „fürstlich“ verrät es.'],
      alle: ['Da kippt die Schaukel um!', 'In der Quelle steht „fürstlich“. Von allen Kindern steht da nichts.'],
    },
    nochmalGleich: 'Hin und her, wie auf der Schaukel!',
    alle: 'Alle sind sich einig. Welcher Hinweis hat euch überzeugt?',
    anders: 'Spielt noch mal und wählt anders. Was macht dann die Schaukel?',
    folgeKnopf: 'So war es wirklich', wirklichTitel: 'So war es wirklich', gewaehlt: 'Ihr habt vermutet: {kurz}.',
    wirklich: ['Die Spiele waren zum Vergnügen der Fürsten da.', 'Es gab Brettspiele, Spielhäuser und Riesenschaukeln.'], // P08, P09
    offen: 'Welcher Hinweis hat euch am meisten geholfen? Warum?',
    item: { id: 'riesenschaukel', name: 'Riesenschaukel', feld: 'Kultur', foto: 'riesenschaukel', ort: 'Schloss und Park Pillnitz',
      saetze: ['Zum Vergnügen der Fürsten gab es Spiele und Schaukeln.', 'Es gab sogar Riesenschaukeln.'] },
    einfach: {
      einstieg: ['Ihr seid im Park von Pillnitz.', 'Es gibt zwei Hinweise und einen Satz.', 'Lest alles. Dann sagt ihr, was ihr denkt.'],
      seiten: { tun: 'Seht euch beide Hinweise an.', karten: [
        { gruende: ['Die stand hier im Park.'] }, // P09
        { gruende: ['Für wen war das wohl?'] },
      ] },
      brief: { tun: 'Lest den Satz vor. Vergnügen heißt: Spaß haben. Fürstlich kommt von Fürst.' },
      beraten: { frage: 'Was denkt ihr?', saetze: ['Was zeigt das Bild?', 'Welches Wort im Satz hilft euch?', 'Jeder sagt einen Grund.'], knopf: 'Wir sind fertig' },
      wahlTun: 'Tippt auf eine Antwort.',
      wahl: [{}, { satz: 'Jedes Kind durfte hier spielen.' }],
      alle: 'Alle sagen das Gleiche. Welcher Hinweis hat euch geholfen?',
      anders: 'Spielt noch mal. Wählt jetzt anders.',
      folge: {
        fuersten: ['Dann steht die Schaukel richtig!', 'Fürstlich heißt: für die Fürsten.'],
        alle: ['Da kippt die Schaukel um!', 'Im Satz steht „fürstlich“. Das heißt: für die Fürsten.'],
      },
      gewaehlt: 'Ihr habt gedacht: {kurz}.',
      wirklich: ['Die Fürsten spielten hier.', 'Es gab Brettspiele und sehr große Schaukeln.'], // P08, P09
      offen: 'Welcher Hinweis hat euch geholfen?',
      item: { saetze: ['Die Fürsten spielten hier gern.', 'Es gab sehr große Schaukeln.'] }, // P08, P09
    },
  },
};

// ---------- Suchbild (keine Quest wiederholt eine Spielart) ----------
// Seit 20.12.2026 als Rätsel in Stufen: Das Ding spricht selbst („Was bin ich?“) und nennt die Lösung nicht; „hinweis“ beschreibt, wie es
// im Bild aussieht, „tipp“ nennt die Gegend (dazu wird „gegend“ im Bild hell).
// Bilder nur in der Malweise der App, randlos und je Station ein eigenes
// Motiv: Wendelstein = Burgberg vom anderen Elbufer (je ein Bild für quer und hoch), Coselturm = Burghof mit Turm und
// Brunnen über dem Basalt (ein Bild für beide Lagen). sicht: was im Bild frei liegen muss.
// zonen: Rechtecke in Prozent des Bilds [links, oben, rechts, unten], als Liste für beide Bilder oder { quer, hoch }; ring: Markierung nach
// dem Fund; schild: Mitte des Namensschilds. andere: weitere Stellen ohne Treffer, damit auch Tastatur und Bildschirmleser nicht an der
// Zahl der Knöpfe ablesen, wo die Lösung liegt. sagt: was an der Stelle gemalt ist; steht am Tipport und ist der Name des Knopfs.
// Sätze nur aus der Faktensammlung, Kürzel je Satz im Kommentar; Sätze ohne Kürzel sind Spielanleitung
// oder beschreiben nur das gemalte Bild.
const RAETSEL = { raetselFrage: 'Was bin ich?', anleitung: 'Tippt auf die Stelle im Bild.', daneben: 'Das ist es nicht. Sucht weiter!', suchtWeiter: 'Sucht weiter!', falsch: 'Hier ist nichts versteckt.', startKnopf: 'Erstes Rätsel lesen', anreiz: 'Spielt noch mal! Dann gibt es neue Rätsel.' };
// auswahl: welche Dinge die erste Runde sucht. runde2: andere Rätsel für jede zweite Runde, gleiche Form wie oben, leere Felder bleiben.
// leben: Nebendinge, die beim Antippen kurz antworten (nebendinge.js). ort: [Mitte, Ansatz, Breite] in Prozent des Bilds, fenster: Scheiben.
export const SUCHBILD = {
  wendelstein: {
    ...RAETSEL, ort: 'Albrechtsburg Meißen', name: 'Suchbild am Burgberg', titel: 'Suchbild am Burgberg', kicker: 'Suchbild',
    bilder: {
      quer: { src: 'bild/szene/burgberg-elbe-quer.webp', b: 3840, h: 2143, sicht: [20, 5, 86, 100], grund: '#f0cf9a' },
      hoch: { src: 'bild/szene/burgberg-elbe-hoch.webp', b: 1800, h: 3225, sicht: [14, 24, 92, 84], grund: '#f0c3a0' },
    },
    quelle: 'Quellen: SIB Sachsen, Wissensportal Schlösserland Sachsen',
    frage: 'Findet drei Dinge im Bild!',
    // A24, A25. kern: Sätze, die auch auf kleinen Bildschirmen stehen. Der Wendelstein steht innen am Schlosshof (A24) und ist im Bild von
    // der Elbe aus nicht zu sehen; der erste Satz sagt das gleich mit, sonst sucht ihn die Gruppe im Bild (Bewerter 3 Nr. 11, 20.12.2026)
    // Zwei kurze Sätze vor dem ersten Tippen; was zu tun ist, sagen Frage und Knopf; A25 steht auf albrechtsburg.html
    einstieg: ['Der Große Wendelstein ist die große Treppe der Burg, innen am Schlosshof.', 'Das Bild zeigt den Burgberg von außen, von der anderen Elbseite.'],
    kern: [0, 1],
    dinge: [
      // A19, A20
      { id: 'schloss', name: 'Die Albrechtsburg', sagt: 'Das ist das höchste weiße Haus auf dem Berg.',
        raetsel: ['Ich heiße Burg, bin aber ein Schloss.', 'Gebaut wurde ich für Fürsten und ihren Hof.'], hinweis: 'Ich bin das höchste weiße Haus auf dem Berg.', tipp: 'Schaut rechts neben die dunklen Türme.',
        gefunden: 'Gefunden! Die Albrechtsburg gilt als erster Schlossbau in Deutschland.',
        zonen: { quer: [[55.6, 25, 84, 57.5], [60.5, 22, 63, 25], [67.5, 17.5, 70, 25]], hoch: [[51.8, 37.5, 89.5, 51], [55, 33, 88, 37.5], [58.5, 51, 89.5, 55.5], [53.5, 27, 60, 33]] },
        ring: { quer: [54.5, 16, 85, 58.5], hoch: [51, 26.5, 90.5, 56.5] }, schild: { quer: [69.5, 60.5], hoch: [71, 59] }, gegend: { quer: [50, 10, 90, 64], hoch: [46, 24, 96, 60] } },
      // A06
      { id: 'dom', name: 'Der Dom', sagt: 'Das ist eine Kirche mit dunklen, spitzen Türmen.',
        raetsel: ['In mir wird gebetet.', 'Auch ein Bischof herrschte hier auf dem Berg.'], hinweis: 'Ich bin eine Kirche. Meine Türme sind dunkel und spitz.', tipp: 'Schaut nach den höchsten Spitzen im Bild.',
        gefunden: 'Gefunden! Das ist der Dom. Auch ein Bischof herrschte auf dem Burgberg.',
        zonen: { quer: [[42.3, 28, 55.3, 51], [43, 7, 54, 28]], hoch: [[17.5, 25.5, 36, 48.5], [36, 33, 51.5, 49]] },
        ring: { quer: [41.8, 6, 55.6, 51.5], hoch: [16.5, 25, 51.5, 50.5] }, schild: { quer: [48.5, 54.5], hoch: [33, 53] }, gegend: { quer: [36, 4, 62, 56], hoch: [8, 22, 58, 54] } },
      // Kurztext Albrechtsburg (A01, A03): „Auf dem Felsen über der Elbe“; A01 (Beginn der aufgeschriebenen Geschichte)
      { id: 'elbe', name: 'Die Elbe', sagt: 'Hier fließt Wasser.',
        raetsel: ['Ich bin immer unterwegs und bleibe doch hier.', 'Auf dem Felsen über mir begann Sachsens aufgeschriebene Geschichte.'], hinweis: 'Ich bin ein großer Fluss. Ich glitzere.', tipp: 'Schaut ganz nach unten.',
        gefunden: 'Gefunden! Das ist die Elbe. Auf dem Felsen darüber begann Sachsens aufgeschriebene Geschichte.',
        zonen: { quer: [[0, 82, 100, 100]], hoch: [[0, 76, 100, 100]] },
        ring: { quer: [1, 82.5, 99, 99], hoch: [2, 76.5, 98, 88] }, schild: { quer: [50, 91], hoch: [50, 82] }, gegend: { quer: [0, 72, 100, 100], hoch: [0, 68, 100, 94] } },
      // nur in der zweiten Runde gesucht: A03 (drei Herren teilen sich den engen Felsen), A01 (929)
      { id: 'felsen', name: 'Der Felsen', sagt: 'Das ist der Felsen mit Gras und Büschen.',
        raetsel: ['Drei Herren mussten sich mich teilen.', 'Für Markgraf, Burggraf und Bischof war es eng auf mir.'], hinweis: 'Ich bin aus Stein. Oben auf mir stehen Dom und Schloss.', tipp: 'Schaut unter die Gebäude auf dem Berg.',
        gefunden: 'Gefunden! Das ist der Felsen. Im Jahr 929 wurde hier eine Burg gegründet.',
        zonen: { quer: [[18.5, 58.5, 45.3, 74], [78, 58, 90, 67]], hoch: [[0, 55, 46.5, 70.8], [52.5, 51.5, 58, 56]] },
        ring: { quer: [17, 57.5, 45.6, 75], hoch: [0.5, 54.6, 46, 71.4] }, schild: { quer: [31, 67], hoch: [23, 64] }, gegend: { quer: [10, 50, 52, 80], hoch: [0, 50, 54, 75] } },
    ],
    auswahl: [0, 1, 2],
    leben: [
      { art: 'licht', sagt: 'Das ist ein Haus mit vielen Fenstern.', antwort: 'Klick, Licht an! Hier wohnt jemand.',
        zonen: { quer: [[60.1, 61.5, 64.8, 73.6]], hoch: [[77.6, 62, 92, 71]] },
        fenster: { quer: [[60.9, 66.6, 0.36, 1.15], [61.86, 66.6, 0.36, 1.15], [63.8, 66.6, 0.36, 1.15], [61.86, 68.9, 0.36, 1], [62.82, 68.9, 0.36, 1]],
          hoch: [[86.35, 65.95, 0.8, 0.75], [90, 65.95, 0.8, 0.75], [88.2, 64.2, 0.85, 0.75], [88.2, 67.45, 0.8, 0.75], [78.85, 66.05, 0.9, 0.7], [83.4, 67.5, 0.9, 0.7]] } },
      { art: 'rauch', sagt: 'Das ist ein Haus mit Schornstein.', antwort: 'Puff, puff! Hier ist es schön warm.',
        zonen: { quer: [[45.6, 60.5, 53.3, 73.6]], hoch: [[46.8, 61.8, 67, 71]] }, ort: { quer: [52.2, 61.2, 9], hoch: [50.6, 62.4, 22] } },
      { art: 'voegel', sagt: 'Das ist ein großer Busch.', antwort: 'Husch! Zwei Vögel fliegen auf.',
        zonen: { quer: [[29, 45.5, 38, 57]], hoch: [[17.8, 48.7, 30, 54.8]] }, ort: { quer: [34.5, 53, 13], hoch: [25, 52.5, 26] } },
    ],
    andere: [
      { sagt: 'Das ist ein kleineres Haus auf dem Berg.', zonen: { quer: [[28, 34, 42.3, 58], [21.5, 23, 28, 58]], hoch: [[27.5, 49, 53.5, 55], [3, 46, 17.5, 54.5]] } },
      { sagt: 'Hier stehen kleine Wohnhäuser.', zonen: { quer: [[45.3, 58.5, 78, 73.5], [0, 59.5, 15.5, 73], [78, 67, 88, 73.5], [90, 53.5, 100, 69]], hoch: [[46.5, 62.3, 100, 70.8], [62.5, 56, 75, 62.3], [79.5, 58, 100, 62.3], [51.5, 56, 60, 59]] } },
      { sagt: 'Das ist nur eine Wolke.', zonen: { quer: [[5, 10, 30, 24], [56, 4, 75, 14.5], [83.5, 12, 100, 26.5]], hoch: [[46.5, 6, 93, 14], [3.5, 15, 44, 21.5], [77.5, 22.5, 100, 29.5], [0, 32.5, 14.5, 37]] } },
      { sagt: 'Hier wachsen Gras und Büsche.', zonen: { quer: [[0, 76.5, 100, 81.8]], hoch: [[21.5, 49.5, 27.5, 55], [75, 56, 79.5, 62.3]] } },
      { sagt: 'Hier ist nur Himmel.', zonen: { quer: [[0, 26, 20, 50], [30.5, 0, 42, 30], [85, 28, 100, 50]], hoch: [[0, 0, 46, 14], [45, 15, 77, 25], [90, 30, 100, 54]] } },
    ],
    endeTitel: 'Alle drei gefunden!',
    // A06, A19, Kurztext Albrechtsburg
    ende: ['Auf dem Burgberg herrschten Fürsten und ein Bischof.', 'Unten fließt die Elbe vorbei.'],
    item: { id: 'burg-oder-schloss', name: 'Burg oder Schloss?', feld: 'Raum', foto: 'burg-oder-schloss-schloss', ort: 'Albrechtsburg Meißen',
      saetze: ['Sie heißt Burg, ist aber ein Schloss.', 'Sie gilt als erster Schlossbau in Deutschland.'] },
    runde2: {
      einstieg: ['Zweite Runde: Hier sind drei neue Rätsel.', 'Im Bild stecken auch kleine Überraschungen. Findet ihr alle?'], kern: [0, 1],
      auswahl: [3, 0, 1],
      dinge: [
        // A08, A10, A21
        { raetsel: ['Mein Grundstein wurde 1471 gelegt.', 'Bezahlt wurde ich vor allem mit Silber aus dem Erzgebirge.'], hinweis: 'Ich habe weiße Wände und bin das größte Haus auf dem Berg.', gefunden: 'Gefunden! Die Albrechtsburg. So heißt sie erst seit 1676.' },
        // A02, A06, A03
        { raetsel: ['Im Jahr 968 bekam Meißen einen Bischof.', 'Ich zeige bis heute: Auch er herrschte auf dem Berg.'], hinweis: 'Ich bin eine Kirche mit zwei hohen, dunklen Türmen.', gefunden: 'Gefunden! Das ist der Dom. Der Bischof war einer von drei Herren auf dem Berg.' }, {}, {},
      ],
      // A03, A06
      ende: ['Markgraf, Burggraf und Bischof teilten sich den engen Felsen.', 'Dom und Albrechtsburg stehen bis heute darauf.'],
    },
    einfach: {
      runde2: {
        einstieg: ['Zweite Runde: Hier sind drei neue Rätsel.', 'Tippt auch auf andere Dinge im Bild. Manche bewegen sich.'],
        dinge: [
          { raetsel: ['Ich bin über 500 Jahre alt.', 'Bezahlt hat man mich mit Silber.'], hinweis: 'Ich bin das größte weiße Haus.', gefunden: 'Gefunden! Das ist die Albrechtsburg.' }, // A08, A10
          { raetsel: ['Vor über 1000 Jahren kam ein Bischof nach Meißen.', 'Ich erinnere an ihn.'], hinweis: 'Ich bin eine Kirche mit zwei hohen Türmen.', gefunden: 'Gefunden! Das ist der Dom.' }, // A02, A06
          {},
          { raetsel: ['Drei Herren mussten sich mich teilen.', 'Auf mir war es eng.'], hinweis: 'Ich bin aus Stein. Auf mir stehen Dom und Schloss.', gefunden: 'Gefunden! Das ist der Felsen.' }, // A03
        ],
        ende: ['Drei Herren teilten sich den engen Felsen.', 'Dom und Schloss stehen noch heute darauf.'],
      },
      einstieg: ['Der Große Wendelstein ist die große Treppe innen im Burghof.', 'Das Bild zeigt die Burg von außen, von der anderen Seite der Elbe.'],
      kern: [0, 1],
      dinge: [
        { raetsel: ['Ich heiße Burg.', 'Aber ich bin ein Schloss.'], hinweis: 'Ich bin das höchste weiße Haus.', gefunden: 'Gefunden! Das ist die Albrechtsburg.' },
        { raetsel: ['In mir betet man.', 'Ich bin kein Schloss.'], hinweis: 'Ich bin eine Kirche mit spitzen Türmen.', gefunden: 'Gefunden! Das ist der Dom.' },
        { raetsel: ['Ich bin immer unterwegs.', 'Aber ich bleibe hier.'], hinweis: 'Ich bin ein großer Fluss.', gefunden: 'Gefunden! Das ist die Elbe.' },
      ],
    },
  },
  coselturm: {
    ...RAETSEL, ort: 'Burg Stolpen', name: 'Suchbild im Burghof', titel: 'Suchbild im Burghof', kicker: 'Suchbild',
    bilder: {
      quer: { src: 'bild/szene/coselturm.webp', b: 3840, h: 2557, sicht: [10, 21.8, 66.9, 95.9], grund: 'linear-gradient(#6b79c6 35%, #4b4c53 80%)' },
      hoch: { src: 'bild/szene/coselturm-hoch.webp', b: 1800, h: 2982, sicht: [29.6, 14.2, 91.7, 57.9], grund: 'linear-gradient(#6b79c6 35%, #4b4c53 80%)' },
    },
    quelle: 'Quellen: Schlösserland Sachsen, Stadt Stolpen',
    frage: 'Findet drei Dinge im Bild!',
    einstieg: ['Ihr seid im Burghof von Stolpen.', 'Drei Dinge sprechen hier in Rätseln.', 'Löst die Rätsel. Dann tippt auf die Stelle im Bild.'],
    dinge: [
      // S13–S15 (Turm erinnert an sie; Weihnachten 1716 bis 31.3.1765 = fast 49 Jahre); Dach: nur Beschreibung des gemalten Bilds
      { id: 'turm', name: 'Der Coselturm', sagt: 'Das ist ein Turm mit zwei grünen Dächern.',
        raetsel: ['Eine Gräfin war in dieser Burg fast 49 Jahre gefangen.', 'Ich erinnere bis heute an sie.'], hinweis: 'Ich habe zwei spitze, grüne Dächer.', tipp: 'Schaut neben den dunkelgrünen Baum.',
        gefunden: 'Gefunden! Der Coselturm erinnert an das Schicksal der Gräfin Cosel.',
        zonen: { quer: [[32.4, 27.1, 51.6, 76.9], [40.5, 22.5, 44, 27.1]], hoch: [[38.6, 18.9, 68.1, 49.7], [51.1, 16, 56.4, 18.9]] },
        ring: { quer: [31.5, 21.6, 52.6, 77.8], hoch: [37.2, 15.5, 69.7, 50.2] }, schild: { quer: [42, 80.3], hoch: [53.4, 51.8] }, gegend: { quer: [18, 19.5, 54, 81.6], hoch: [16.4, 14.2, 71.8, 52.6] } },
      // S12, S10 (gilt nur für Basalt)
      { id: 'brunnen', name: 'Der Brunnen', sagt: 'Das ist ein Brunnen mit einem kleinen Dach.',
        raetsel: ['Bergleute gruben über 20 Jahre lang an mir.', 'Ich gehe tief hinunter in den Stein.'], hinweis: 'Ich habe ein kleines Dach und eine Kurbel.', tipp: 'Schaut auf die Wiese im Burghof.',
        gefunden: 'Gefunden! Das ist der Brunnen. Kein Basalt-Brunnen auf der Welt ist tiefer.',
        zonen: { quer: [[54.1, 60.4, 66, 81.2]], hoch: [[72, 39.5, 90.3, 52.4]] },
        ring: { quer: [53.2, 59.1, 66.9, 82.4], hoch: [70.6, 38.7, 91.7, 53.1] }, schild: { quer: [60, 56.8], hoch: [81.1, 37.3] }, gegend: { quer: [48, 53.1, 79, 84.1], hoch: [62.6, 34.9, 100, 54.1] } },
      // S03, S07
      { id: 'basalt', name: 'Der Basalt', sagt: 'Das ist dunkler Stein in hohen Säulen.',
        raetsel: ['Ich komme aus einem alten Vulkan.', 'Heute trage ich die ganze Burg.'], hinweis: 'Ich bilde Säulen. Die meisten haben 5 oder 6 Ecken.', tipp: 'Schaut ganz nach unten, unter den Burghof.',
        gefunden: 'Gefunden! Das ist Basalt, der Stein vom Vulkan.',
        zonen: { quer: [[32, 84.5, 68, 100], [0, 84.5, 32, 100], [68, 84.5, 100, 100]], hoch: [[38, 54.4, 93.4, 100], [0, 54.4, 38, 100], [93.4, 54.4, 100, 100]] },
        ring: { quer: [1, 83.7, 99, 99.2], hoch: [0, 53.9, 100, 63.4] }, schild: { quer: [48, 88.7], hoch: [62.6, 57] }, gegend: { quer: [0, 79.9, 100, 100], hoch: [0, 51.5, 100, 100] } },
      // nur in der zweiten Runde gesucht: S02 (bis 1559 im Besitz der Bischöfe von Meißen)
      { id: 'mauer', name: 'Die Burgmauer', sagt: 'Das ist eine Mauer aus dunklen Steinen.',
        raetsel: ['Ich stehe am Rand vom Burghof.', 'Die Burg hinter mir gehörte früher Bischöfen.'], hinweis: 'Ich bin aus dunklen Steinen und viel niedriger als der Turm.', tipp: 'Schaut links neben den Turm.',
        gefunden: 'Gefunden! Das ist die Burgmauer. Bis 1559 gehörte die Burg den Bischöfen von Meißen.',
        zonen: { quer: [[17.4, 64.2, 32.4, 75.3], [13.6, 64.2, 17.4, 71.8], [66, 70.7, 100, 74.9], [51.6, 70.7, 54.1, 74.9]], hoch: [[15.5, 41.8, 38.6, 48.7], [9.7, 41.8, 15.5, 45.8], [68.1, 45.8, 72, 48.4], [90.3, 45.8, 100, 48.4]] },
        ring: { quer: [12.6, 62.6, 33.4, 76.8], hoch: [8, 40.8, 39.6, 49.8] }, schild: { quer: [20.5, 60.2], hoch: [24, 38.8] }, gegend: { quer: [4, 55, 42, 83], hoch: [0, 36, 50, 54] } },
    ],
    auswahl: [0, 1, 2],
    leben: [
      { art: 'tropfen', sagt: 'Das ist eine dicke Wolke.', antwort: 'Plitsch, platsch! Es tröpfelt ein bisschen.',
        zonen: { quer: [[16.6, 20.3, 32.3, 31.2]], hoch: [[14.5, 14.3, 38.4, 21.5]] }, ort: { quer: [25.5, 30, 12], hoch: [28.5, 20.8, 22] } },
      { art: 'voegel', sagt: 'Das ist ein dunkelgrüner Nadelbaum.', antwort: 'Husch! Im Baum saßen zwei Vögel.',
        zonen: { quer: [[26.5, 49.7, 32.3, 64.1]], hoch: [[29.5, 32.9, 38.5, 41.7]] }, ort: { quer: [29.5, 59, 13], hoch: [36, 39.5, 24] } },
      { art: 'blaetter', sagt: 'Hier liegen bunte Blätter.', antwort: 'Raschel! Der Wind wirbelt die Blätter hoch.',
        zonen: { quer: [[43.5, 79.4, 54, 84.4]], hoch: [[55, 49.8, 71.5, 54.3]] }, ort: { quer: [49.5, 84, 13], hoch: [63.5, 54, 24] } },
      // 20.12.2026 (Spielvergleich: Coselturm zu leer): Licht im Giebelturm links, Vögel im Busch an der Mauer; nur Spiel, keine Sachaussage
      { art: 'licht', sagt: 'Das ist ein Turm mit Stufen am Giebel.', antwort: 'Klick, Licht an! Wer ist da oben?',
        zonen: { quer: [[8.6, 38.5, 13.4, 53.5]], hoch: [[1.5, 25.5, 9.4, 35.5]] },
        fenster: { quer: [[9.42, 48.2, 0.46, 3.25], [11.8, 49.55, 0.4, 3.3], [10.17, 39.7, 0.33, 2.6], [10.87, 40.2, 0.3, 2.5]],
          hoch: [[3.2, 31.95, 0.72, 2.05], [6.87, 32.8, 0.6, 2.05], [4.33, 26.65, 0.56, 1.65], [5.41, 26.95, 0.53, 1.65]] } },
      { art: 'voegel', sagt: 'Das ist ein Busch mit bunten Blättern.', antwort: 'Husch! Im Busch saßen zwei Vögel.',
        zonen: { quer: [[11.8, 71.8, 17.4, 75.2]], hoch: [[6.5, 45.8, 15.5, 48.4]] }, ort: { quer: [14.6, 73.5, 9], hoch: [11, 47, 20] } },
    ],
    andere: [
      { sagt: 'Das ist ein Turm mit rotem Dach.', zonen: { quer: [[6, 26.2, 13.6, 75.3], [0, 30.4, 6, 60.2], [2, 19.5, 6.4, 30.4]], hoch: [[0, 18.4, 9.7, 48.7]] } },
      // der Herbstbaum am rechten Rand ist seit 20.12.2026 aus dem Bild (stand am Computer halb hinter der Tafel); links steht noch einer
      { sagt: 'Das ist ein Baum mit bunten Blättern.', zonen: { quer: [[0, 60.2, 6, 75.7]], hoch: [] } },
      { sagt: 'Hier sind nur Wiese und Weg im Burghof.', zonen: { quer: [[0, 75.7, 32.4, 84.5], [32.4, 76.9, 54.1, 84.5], [66, 74.9, 100, 84.5], [54.1, 81.2, 66, 84.5]], hoch: [[0, 48.9, 38.6, 54.4], [38.6, 49.7, 72, 54.4], [90.3, 48.4, 100, 54.4], [72, 52.4, 90.3, 54.4]] } },
      { sagt: 'Hier sind nur Himmel und Wolken.', zonen: { quer: [[13.6, 0, 32.4, 49.7], [51.6, 0, 100, 48], [32.4, 0, 51.6, 22.3], [0, 0, 13.6, 19.5], [13.6, 49.7, 26.5, 64.2], [51.6, 48, 100, 60.4], [66, 60.4, 100, 70.7]], hoch: [[9.7, 0, 38.6, 32.9], [68.1, 0, 100, 31.8], [38.6, 0, 68.1, 15.9], [0, 0, 9.7, 14.2], [9.7, 32.9, 29.5, 41.8], [68.1, 31.8, 100, 39.5], [90.3, 39.5, 100, 45.8]] } },
    ],
    endeTitel: 'Alle drei gefunden!',
    // S14, S15
    ende: ['Turm, Brunnen und Stein vom Vulkan: Alles drei gehört zu Stolpen.', 'Der Coselturm erinnert an die Gräfin Cosel.'],
    item: { id: 'coselturm', name: 'Coselturm', feld: 'Macht', foto: 'coselturm', ort: 'Burg Stolpen',
      saetze: ['Die Gräfin Cosel war auf dieser Burg fast 49 Jahre gefangen.', 'Der Turm erinnert an sie.'] },
    runde2: {
      bilder: { hoch: { sicht: [12, 14.2, 91.7, 57.9] } }, // das Handy zeigt jetzt auch die Mauer links
      einstieg: ['Zweite Runde: Hier sind drei neue Rätsel.', 'Im Bild stecken auch kleine Überraschungen. Findet ihr alle?'], kern: [0, 1],
      auswahl: [3, 1, 0],
      dinge: [
        // S13, S15
        { raetsel: ['Ab Weihnachten 1716 war eine Gräfin auf dieser Burg gefangen.', 'In meinem Namen steckt ihr Name.'], hinweis: 'Ich bin aus Stein. Eine Treppe führt zu meiner Tür.', tipp: 'Schaut zwischen die Mauer und den Brunnen.', gefunden: 'Gefunden! Das ist der Coselturm. Die Gräfin Cosel war bis zu ihrem Tod 1765 auf der Burg.' },
        // S12 (Schlegel und Eisen, Feuersetzen)
        { raetsel: ['Bergleute gruben mich mit Hammer, Meißel und Feuer.', 'An meiner Kurbel hängt ein Seil.'], hinweis: 'Ich stehe auf der Wiese und habe ein kleines Dach.', gefunden: 'Gefunden! Das ist der Brunnen. Beim Graben half sogar Feuer.' }, {}, {},
      ],
      // S02, S13
      ende: ['Früher gehörte die Burg den Bischöfen von Meißen.', 'Später war hier die Gräfin Cosel gefangen.'],
    },
    einfach: {
      runde2: {
        einstieg: ['Zweite Runde: Hier sind drei neue Rätsel.', 'Tippt auch auf andere Dinge im Bild. Manche bewegen sich.'],
        dinge: [
          { raetsel: ['Eine Gräfin war hier gefangen.', 'In meinem Namen steckt ihr Name.'], hinweis: 'Ich bin hoch. Eine Treppe führt zu meiner Tür.', gefunden: 'Gefunden! Das ist der Coselturm.' }, // S13, S15
          { raetsel: ['Man grub mich mit Hammer und Feuer.', 'An mir hängt ein Seil.'], hinweis: 'Ich stehe auf der Wiese. Ich habe ein kleines Dach.', gefunden: 'Gefunden! Das ist der Brunnen.' }, // S12
          {},
          { raetsel: ['Ich stehe am Rand vom Hof.', 'Die Burg gehörte früher Bischöfen.'], hinweis: 'Ich bin aus dunklen Steinen. Ich bin nicht hoch.', gefunden: 'Gefunden! Das ist die Burgmauer.' }, // S02
        ],
        ende: ['Früher gehörte die Burg Bischöfen.', 'Später war hier die Gräfin Cosel gefangen.'],
      },
      einstieg: ['Ihr seid im Burghof von Stolpen.', 'Löst das Rätsel. Dann tippt auf das Bild.'],
      dinge: [
        { raetsel: ['Eine Gräfin war hier fast 49 Jahre gefangen.', 'Ich erinnere an sie.'], hinweis: 'Ich habe zwei spitze, grüne Dächer.', gefunden: 'Gefunden! Das ist der Coselturm.' },
        { raetsel: ['Viele Jahre hat man an mir gegraben.', 'Ich bin sehr tief.'], hinweis: 'Ich habe ein kleines Dach und eine Kurbel.', gefunden: 'Gefunden! Das ist der Brunnen.' },
        { raetsel: ['Ich komme aus einem Vulkan.', 'Die Burg steht auf mir.'], hinweis: 'Ich bin dunkler Stein in Säulen.', gefunden: 'Gefunden! Das ist Basalt.' },
      ],
    },
  },
};

// ---------- Zuordnen gegen die Uhr ----------
// Gruppe an einem Gerät: die Uhr zeigt nur, wie lange ihr braucht; niemand verliert, keine Rangliste, nichts wird gespeichert.
// paare: [Wort für die Lücke, Satz ohne Schlusspunkt]; „…“ im Satz ist die Lücke, ohne „…“ steht sie am Satzende. Jede Antwort folgt aus
// dem Einstieg, aber mit anderen Worten: die Gruppe muss ihn verstehen, nicht abschreiben (Bewerter 3, 20.12.2026).
// reihe: Reihenfolge der Sätze rechts beim ersten Mal (kein Satz steht neben seinem Wort). bild: eigenes Ortsbild der Station, randlos.
// uebrig (nur Klasse 7–8): ein Wort zu viel, warum sagt am Ende, weshalb es nicht dazugehört. runde2: andere Sätze für jede zweite Runde.
export const ZUORDNEN = {
  porzellan: {
    ort: 'Albrechtsburg Meißen', name: 'Warum gerade hier?', titel: 'Warum gerade hier?', kicker: 'Zuordnen mit Uhr',
    bild: 'bild/szene/porzellanwerkstatt.webp', quelle: 'Quellen: SIB Sachsen, Neue Deutsche Biographie',
    frage: 'Welches Wort fehlt?',
    // A32, A34, A33. Böttger und Tschirnhaus: NDB „Böttger“ (deutsche-biographie.de/sfz69498.html):
    // Böttger wurde Tschirnhaus als Laborant zugeteilt und setzte nach dessen Tod 1708 die Versuche fort, 1709 gelang das weiße Porzellan. Darum
    // „forschten zusammen“ und kein Satz, wer es allein erfand oder dass beide es erfanden: das ist umstritten.
    // Zuerst, was zu tun ist; jede Lücke steht darin. Zwei Sätze vor der Uhr; „merken“ steht beim Spielen unter „Noch mal lesen“ (Uhr
    // wartet), je Runde und Fassung eine eigene Liste
    einstieg: ['Merkt euch fünf Dinge: Böttger und Tschirnhaus forschten am Porzellan, dem „Weißen Gold“.',
      'Das Rezept war geheim, der Burgberg gut zu bewachen und die Säle groß.'],
    merken: ['Böttger und Tschirnhaus forschten am Porzellan, dem „Weißen Gold“.', 'Das Rezept war geheim, und den Burgberg konnte man gut bewachen.', 'Die großen Säle boten Platz.'],
    startKnopf: 'Uhr starten',
    paare: [
      ['Böttger', 'Mit Tschirnhaus forschte'], // NDB
      ['das Rezept', 'Nicht verraten durfte man'], // A33
      ['der Burgberg', 'Leicht zu bewachen war'], // A33
      ['die großen Säle', 'Genug Raum hatten'], // A33, SIB Z. 241
      ['„Weißes Gold“', 'Porzellan nennt man auch'], // A34
    ],
    reihe: [2, 4, 0, 1, 3],
    endeTitel: 'Alle Sätze sind fertig!',
    // A32, A33
    ende: ['Vor über 300 Jahren begann hier Europas erste Werkstatt für Hartporzellan.', 'Den Burgberg konnte man gut bewachen, und die Säle boten Platz.'],
    item: { id: 'porzellan', name: 'Porzellan', feld: 'Innovation', foto: 'porzellan-europa', ort: 'Albrechtsburg Meißen',
      saetze: ['In den großen Sälen machte man Porzellan.', 'Das Rezept war geheim.'] },
    uebrig: { wort: 'das Silber', warum: '„Das Silber“ bleibt übrig: Damit bezahlte man vor allem den Bau des Schlosses.' }, // A10
    anreiz: 'Spielt noch mal! Dann gibt es neue Sätze.',
    runde2: {
      // A34, A35, A36
      einstieg: ['Zweite Runde: Merkt euch fünf neue Dinge. Dann füllt ihr die Lücken.', 'Über 150 Jahre lang machte man im Schloss Porzellan.',
        'Einmal brannte es im Westflügel.', '1864 zog die Werkstatt um: in eine neue Fabrik im Triebischtal.'],
      merken: ['Über 150 Jahre lang machte man im Schloss Porzellan.', 'Einmal brannte es im Westflügel.', '1864 zog die Werkstatt um: in eine neue Fabrik im Triebischtal.'],
      paare: [
        ['über 150 Jahre', 'Im Schloss arbeitete man'], // A34
        ['im Westflügel', 'Feuer gab es einmal'], // A35
        ['ins Triebischtal', 'Die Werkstatt zog um'], // A36
        ['eine Fabrik', 'Neu gebaut wurde dafür'], // A36
        ['1864', 'Der Umzug war im Jahr'], // A36
      ],
      ende: ['Über 150 Jahre lang blieb die Porzellan-Werkstatt im Schloss.', '1864 bekam sie eine eigene Fabrik im Triebischtal.'], // A34, A36
      uebrig: { wort: 'nach Dresden', warum: '„Nach Dresden“ bleibt übrig: Dort lebten die Fürsten lieber als hier.' }, // A15
    },
    einfach: {
      runde2: {
        einstieg: ['Zweite Runde: Merkt euch fünf neue Dinge. Dann füllt ihr die Lücken.', 'Über 150 Jahre lang machte man im Schloss Porzellan.',
          'Einmal brannte es im Westflügel.', '1864 zog die Werkstatt um. Im Triebischtal stand eine neue Fabrik.'],
        merken: ['Über 150 Jahre lang machte man im Schloss Porzellan.', 'Einmal brannte es im Westflügel.', '1864 zog die Werkstatt um. Im Triebischtal stand eine neue Fabrik.'],
        ende: ['Über 150 Jahre lang war die Werkstatt im Schloss.', 'Dann bekam sie eine eigene Fabrik.'],
      },
      einstieg: ['Merkt euch fünf Dinge: Herr Böttger und Herr Tschirnhaus forschten am Porzellan, dem „Weißen Gold“.',
        'Das Rezept war geheim, der Burgberg gut zu bewachen und die Säle groß.'],
      merken: ['Herr Böttger und Herr Tschirnhaus forschten am Porzellan, dem „Weißen Gold“.', 'Das Rezept war geheim. Den Burgberg konnte man gut bewachen.', 'Die großen Säle boten Platz.'],
      paare: [
        ['Böttger', 'Mit Tschirnhaus forschte'], // NDB
        ['das Rezept', 'Nicht verraten durfte man'], // A33
        ['der Burgberg', 'Leicht zu bewachen war'], // A33
        ['die großen Säle', 'Genug Raum hatten'], // A33
        ['„Weißes Gold“', 'Porzellan nennt man auch'], // A34
      ],
      ende: ['Hier war Europas erste Werkstatt für hartes Porzellan.', 'Den Burgberg konnte man gut bewachen. Die Säle waren groß.'],
    },
  },
  wasserpalais: {
    ort: 'Schloss und Park Pillnitz', name: 'Ein Schloss wie aus fernen Ländern', titel: 'Ferne Länder', kicker: 'Zuordnen mit Uhr',
    bild: 'bild/szene/wasserpalais.webp', quelle: 'Quelle: Wissensportal Schlösserland Sachsen',
    blick: { oben: 27, links: 38, rechts: 62 }, // Dach und Schornsteine des Mittelbaus: in Prozent des Bilds, bleibt über dem Brett zu sehen
    frage: 'Welches Wort fehlt?',
    // P02, P04, WP-PI5, P06, P07
    // Zwei Sätze vor der Uhr, der Wortlaut der Quelle steht in „merken“ unter „Noch mal lesen“
    einstieg: ['Merkt euch fünf Dinge: August der Starke wollte dieses Schloss, Baumeister Pöppelmann nahm den Kaiserpalast in Peking zum Vorbild.',
      'Das Dach ist geschwungen, und eine breite Treppe führte zu den Gondeln.'],
    merken: ['August der Starke wünschte sich ein Schloss wie aus fernen Ländern.', 'Sein Baumeister Pöppelmann nahm ein Bild vom Kaiserpalast in Peking als Vorlage.',
      'Das Dach ist geschwungen, und eine breite Treppe führte zu den Gondeln.'],
    startKnopf: 'Uhr starten',
    paare: [
      ['August der Starke', 'Dieses Schloss wollte'], // P02
      ['Pöppelmann', 'Die Pläne zeichnete'], // P04
      ['Peking', 'Chinas Kaiser wohnte in'], // WP-PI5
      ['das Dach', 'Gebogen wie eine Welle ist'], // P06
      ['die breite Treppe', 'Zur Gondel hinunter führte'], // P07
    ],
    reihe: [3, 0, 4, 2, 1],
    endeTitel: 'Alle Sätze sind fertig!',
    // P02, P03
    ende: ['Das Schloss sollte aussehen wie aus fernen Ländern.', 'Damals hieß das „indianisch“. Gemeint war Asien, nicht Amerika.'],
    item: { id: 'geschwungenes-dach', name: 'Geschwungenes Dach', feld: 'Begegnung', foto: 'geschwungenes-dach', ort: 'Schloss und Park Pillnitz',
      saetze: ['Die Dächer sind geschwungen wie in fernen Ländern.'] },
    uebrig: { wort: 'die Kamelie', warum: '„Die Kamelie“ bleibt übrig: Sie wurde erst 1801 im Park gepflanzt.' }, // P14
    anreiz: 'Spielt noch mal! Dann gibt es neue Sätze.',
    runde2: {
      // P05, P10, P12, P13
      einstieg: ['Zweite Runde: Merkt euch fünf neue Dinge. Dann füllt ihr die Lücken.', 'Das Wasserpalais steht an der Elbe, das Bergpalais am Hang.',
        'Ab 1788 wohnte der Kurfürst im Sommer hier.', 'Später brannte das alte Schloss ab. Dort baute man das Neue Palais.'],
      merken: ['Das Wasserpalais steht an der Elbe, das Bergpalais am Hang.', 'Ab 1788 wohnte der Kurfürst im Sommer hier.', 'Später brannte das alte Schloss ab. Dort baute man das Neue Palais.'],
      paare: [
        ['das Bergpalais', 'Weiter weg vom Fluss steht'], // P05
        ['das Wasserpalais', 'Direkt am Fluss steht'], // P05
        ['der Kurfürst', 'In der warmen Zeit kam'], // P10
        ['das alte Schloss', 'Im Feuer verloren ging'], // P12
        ['das Neue Palais', 'Nach dem Brand baute man'], // P13
      ],
      ende: ['In Pillnitz gibt es drei Palais: Wasserpalais, Bergpalais und Neues Palais.', 'Das alte Schloss brannte 1818 ab.'], // P05, P12, P13
      uebrig: { wort: 'der Kaiser', warum: '„Der Kaiser“ bleibt übrig: Sein Palast stand in Peking.' }, // WP-PI5
    },
    einfach: {
      runde2: {
        einstieg: ['Zweite Runde: Merkt euch fünf neue Dinge. Dann füllt ihr die Lücken.', 'Das Wasserpalais steht am Fluss. Das Bergpalais steht am Hang.',
          'Im Sommer wohnte der Kurfürst hier.', 'Später brannte das alte Schloss ab. Dort baute man das Neue Palais.'],
        merken: ['Das Wasserpalais steht am Fluss. Das Bergpalais steht am Hang.', 'Im Sommer wohnte der Kurfürst hier.', 'Später brannte das alte Schloss ab. Dort baute man das Neue Palais.'],
        ende: ['In Pillnitz gibt es drei Palais.', 'Sie heißen Wasserpalais, Bergpalais und Neues Palais.'],
      },
      einstieg: ['Merkt euch fünf Dinge: August der Starke wollte dieses Schloss, Baumeister Pöppelmann nahm den Kaiserpalast in Peking zum Vorbild.',
        'Das Dach ist geschwungen, und eine breite Treppe führte zu den Gondeln.'],
      merken: ['August der Starke wünschte sich dieses Schloss.', 'Sein Baumeister war Herr Pöppelmann. Vorbild war ein Bild vom Kaiserpalast in Peking.',
        'Das Dach ist geschwungen. Eine breite Treppe führte zu den Gondeln.'],
      paare: [
        ['August der Starke', 'Dieses Schloss wollte'], // P02
        ['Pöppelmann', 'Der Baumeister hieß'], // P04
        ['Peking', 'Chinas Kaiser wohnte in'], // WP-PI5
        ['das Dach', 'Gebogen wie eine Welle ist'], // P06
        ['die breite Treppe', 'Zur Gondel hinunter führte'], // P07
      ],
      ende: ['Das Schloss sollte aussehen wie aus fernen Ländern.', 'Früher hieß das „indianisch“. Gemeint war Asien, nicht Amerika.'],
    },
  },
};
