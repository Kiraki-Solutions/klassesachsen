// klasseSachsen · Inhalte der drei Minispiele, in zwei Fassungen: Standard (Lese-Ampel „spiel“) und einfache Sprache („einfach“).
// Fakten nur aus einer Faktensammlung mit Quellen (nicht im Repo): Schätzfrage K2 (A43, A44, A08), Stolpen S04, S07, S10–S12;
// Puzzle N1 (A02–A06); Gemeinsam entscheiden I2 „Teilung 1485“ (A07, A09–A14, SäBi). Schreibregeln (ihr, ein Gedanke
// je Satz, höchstens etwa 40 Wörter je Bildschirm, keine Jahreszahl im Fließtext, Witz nur aus echten Fakten).
// Eine Station übergibt eigene Inhalte als zweites Argument von start(el, daten); fehlende Felder kommen von hier.
// Feld `einfach` überschreibt die Texte, wenn einfache Sprache eingeschaltet ist (gemeinsam.js: inhalt()).

const SCHAETZ_RUECK = {
  genau: 'Genau getroffen!', ganzKnapp: 'Ganz knapp!', nah: 'Nah dran!', richtung: 'Gute Richtung!',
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
  saetze: ['Jeder denkt sich still eine Zahl.', 'Auf 3 sagt ihr eure Zahlen alle gleichzeitig.', 'Dann setzt ihr zusammen eine Schätzung.'],
};
const SCHAETZ_GLEICH_EINFACH = { saetze: ['Jeder denkt sich eine Zahl.', 'Bei 3 sagen alle ihre Zahl.', 'Dann wählt ihr zusammen eine Zahl.'] };

// `stufen` (20.12.2026): Vergleich in der Auflösung je Klassenstufe, nur aus den Fakten nachgerechnet. Grubenschacht 7–8: freier Fall
// (A44) über 32 m = 2,55 s. Burgbrunnen: 84 m in 24 Jahren (S11, S12) = 3,5 m im Jahr, 29 cm im Monat. Kamelie: 8,94 m hoch,
// Krone 11,90 m breit (P15), Kamelienhaus 13,20 m (P16) = 1,48-mal so hoch. Vergleiche mit Stockwerken haben keinen Beleg.
export const SCHAETZFRAGE = {
  grubenschacht: {
    ort: 'Albrechtsburg Meißen',
    name: 'Schätzfrage im Grubenschacht', // ein Name je Spiel überall
    titel: 'Grubenschacht',
    kicker: 'Schätzfrage',
    frage: 'Wie tief ist der Schacht?',
    anleitung: ['Ein Schacht ist ein tiefes Loch, das gerade nach unten geht.', 'Zieht den Eimer so weit nach unten, wie ihr schätzt.',
      'Oder drückt Plus und Minus.'],
    tipp: ['Der Schacht ist der höchste Raum der Burg.', 'Und zugleich ihr tiefster.'],
    min: 0, max: 50, start: 0, loesung: 32, einheit: 'Meter', gleichzeitig: SCHAETZ_GLEICH,
    szene: 'schacht',
    rueck: SCHAETZ_RUECK,
    aufloesung: ['Der Schacht ist 32 Meter tief.', 'Er war die gemeinsame Grube für 8 Toiletten.', 'Gut, dass bei euch nur ein Eimer fällt.'],
    merken: SCHAETZ_MERKEN,
    stufen: {
      '4-6': {},
      '7-8': { aufloesung: ['Der Schacht ist 32 Meter tief.', 'Er war die gemeinsame Grube für 8 Toiletten.', 'In echt fiele euer Eimer gut 2,5 Sekunden lang.'] },
    },
    item: {
      id: 'eimer', name: 'Eimer', feld: 'Innovation', bild: 'eimer', ort: 'Albrechtsburg Meißen',
      saetze: ['Von jedem Sitz fiel alles frei bis ganz nach unten.', 'So baute man vor über 500 Jahren.'],
    },
    quelle: 'Schnitt vereinfacht, nur die Schachthöhe stimmt',
    einfach: {
      anleitung: ['Ein Schacht ist ein tiefes Loch.', 'Es geht gerade nach unten.', 'Zieht den Eimer nach unten.', 'Oder drückt Plus und Minus.'],
      tipp: ['Der Schacht ist der höchste Raum der Burg.', 'Er ist auch der tiefste.'],
      rueck: SCHAETZ_RUECK_EINFACH, gleichzeitig: { ...SCHAETZ_GLEICH, ...SCHAETZ_GLEICH_EINFACH },
      aufloesung: ['Der Schacht ist 32 Meter tief.', 'Er war eine Grube für 8 Toiletten.', 'Zum Glück fällt bei euch nur ein Eimer.'],
      merken: SCHAETZ_MERKEN_EINFACH,
      stufen: { '7-8': { aufloesung: ['Der Schacht ist 32 Meter tief.', 'Er war eine Grube für 8 Toiletten.', 'In echt fällt der Eimer über 2 Sekunden lang.'] } },
      item: { saetze: ['Von jedem Sitz fiel alles nach unten.', 'Das ist über 500 Jahre her.'] },
    },
  },
  burgbrunnen: {
    ort: 'Burg Stolpen',
    titel: 'Burgbrunnen',
    kicker: 'Schätzfrage',
    frage: 'Wie tief ist der Burgbrunnen?',
    anleitung: ['Ganz unten im Brunnen ist Wasser.', 'Zieht den Eimer so weit nach unten, wie ihr schätzt.', 'Oder drückt Plus und Minus.'],
    tipp: ['Das Wasser liegt tiefer als die Mitte des Bildes.'],
    min: 0, max: 120, start: 0, loesung: 84, ungefaehr: true, einheit: 'Meter', gleichzeitig: SCHAETZ_GLEICH,
    szene: 'brunnen',
    rueck: SCHAETZ_RUECK,
    aufloesung: ['Der Brunnen ist rund 84 Meter tief.', 'Er ist der tiefste Basalt-Brunnen ohne Mauern auf der Welt.',
      'Bergleute gruben 24 Jahre lang daran.'],
    merken: SCHAETZ_MERKEN,
    stufen: {
      '4-6': { aufloesung: ['Der Brunnen ist rund 84 Meter tief.', 'Er ist der tiefste Basalt-Brunnen ohne Mauern auf der Welt.', 'Bergleute gruben 24 Jahre lang, etwa 30 Zentimeter im Monat.'] },
      '7-8': { aufloesung: ['Der Brunnen ist rund 84 Meter tief.', 'Er ist der tiefste Basalt-Brunnen ohne Mauern auf der Welt.', 'Bergleute gruben 24 Jahre lang, im Schnitt 3,5 Meter im Jahr.'] },
    },
    item: {
      id: 'basaltsaeule', name: 'Basaltsäule', feld: 'Raum', bild: 'basalt', ort: 'Burg Stolpen',
      saetze: ['Der Basalt bildet hier Säulen mit meist 5 oder 6 Ecken.', 'Vor etwa 25 Millionen Jahren brach hier ein Vulkan aus.'],
    },
    quelle: 'Schnitt vereinfacht, Tiefe verkürzt',
    einfach: {
      frage: 'Wie tief ist der Brunnen?',
      anleitung: ['Ganz unten ist Wasser.', 'Zieht den Eimer nach unten.', 'Oder drückt Plus und Minus.'],
      tipp: ['Das Wasser ist unter der Mitte.'],
      rueck: SCHAETZ_RUECK_EINFACH, gleichzeitig: { ...SCHAETZ_GLEICH, ...SCHAETZ_GLEICH_EINFACH },
      aufloesung: ['Der Brunnen ist rund 84 Meter tief.', 'Kein Brunnen dieser Art ist so tief.', 'Bergleute gruben 24 Jahre lang.'],
      merken: SCHAETZ_MERKEN_EINFACH,
      stufen: {
        '4-6': { aufloesung: ['Der Brunnen ist rund 84 Meter tief.', 'Bergleute gruben 24 Jahre lang.', 'Das sind etwa 30 Zentimeter im Monat.'] },
        '7-8': { aufloesung: ['Der Brunnen ist rund 84 Meter tief.', 'Bergleute gruben 24 Jahre lang.', 'Das sind 3,5 Meter in jedem Jahr.'] },
      },
      item: { saetze: ['Die Säulen haben meist 5 oder 6 Ecken.', 'Hier war vor langer Zeit ein Vulkan.'] },
    },
  },
  // Kamelie: alle übrigen Texte stehen in der Station (station-kamelie.html)
  kamelie: {
    kicker: 'Schätzfrage', szene: 'kamelie', gleichzeitig: SCHAETZ_GLEICH, rueck: SCHAETZ_RUECK, merken: SCHAETZ_MERKEN,
    stufen: {
      '4-6': { aufloesung: ['Die Kamelie ist fast 9 Meter hoch.', 'Ihre Krone ist fast 12 Meter breit, also breiter als hoch.', 'Sie blüht von Mitte Februar bis Mitte April.'] },
      '7-8': { aufloesung: ['Die Kamelie ist fast 9 Meter hoch.', 'Das Kamelienhaus ist 13,20 Meter hoch, fast anderthalbmal so hoch.', 'Die Kamelie blüht von Mitte Februar bis Mitte April.'] },
    },
    einfach: {
      gleichzeitig: { ...SCHAETZ_GLEICH, ...SCHAETZ_GLEICH_EINFACH }, merken: SCHAETZ_MERKEN_EINFACH,
      stufen: {
        '4-6': { aufloesung: ['Die Kamelie ist fast 9 Meter hoch.', 'Und sie ist fast 12 Meter breit.', 'Sie blüht von Februar bis April.'] },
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
  anleitung: ['Im Mittelalter teilten sich 3 Herren diesen Felsen.', 'Zieht jeden Herrn auf seinen Teil.', 'Oder tippt erst den Herrn, dann den Teil.'],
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
  aufloesung: ['Drei Herren, ein Felsen: Das war eng!', 'Heute stehen hier die Albrechtsburg, der Dom und das Bischofsschloss.'],
  item: {
    id: 'felsen-drei-herren', name: 'Felsen der drei Herren', feld: 'Macht', bild: 'felsen', ort: 'Albrechtsburg Meißen',
    saetze: ['Schon vor über 1000 Jahren hatte Meißen einen Bischof.', 'Er teilte sich den Felsen mit dem Markgrafen und dem Burggrafen.'],
  },
  quelle: 'Plan vereinfacht · Geodaten Sachsen, © GeoSN, dl-de/by-2-0 · Lage Burgkeller: © OpenStreetMap-Mitwirkende',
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
      name: 'Klasse 4–6', vorgelegt: ['bischof'], namen: true, tippAb: 1, kern: [2],
      anleitung: ['Im Mittelalter teilten sich 3 Herren diesen Felsen.', 'Der Bischof steht schon an seinem Platz.',
        'Zieht die anderen zwei Herren auf ihren Teil.'],
    },
    '7-8': {
      name: 'Klasse 7–8', vorgelegt: [], namen: false, tippAb: 2, kern: [1, 2],
      anleitung: ['Im Mittelalter teilten sich 3 Herren diesen Felsen.', 'Lest die Hinweise und den Plan. Norden ist oben.',
        'Zieht jeden Herrn auf seinen Teil.'],
      // Hinweise mit Himmelsrichtung statt Gebäudename: die Gruppe muss den Plan lesen. Erster Tipp übersetzt die Richtung.
      teile: [
        { spur: 'im Norden, an der Spitze.', spurKlein: 'im Norden, an der Spitze.',
          tipps: ['Der Pfeil mit dem N zeigt nach Norden.', 'Im Norden steht heute die Albrechtsburg. Der Teil leuchtet jetzt.'] },
        { spur: 'beim Dom, der großen Kirche.', spurKlein: 'beim Dom, der großen Kirche.',
          tipps: ['Dom und Bischofsschloss stehen im Südosten.', 'Südosten ist unten rechts. Der Teil leuchtet jetzt.'] },
        { spur: 'im Südwesten.', spurKlein: 'im Südwesten.',
          tipps: ['Südwesten liegt zwischen Süden und Westen.', 'Südwesten ist unten links. Der Teil leuchtet jetzt.'] },
      ],
      aufloesung: ['Drei Herren, ein Felsen: Das war eng!', 'Schon vor über 1000 Jahren hatte Meißen einen Bischof.',
        'Heute stehen hier die Albrechtsburg, der Dom und das Bischofsschloss.'],
    },
  },
  einfach: {
    stufen: {
      '4-6': { anleitung: ['Früher wohnten hier 3 Herren.', 'Der Bischof steht schon an seinem Platz.', 'Zieht die 2 anderen Herren an ihren Platz.'] },
      '7-8': {
        anleitung: ['Früher wohnten hier 3 Herren.', 'Lest die Hinweise. Norden ist oben.', 'Zieht jeden Herrn an seinen Platz.'],
        teile: [
          { spur: 'im Norden, an der Spitze.', spurKlein: 'im Norden, an der Spitze.', tipps: ['Der Pfeil mit dem N zeigt nach Norden.', 'Norden ist oben. Der Platz leuchtet.'] },
          { spur: 'beim Dom, der großen Kirche.', spurKlein: 'beim Dom, der großen Kirche.', tipps: ['Der Dom steht im Südosten.', 'Südosten ist unten rechts. Der Platz leuchtet.'] },
          { spur: 'im Südwesten.', spurKlein: 'im Südwesten.', tipps: ['Südwesten liegt zwischen Süden und Westen.', 'Südwesten ist unten links. Der Platz leuchtet.'] },
        ],
        aufloesung: ['3 Herren auf einem Felsen. Das war eng!', 'Schon vor über 1000 Jahren gab es hier einen Bischof.', 'Heute steht hier die Albrechtsburg.'],
      },
    },
    anleitung: ['Früher wohnten hier 3 Herren.', 'Zieht jeden Herrn an seinen Platz.', 'Oder tippt den Herrn, dann den Platz.'],
    teile: [
      { spur: 'bei der Albrechtsburg.', richtig: ['Passt! Hier wohnte der Markgraf.', 'Reste seiner Burg sind im Keller.'],
        tipps: ['Der Markgraf wohnte im Norden, an der Spitze.', 'Dort ist heute die Albrechtsburg. Der Platz leuchtet.'] },
      { richtig: ['Passt! Hier wohnte der Bischof.', 'Hier stehen heute Dom und Schloss.'],
        tipps: ['Ein Bischof gehört zu einer Kirche.', 'Sucht den Dom. Der Platz leuchtet.'] },
      { spur: 'beim Burgkeller.', richtig: ['Passt! Hier wohnte der Burggraf.', 'Von seinem Haus ist wenig übrig.'],
        tipps: ['Der Burggraf wohnte unten links.', 'Dort ist heute der Burgkeller. Der Platz leuchtet.'] },
    ],
    falsch: ['Der {herr} wohnte nicht hier. Lest seinen Hinweis.'],
    aufloesungTitel: 'Alle 3 Herren sind zu Hause.',
    aufloesung: ['3 Herren auf einem Felsen. Das war eng!', 'Heute steht hier die Albrechtsburg.', 'Daneben stehen der Dom und ein Schloss.'],
    item: { saetze: ['Schon vor über 1000 Jahren gab es hier einen Bischof.', 'Er teilte den Felsen mit 2 Herren.'] },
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
  einstieg: ['Ernst und Albrecht regieren Sachsen zusammen.', 'Ernst will das Land teilen. Albrecht nicht.', 'Ihr seid der Rat der Brüder.',
    'Hört beide Seiten an. Dann entscheidet ihr gemeinsam.', 'Eine Runde dauert höchstens 10 Minuten.'],
  kern: [1, 2, 3], // Sätze, die auf kleinen Bildschirmen stehen bleiben
  startKnopf: 'Beide Seiten ansehen',
  // Bildzeile unter der Karte wie beim Puzzle; Belege der Grenzen in bilder.js über landkarteSvg
  quelle: 'Karte vereinfacht, eigene Zeichnung · Quellen: Sächsische Biografie, Wikipedia',
  // Beide Seiten als große Bildkarten mit 3–5 Wörtern (Bild und Kernsatz tragen, der Grund steht klein darunter)
  seiten: {
    titel: 'Zwei Seiten',
    tun: 'Lest beide Karten vor. Wer will was, und warum?',
    knopf: 'Weiter zum Brief',
    karten: [
      { id: 'ernst', name: 'Rat von Ernst', bild: 'ernst', kern: 'Ernst will: Land teilen.',
        gruende: ['Zu zweit regieren ist schwierig geworden.', 'Und beide Brüder haben viele Söhne.'] },
      { id: 'albrecht', name: 'Rat von Albrecht', bild: 'albrecht', kern: 'Albrecht will: Land bleibt ganz.',
        gruende: ['Seit über 20 Jahren regieren beide zusammen.', 'Gerade bauen sie ein Schloss für beide.'] }, // A07 (gemeinsam ab 1464), A09
    ],
  },
  // Brief als Neuigkeit, nicht als Ausgang: Ernst bleibt bei der Teilung (A12), wird geteilt, wählt Albrecht (A13)
  brief: {
    titel: 'Ein Brief für euch', tun: 'Ein Bote bringt euch einen Brief. Lest ihn laut vor.',
    anrede: 'An den Rat der Brüder!', saetze: ['Ernst bleibt dabei: Er will teilen.', 'Wird geteilt, darf Albrecht sich seinen Teil aussuchen.'],
    gruss: 'Euer Bote', knopf: 'Jetzt beraten', vermerk: 'Brief nachgestellt',
  },
  beraten: {
    frage: 'Beratet euch!',
    saetze: ['Was spricht fürs Teilen? Was dagegen?', 'Jeder sagt einen Grund.', 'Was ändert der Brief des Boten?', 'Nehmt euch ein paar Minuten.'],
    knopf: 'Wir entscheiden',
  },
  wahlFrage: 'Was rät euer Rat den Brüdern?',
  wahlTun: 'Tippt auf eure Antwort. Dann legt ihr sie fest.',
  wahlKnopf: 'Entscheidung festlegen',
  wahl: [
    { id: 'teilen', kurz: 'Teilen', satz: 'Jeder regiert sein eigenes Land.', bild: 'geteilt' },
    { id: 'zusammen', kurz: 'Nicht teilen', satz: 'Ein Land, zwei Brüder.', bild: 'ganz' },
  ],
  // Folge im Bild: Karte reißt oder bleibt ganz, je Bruder eine Krone (dilemma.js). Zwei Stücke für Ernst: Belege über landkarteSvg (bilder.js)
  folge: {
    teilen: ['Die Karte reißt!', 'Jeder Bruder hat jetzt sein eigenes Land.', 'Das Land von Ernst liegt sogar in zwei Stücken.'],
    zusammen: ['Die Karte bleibt ganz!', 'Ein Land, zwei Kronen.', 'Die Brüder müssen sich weiter einigen.'],
  },
  // Schon wieder Gleichstand: kleiner Scherz mit dem Streit der Brüder (A12)
  nochmalGleich: 'Ihr seid ja wie Ernst und Albrecht!',
  folgeKnopf: 'So war es wirklich',
  wirklichTitel: 'So war es wirklich',
  gewaehlt: 'Euer Rat sagt: {kurz}.',
  wirklich: ['Ernst setzte sich durch. Albrecht wollte das nicht.', 'Albrecht suchte sich den Osten mit Meißen aus.',
    'Man nennt das die Leipziger Teilung.'], // A12, A13, A11
  offen: 'Was wäre heute anders, wenn Albrecht sich durchgesetzt hätte?',
  item: {
    id: 'geteilte-karte', name: 'Die geteilte Karte', feld: 'Macht', bild: 'karte', ort: 'Albrechtsburg Meißen',
    saetze: ['Vor über 500 Jahren teilten Ernst und Albrecht ihr Land.', 'Meißen kam zu Albrecht.'],
  },
  einfach: {
    einstieg: ['Ernst und Albrecht sind Brüder.', 'Sie regieren Sachsen zusammen.', 'Ernst will das Land teilen.',
      'Ihr seid ihr Rat. Ihr entscheidet zusammen.', 'Das Spiel dauert bis 10 Minuten.'],
    kern: [0, 2, 3],
    seiten: { tun: 'Lest beide Karten vor.', karten: [
      { kern: 'Ernst will: Land teilen.', gruende: ['Zu zweit regieren ist schwer.', 'Beide Brüder haben viele Söhne.'] },
      { kern: 'Albrecht will: Land bleibt ganz.', gruende: ['Seit über 20 Jahren regieren beide zusammen.', 'Die Brüder bauen gerade zusammen ein Schloss.'] }, // A07, A09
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
      teilen: ['Die Karte reißt!', 'Jeder Bruder hat jetzt ein eigenes Land.', 'Ernst hat sogar zwei Stücke.'],
      zusammen: ['Die Karte bleibt ganz!', 'Ein Land, zwei Kronen.', 'Die Brüder müssen sich weiter einigen.'],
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
  einfach: {
    tun: 'Hebt die Hand. Zählt die Hände.',
    gleichTun: 'Jede Seite sagt noch einen Grund. Dann zählt ihr neu.',
    minderheit: '{haende} für „{kurz}“. Was war euer Grund?',
    alle: 'Alle wollen das Gleiche. Was spricht dagegen?',
    ohneZahl: 'War jemand dagegen? Was war euer Grund?',
    briefTunKurz: 'Lest ihn vor. Jeder sagt einen Grund.',
  },
};

// Weitere Stationen mit demselben Ablauf:
// zwei Karten, ein Brief, beraten, gemeinsam wählen, Auflösung. Stolpen „Gemeinsam entscheiden“ (Urteilsfrage, beides ist wahr),
// Pillnitz „Quellenrätsel“ (Wissensfrage mit Hinweisen), seit 20.12.2026. Bilder: Fundstücke (bildbeitrag/items) und Ortsbilder
// (bild/verwaltung). Sätze nur aus der Faktensammlung, Kürzel je Satz im Kommentar; Sätze ohne Kürzel sind
// Spielanleitung, Frage oder Wahlmöglichkeit.
const ENTSCHEIDEN = { kern: [0, 1, 2], wahlTun: 'Tippt auf eure Antwort. Dann legt ihr sie fest.', wahlKnopf: 'Entscheidung festlegen' };
const brief = (saetze, knopf = 'Jetzt beraten') => ({ titel: 'Ein Brief für euch', tun: 'Ein Bote bringt euch einen Brief. Lest ihn laut vor.', anrede: 'An euren Rat!', saetze, gruss: 'Euer Bote', knopf, vermerk: 'Brief nachgestellt' });
const briefEinfach = (saetze) => ({ tun: 'Ein Bote bringt einen Brief. Lest ihn vor.', saetze, vermerk: 'Den Brief haben wir geschrieben.' });

// Wendelstein und Coselturm sind seit 17.12.2026 Suchbilder, Porzellan und Wasserpalais Zuordnen gegen die Uhr (unten).
export const DILEMMA_WEITERE = {
  bischofsburg: {
    ...ENTSCHEIDEN, kicker: 'Gemeinsam entscheiden', ort: 'Burg Stolpen', name: 'Was kommt aufs Schild?', titel: 'Was kommt aufs Schild?',
    frage: 'Was soll auf dem Schild der Burg stehen?', startKnopf: 'Beide Geschichten ansehen',
    buehne: 'bild/verwaltung/ort-stolpen.webp', quelle: 'Quellen: Schlösserland Sachsen, Stadt Stolpen',
    einstieg: ['Stellt euch vor: Die Burg bekommt ein neues Schild.', 'Zwei Geschichten sind wahr.', 'Aber nur eine passt auf das Schild.', 'Lest beide. Dann entscheidet ihr gemeinsam.'],
    seiten: { titel: 'Zwei Geschichten', tun: 'Lest beide Karten vor. Beide sind wahr.', knopf: 'Weiter zum Brief', karten: [
      { id: 'bischoefe', name: 'Burg der Bischöfe', foto: 'bischofsburg', kern: 'Bischöfe bauten die Burg.',
        gruende: ['Das war vor über 800 Jahren.', 'Sie gehörte ihnen über 300 Jahre lang.'] }, // S01 (um 1200), S02 (bis 1559)
      { id: 'cosel', name: 'Gefängnis der Gräfin Cosel', foto: 'coselturm', kern: 'Eine Gräfin war hier gefangen.',
        gruende: ['49 Jahre lang.', 'Der Coselturm erinnert an sie.'] }, // S14, S15
    ] },
    brief: brief(['Auf das Schild passt nur ein Satz.', 'Was sollen alle zuerst lesen?']),
    beraten: { frage: 'Beratet euch!', saetze: ['Welche Geschichte ist euch wichtiger?', 'Jeder sagt einen Grund.', 'Was fehlt dann auf dem Schild?'], knopf: 'Wir entscheiden' },
    wahlFrage: 'Was kommt aufs Schild?',
    wahl: [
      { id: 'bischoefe', kurz: 'Burg der Bischöfe', satz: 'Sie bauten die Burg.', foto: 'bischofsburg', schild: 'Burg der Bischöfe' }, // S01
      { id: 'cosel', kurz: 'Gefängnis der Gräfin', satz: '49 Jahre war sie hier.', foto: 'coselturm', schild: 'Gefängnis der Gräfin Cosel' }, // S14
    ],
    // Folge im Bild: das gewählte Schild hängt, das andere liegt am Boden (dilemma.js schilder)
    folge: {
      bischoefe: ['Euer Schild hängt!', 'Alle lesen jetzt von den Bischöfen.', 'Von der Gräfin steht da nichts.'],
      cosel: ['Euer Schild hängt!', 'Alle lesen jetzt von der Gräfin.', 'Von den Bischöfen steht da nichts.'],
    },
    nochmalGleich: 'So bleibt das Schild leer!',
    folgeKnopf: 'Was ist hier geschehen?', wirklichTitel: 'Beides ist hier geschehen', gewaehlt: 'Auf eurem Schild steht: {kurz}.',
    wirklich: ['Bischöfe bauten die Burg.', 'Gräfin Cosel war hier gefangen.'], // S01, S14
    offen: 'Wen habt ihr weggelassen? Findet ihr einen Satz für beide?',
    item: { id: 'bischofsburg', name: 'Bischofsburg', feld: 'Glaube', foto: 'bischofsburg', ort: 'Burg Stolpen',
      saetze: ['Vor über 800 Jahren bauten die Bischöfe von Meißen hier eine Burg.'] },
    einfach: {
      einstieg: ['Die Burg bekommt ein neues Schild.', 'Es gibt zwei Geschichten.', 'Nur eine passt auf das Schild.', 'Ihr entscheidet zusammen.'],
      seiten: { tun: 'Lest beide Karten vor.', karten: [
        { gruende: ['Das ist über 800 Jahre her.', 'Die Burg gehörte ihnen sehr lange.'] }, // S01, S02
        { gruende: ['Sie war 49 Jahre hier.', 'Ein Turm heißt nach ihr: Coselturm.'] }, // S14, S15
      ] },
      brief: briefEinfach(['Auf das Schild passt nur ein Satz.', 'Welcher Satz soll es sein?']),
      beraten: { saetze: ['Welche Geschichte ist wichtiger?', 'Jeder sagt einen Grund.', 'Was fehlt dann?'] },
      wahlTun: 'Tippt auf eine Antwort.',
      wirklichTitel: 'Beides ist wahr',
      offen: 'Wer fehlt auf eurem Schild? Passt ein Satz für beide?',
      item: { saetze: ['Bischöfe aus Meißen bauten hier eine Burg.'] },
    },
  },
  spielplatz: {
    ...ENTSCHEIDEN, art: 'quellenraetsel', kicker: 'Quellenrätsel: zwei Hinweise, ein Brief', ort: 'Schloss und Park Pillnitz',
    name: 'Rätsel im Schlosspark', titel: 'Rätsel im Schlosspark', frage: 'Wofür war dieser Platz?', startKnopf: 'Hinweise ansehen',
    buehne: 'bild/szene/schlosspark.webp', quelle: 'Quelle: Wissensportal Schlösserland Sachsen',
    einstieg: ['Ihr seid im Schlosspark Pillnitz.', 'Wofür war dieser Platz früher da?', 'Zwei Hinweise und ein Brief helfen euch.', 'Lest alles. Dann sagt ihr, was ihr vermutet.'],
    seiten: { titel: 'Zwei Hinweise', tun: 'Seht euch beide Hinweise an. Was verraten sie?', knopf: 'Weiter zum Brief', karten: [
      { id: 'schaukel', name: 'Hinweis 1: ein Bild', foto: 'riesenschaukel', kern: 'Eine riesige Schaukel.', gruende: ['So etwas stand hier im Park.'] }, // P09
      { id: 'haeuser', name: 'Hinweis 2: zwei Wörter', zettel: ['Spielhäuser', 'Spielflächen'], kern: 'Auch das gab es hier.', gruende: ['Wer hat das wohl gebraucht?'] }, // P09
    ] },
    brief: { ...brief(['Hier gab es auch Brettspiele.', 'Sie waren für die Fürsten da.'], 'Jetzt rätseln'), anrede: 'An alle, die rätseln!' }, // P08
    beraten: { frage: 'Was vermutet ihr?', saetze: ['Was verrät das Bild? Was die Wörter?', 'Jeder sagt einen Grund.', 'Passt der Brief dazu?'], knopf: 'Wir haben eine Vermutung' },
    wahlFrage: 'Wofür war dieser Platz?', wahlTun: 'Tippt auf eure Vermutung. Dann legt ihr sie fest.', wahlKnopf: 'Vermutung festlegen',
    wahl: [
      { id: 'spielen', kurz: 'Zum Spielen', satz: 'Die Fürsten hatten hier Spaß.' }, // P08
      { id: 'arbeiten', kurz: 'Zum Arbeiten', satz: 'Hier wurde nur gearbeitet.' },
    ],
    // Folge im Bild: die Schaukel steht im Park oder liegt quer mit Fragezeichen (dilemma.js schaukel); zugleich die Stelle mit Humor, P09
    folge: {
      spielen: ['Dann steht die Schaukel richtig!', 'Sie passt gut in den Park.'],
      arbeiten: ['Aber wohin mit der Schaukel?', 'Für die Arbeit braucht sie niemand.'],
    },
    nochmalGleich: 'Hin und her, wie auf der Schaukel!',
    folgeKnopf: 'So war es wirklich', wirklichTitel: 'So war es wirklich', gewaehlt: 'Ihr habt vermutet: {kurz}.',
    wirklich: ['Der Platz war zum Vergnügen der Fürsten da.', 'Es gab Brettspiele, Spielhäuser und Riesenschaukeln.'], // P08, P09
    offen: 'Welcher Hinweis hat euch am meisten geholfen? Warum?',
    item: { id: 'riesenschaukel', name: 'Riesenschaukel', feld: 'Kultur', foto: 'riesenschaukel', ort: 'Schloss und Park Pillnitz',
      saetze: ['Zum Vergnügen der Fürsten gab es Spiele und Schaukeln.', 'Es gab sogar Riesenschaukeln.'] },
    einfach: {
      einstieg: ['Ihr seid im Park von Pillnitz.', 'Wofür war der Platz früher da?', 'Es gibt zwei Hinweise und einen Brief.', 'Dann sagt ihr, was ihr denkt.'],
      seiten: { tun: 'Seht euch beide Hinweise an.', karten: [
        { gruende: ['Die stand hier im Park.'] }, // P09
        { gruende: ['Wer brauchte das wohl?'] },
      ] },
      brief: briefEinfach(['Hier gab es auch Brettspiele.', 'Sie waren für die Fürsten da.']), // P08
      beraten: { frage: 'Was denkt ihr?', saetze: ['Was zeigt das Bild?', 'Was sagen die Wörter?', 'Jeder sagt einen Grund.'], knopf: 'Wir sind fertig' },
      wahlTun: 'Tippt auf eine Antwort.',
      folge: {
        spielen: ['Dann steht die Schaukel richtig!', 'Sie passt gut in den Park.'],
        arbeiten: ['Aber wohin mit der Schaukel?', 'Zum Arbeiten braucht man sie nicht.'],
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
// Bilder nur in der Malweise der App, randlos: Albrechtsburg = Startbilder
// der App für quer und hoch, Stolpen = Burghof der Brunnenszene. sicht: was im Bild frei liegen muss.
// zonen: Rechtecke in Prozent des Bilds [links, oben, rechts, unten], als Liste für beide Bilder oder { quer, hoch }; ring: Markierung nach
// dem Fund; schild: Mitte des Namensschilds. andere: weitere Stellen ohne Treffer, damit auch Tastatur und Bildschirmleser nicht an der
// Zahl der Knöpfe ablesen, wo die Lösung liegt. sagt: was an der Stelle gemalt ist; steht am Tipport und ist der Name des Knopfs.
// Sätze nur aus der Faktensammlung, Kürzel je Satz im Kommentar; Sätze ohne Kürzel sind Spielanleitung
// oder beschreiben nur das gemalte Bild.
const RAETSEL = { raetselFrage: 'Was bin ich?', anleitung: 'Tippt auf die Stelle im Bild.', daneben: 'Das ist es nicht. Sucht weiter!', falsch: 'Hier ist nichts versteckt.', startKnopf: 'Erstes Rätsel lesen' };
export const SUCHBILD = {
  wendelstein: {
    ...RAETSEL, ort: 'Albrechtsburg Meißen', name: 'Suchbild am Burgberg', titel: 'Suchbild am Burgberg', kicker: 'Suchbild',
    bilder: {
      quer: { src: 'bild/3d/start-quer-v7.webp', b: 2560, h: 1600, sicht: [22, 12, 74, 100], grund: '#4f7f9e' },
      hoch: { src: 'bild/3d/start-hoch-v7.webp', b: 1290, h: 2796, sicht: [36, 33, 99, 75], grund: '#3b7091' },
    },
    quelle: 'Quellen: SIB Sachsen, Wissensportal Schlösserland Sachsen',
    frage: 'Findet drei Dinge im Bild!',
    // A24, A25
    einstieg: ['Ihr steht am Großen Wendelstein, der großen Treppe am Schlosshof.', 'Fachleute nennen ihn den schönsten Treppenturm der deutschen Gotik.',
      'Jetzt seht ihr den ganzen Burgberg.', 'Löst die Rätsel. Dann tippt auf die Stelle im Bild.'],
    dinge: [
      // A19, A20
      { id: 'schloss', name: 'Die Albrechtsburg', sagt: 'Das ist das höchste weiße Haus auf dem Berg.',
        raetsel: ['Ich heiße Burg, bin aber ein Schloss.', 'Gebaut wurde ich für Fürsten und ihren Hof.'], hinweis: 'Ich bin das höchste weiße Haus auf dem Berg.', tipp: 'Schaut rechts neben die dunklen Türme.',
        gefunden: 'Gefunden! Die Albrechtsburg gilt als erster Schlossbau in Deutschland.',
        zonen: { quer: [[47.8, 31, 64, 61], [34.9, 36.5, 47.8, 61], [48.2, 25, 51.5, 31]], hoch: [[70, 41.5, 98, 56], [51, 44, 70, 56]] },
        ring: { quer: [34, 28, 66, 64.5], hoch: [50, 40.5, 99, 57] }, schild: { quer: [51, 64], hoch: [75, 58.6] }, gegend: { quer: [30, 14, 70, 66], hoch: [38, 33, 100, 60] } },
      // A06
      { id: 'dom', name: 'Der Dom', sagt: 'Das ist eine Kirche mit dunklen, spitzen Türmen.',
        raetsel: ['Ich bin kein Schloss und kein Wohnhaus.', 'Ich zeige: Auch ein Bischof herrschte hier.'], hinweis: 'Ich bin eine Kirche. Meine Türme sind dunkel und spitz.', tipp: 'Schaut nach den höchsten Spitzen im Bild.',
        gefunden: 'Gefunden! Das ist der Dom. Auch ein Bischof herrschte auf dem Burgberg.',
        zonen: { quer: [[34.9, 16, 48, 36.5], [28.5, 23, 34.9, 61]], hoch: [[51, 34.5, 70.5, 44], [38, 37, 51, 56]] },
        ring: { quer: [28, 15, 48.5, 62], hoch: [38, 34, 71.5, 56.5] }, schild: { quer: [23.5, 26], hoch: [27, 39.5] }, gegend: { quer: [20, 8, 58, 50], hoch: [28, 31, 84, 51] } },
      // Kurztext Albrechtsburg (A01, A03): „Auf dem Felsen über der Elbe“; A01 (Beginn der Geschichte Sachsens)
      { id: 'elbe', name: 'Die Elbe', sagt: 'Hier fließt Wasser.',
        raetsel: ['Ich bin immer unterwegs und bleibe doch hier.', 'Auf dem Felsen über mir begann die Geschichte Sachsens.'], hinweis: 'Ich bin ein großer Fluss. Ich glitzere.', tipp: 'Schaut ganz nach unten.',
        gefunden: 'Gefunden! Das ist die Elbe. Auf dem Felsen darüber begann die Geschichte Sachsens.',
        zonen: { quer: [[0, 90, 55, 100], [55, 94.5, 100, 100]], hoch: [[0, 70.5, 100, 100]] },
        ring: { quer: [1, 90, 78, 99.6], hoch: [2, 70, 98, 80] }, schild: { quer: [44, 96], hoch: [50, 74.5] }, gegend: { quer: [0, 78, 100, 100], hoch: [0, 64, 100, 84] } },
    ],
    andere: [
      { sagt: 'Dieses Haus ist lang und hat einen runden Turm.', zonen: { quer: [[4, 30, 28.5, 62]], hoch: [[0, 42, 38, 57]] } },
      { sagt: 'Hier stehen kleine Wohnhäuser.', zonen: { quer: [[0, 63, 78, 83], [78, 55, 100, 83]], hoch: [[0, 58, 100, 66.5]] } },
      { sagt: 'Das ist nur eine Wolke.', zonen: { quer: [[4, 4, 36, 23], [48, 4, 97, 23]], hoch: [[0, 0, 100, 1]] } },
      { sagt: 'Hier wachsen Gras und Büsche.', zonen: { quer: [[0, 83, 100, 90], [65, 46, 78, 63]], hoch: [[0, 66.5, 100, 70.5]] } },
      { sagt: 'Hier ist nur Himmel.', zonen: { quer: [[66, 24, 100, 46], [0, 23, 28, 30]], hoch: [[0, 8, 100, 33]] } },
    ],
    endeTitel: 'Alle drei gefunden!',
    // A06, A19, Kurztext Albrechtsburg
    ende: ['Auf dem Burgberg herrschten Fürsten und ein Bischof.', 'Unten fließt die Elbe vorbei.'],
    item: { id: 'burg-oder-schloss', name: 'Burg oder Schloss?', feld: 'Raum', foto: 'burg-oder-schloss-schloss', ort: 'Albrechtsburg Meißen',
      saetze: ['Sie heißt Burg, ist aber ein Schloss.', 'Sie gilt als erster Schlossbau in Deutschland.'] },
    einfach: {
      einstieg: ['Ihr seid an der großen Treppe.', 'Jetzt seht ihr den ganzen Burgberg.', 'Löst das Rätsel. Dann tippt auf das Bild.'],
      dinge: [
        { raetsel: ['Ich heiße Burg.', 'Aber ich bin ein Schloss.'], hinweis: 'Ich bin das höchste weiße Haus.', gefunden: 'Gefunden! Das ist die Albrechtsburg.' },
        { raetsel: ['Ich bin kein Schloss.', 'Ich bin auch kein Wohnhaus.'], hinweis: 'Ich bin eine Kirche mit spitzen Türmen.', gefunden: 'Gefunden! Das ist der Dom.' },
        { raetsel: ['Ich bin immer unterwegs.', 'Aber ich bleibe hier.'], hinweis: 'Ich bin ein großer Fluss.', gefunden: 'Gefunden! Das ist die Elbe.' },
      ],
    },
  },
  coselturm: {
    ...RAETSEL, ort: 'Burg Stolpen', name: 'Suchbild im Burghof', titel: 'Suchbild im Burghof', kicker: 'Suchbild',
    bilder: {
      quer: { src: 'bild/szene/burgbrunnen.webp', b: 5120, h: 3672, sicht: [30, 15, 76, 70], grund: '#45495a' },
      hoch: { src: 'bild/szene/burgbrunnen.webp', b: 5120, h: 3672, sicht: [42, 20, 74, 68], grund: '#45495a' },
    },
    quelle: 'Quellen: Schlösserland Sachsen, Stadt Stolpen',
    frage: 'Findet drei Dinge im Bild!',
    einstieg: ['Ihr seid im Burghof von Stolpen.', 'Drei Dinge sprechen hier in Rätseln.', 'Löst die Rätsel. Dann tippt auf die Stelle im Bild.'],
    dinge: [
      // S14, S15 (Turm erinnert an sie); Dach: nur Beschreibung des gemalten Bilds
      { id: 'turm', name: 'Der Coselturm', sagt: 'Das ist ein Turm mit spitzem, grünem Dach.',
        raetsel: ['Eine Gräfin war in dieser Burg 49 Jahre gefangen.', 'Ich erinnere bis heute an sie.'], hinweis: 'Mein Dach ist spitz und grün.', tipp: 'Schaut neben den großen Nadelbaum.',
        gefunden: 'Gefunden! Der Coselturm erinnert an das Schicksal der Gräfin Cosel.',
        zonen: [[62, 25.5, 72, 42]], ring: [61, 24, 73, 43.5], schild: [67, 21.5], gegend: [53, 19, 80, 50] },
      // S12, S10; das Innere des Schachts gehört zum Brunnen
      { id: 'brunnen', name: 'Der Brunnen', sagt: 'Das ist ein Brunnen mit einem kleinen Dach.',
        raetsel: ['Bergleute gruben 24 Jahre lang an mir.', 'Ich gehe tief hinunter in den Stein.'], hinweis: 'Ich habe ein kleines Dach und eine Kurbel.', tipp: 'Schaut mitten in den Burghof.',
        gefunden: 'Gefunden! Das ist der Brunnen. Kein solcher Brunnen auf der Welt ist tiefer.',
        zonen: [[44, 38, 57, 53.5], [47, 53.5, 53, 73.5]], ring: [43, 36.5, 58, 55], schild: [50.5, 34.5], gegend: [34, 30, 67, 62] },
      // S03, S07
      { id: 'basalt', name: 'Der Basalt', sagt: 'Das ist dunkler Stein in hohen Säulen.',
        raetsel: ['Ich komme aus einem alten Vulkan.', 'Heute trage ich die ganze Burg.'], hinweis: 'Ich bilde Säulen. Die meisten haben 5 oder 6 Ecken.', tipp: 'Schaut unter den Burghof.',
        gefunden: 'Gefunden! Das ist Basalt, der Stein vom Vulkan.',
        zonen: [[0, 54.5, 47, 100], [53, 54.5, 100, 100], [47, 73.5, 53, 100]], ring: [1, 55, 99, 99], schild: [62, 60], gegend: [0, 52, 100, 100] },
    ],
    andere: [
      { sagt: 'Dieser Turm hat ein rotes Dach.', zonen: [[33.5, 14, 49.5, 37], [33.5, 37, 44, 48]] },
      { sagt: 'Das ist ein großer Nadelbaum.', zonen: [[55.5, 30, 62, 42]] },
      { sagt: 'Hier geht es durch einen Torbogen.', zonen: [[60, 42, 66.5, 49]] },
      { sagt: 'Das ist die Mauer der Burg.', zonen: [[0, 31, 33.5, 49], [72, 33, 100, 49]] },
      { sagt: 'Hier ist nur die Wiese im Burghof.', zonen: [[0, 49, 43.5, 54.5], [57.5, 49, 100, 54.5]] },
      { sagt: 'Hier ist nur Himmel.', zonen: [[50, 2, 100, 24], [0, 2, 33, 30]] },
    ],
    endeTitel: 'Alle drei gefunden!',
    // S14, S15
    ende: ['Turm, Brunnen und Stein vom Vulkan: Alles drei gehört zu Stolpen.', 'Der Coselturm erinnert an die Gräfin Cosel.'],
    item: { id: 'coselturm', name: 'Coselturm', feld: 'Macht', foto: 'coselturm', ort: 'Burg Stolpen',
      saetze: ['Die Gräfin Cosel war hier 49 Jahre lang gefangen.', 'Der Turm erinnert an sie.'] },
    einfach: {
      einstieg: ['Ihr seid im Burghof von Stolpen.', 'Löst das Rätsel. Dann tippt auf das Bild.'],
      dinge: [
        { raetsel: ['Eine Gräfin war hier 49 Jahre gefangen.', 'Ich erinnere an sie.'], hinweis: 'Mein Dach ist spitz und grün.', gefunden: 'Gefunden! Das ist der Coselturm.' },
        { raetsel: ['Viele Jahre hat man an mir gegraben.', 'Ich bin sehr tief.'], hinweis: 'Ich habe ein kleines Dach und eine Kurbel.', gefunden: 'Gefunden! Das ist der Brunnen.' },
        { raetsel: ['Ich komme aus einem Vulkan.', 'Die Burg steht auf mir.'], hinweis: 'Ich bin dunkler Stein in Säulen.', gefunden: 'Gefunden! Das ist Basalt.' },
      ],
    },
  },
};

// ---------- Zuordnen gegen die Uhr ----------
// Gruppe an einem Gerät: die Uhr zeigt nur, wie lange ihr braucht; niemand verliert, keine Rangliste, nichts wird gespeichert.
// paare: [Wort für die Lücke, Satzanfang]; das Wort ergänzt den Satz am Ende (Lückensatz statt Satzpaar, 20.12.2026).
// reihe: Reihenfolge der Sätze rechts beim ersten Mal (kein Satz steht neben seinem Wort). ausschnitt: Teil des Bilds, der den
// Ort der Station zeigt (b, h: Bildgröße; links, oben: Anfang in Prozent; bau: Größe des Bauwerks in Bildpunkten).
export const ZUORDNEN = {
  porzellan: {
    ort: 'Albrechtsburg Meißen', name: 'Warum gerade hier?', titel: 'Warum gerade hier?', kicker: 'Zuordnen gegen die Uhr',
    bild: 'bild/verwaltung/ort-albrechtsburg.webp', quelle: 'Quelle: SIB Sachsen',
    frage: 'Welches Wort fehlt?',
    // A32
    einstieg: ['Vor über 300 Jahren begann hier die erste Porzellan-Werkstatt Europas.', 'In jedem Satz fehlt ein Wort. Setzt es in die Lücke.',
      'Die Uhr zeigt nur, wie lange ihr braucht.'],
    startKnopf: 'Uhr starten',
    paare: [
      ['Böttger', 'Das Hartporzellan in Europa erfand später'], // A31
      ['das Rezept', 'Geheim bleiben sollte'], // A33
      ['der Burgberg', 'Hoch und gut zu bewachen war'], // A33
      ['die großen Säle', 'Platz für die Werkstatt boten'], // A33
      ['„Weißes Gold“', 'Das Porzellan nannte man'], // A34
    ],
    reihe: [2, 4, 0, 1, 3],
    endeTitel: 'Alle Sätze sind fertig!',
    // A33
    ende: ['Den Burgberg konnte man gut bewachen, denn das Rezept war geheim.', 'Und die großen Säle boten Platz.'],
    item: { id: 'porzellan', name: 'Porzellan', feld: 'Innovation', foto: 'porzellan', ort: 'Albrechtsburg Meißen',
      saetze: ['In den großen Sälen machte man Porzellan.', 'Das Rezept war geheim.'] },
    einfach: {
      einstieg: ['Hier war die erste Porzellan-Werkstatt in Europa.', 'In jedem Satz fehlt ein Wort. Setzt es ein.', 'Die Uhr läuft nur zum Spaß mit.'],
      paare: [
        ['Böttger', 'Das harte Porzellan in Europa erfand'], // A31
        ['das Rezept', 'Geheim war'], // A33
        ['der Burgberg', 'Gut zu bewachen war'], // A33
        ['die großen Säle', 'Viel Platz boten'], // A33
        ['„Weißes Gold“', 'Das Porzellan hieß auch'], // A34
      ],
      ende: ['Den Burgberg konnte man gut bewachen.', 'Das Rezept war geheim.', 'Die Säle waren groß.'],
    },
  },
  wasserpalais: {
    ort: 'Schloss und Park Pillnitz', name: 'Ein Schloss aus fernen Ländern', titel: 'Ein Schloss aus fernen Ländern', kicker: 'Zuordnen gegen die Uhr',
    // rechter Teil des Szenenbilds neben dem Kamelienhaus: Palais mit geschwungenem Dach und breiter Treppe
    bild: 'bild/szene/kamelienhaus.webp', ausschnitt: { b: 4096, h: 3238, links: 65, oben: 43.5, bau: [620, 560] }, quelle: 'Quelle: Wissensportal Schlösserland Sachsen',
    frage: 'Welches Wort fehlt?',
    // P05
    einstieg: ['Ihr steht am Wasserpalais an der Elbe.', 'In jedem Satz fehlt ein Wort. Setzt es in die Lücke.',
      'Die Uhr zeigt nur, wie lange ihr braucht.'],
    startKnopf: 'Uhr starten',
    paare: [
      ['August der Starke', 'Ein „indianisches“ Schloss wünschte sich'], // P02
      ['„indianisch“', 'Aus fernen Ländern hieß damals'], // P02
      ['Pöppelmann', 'Die Pläne zeichnete der Baumeister'], // P04
      ['das Dach', 'Geschwungen wie in fernen Ländern ist hier'], // P06
      ['die breite Treppe', 'Zu den Gondeln der Fürsten führte'], // P07
    ],
    reihe: [3, 0, 4, 2, 1],
    endeTitel: 'Alle Sätze sind fertig!',
    // P02, P04, P06
    ende: ['Das Schloss sollte aussehen wie aus fernen Ländern.', 'Der Baumeister nahm Formen aus Asien und dem Orient.', 'Berühmt sind die geschwungenen Dächer.'],
    item: { id: 'geschwungenes-dach', name: 'Geschwungenes Dach', feld: 'Begegnung', foto: 'geschwungenes-dach', ort: 'Schloss und Park Pillnitz',
      saetze: ['Die Dächer sind geschwungen wie in fernen Ländern.'] },
    einfach: {
      einstieg: ['Ihr seid am Wasserpalais an der Elbe.', 'In jedem Satz fehlt ein Wort. Setzt es ein.', 'Die Uhr läuft nur zum Spaß mit.'],
      paare: [
        ['August der Starke', 'Das Schloss wünschte sich'], // P02
        ['„indianisch“', 'Aus fernen Ländern hieß früher'], // P02
        ['Pöppelmann', 'Der Baumeister hieß'], // P04
        ['das Dach', 'Oben geschwungen ist'], // P06
        ['die breite Treppe', 'Zu den Gondeln führte'], // P07
      ],
      ende: ['Das Schloss sollte aussehen wie aus fernen Ländern.', 'Die Dächer sind geschwungen.'],
    },
  },
};
